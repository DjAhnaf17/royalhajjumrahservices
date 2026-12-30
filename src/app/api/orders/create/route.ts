import { variantLabel } from "@/lib/utils";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { discount } from "@/lib/store";
import { stockContext, findCoupon } from "@/lib/store-server";
import { siteConfig } from "@/config/site";
import { createHash, randomUUID } from "node:crypto";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import { deductStock, InsufficientStockError } from "@/lib/inventory";

const createOrderSchema = z.object({
  manual: z.boolean().optional(),
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(7).max(24),
  shippingAddress: z.object({
    addressLine1: z.string().min(3),
    addressLine2: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    postalCode: z.string().min(4),
    country: z.string().default("India"),
  }),
  notes: z.string().max(500).optional(),
  expectedTotal: z.number().nonnegative().optional(),
  promoCode: z.string().max(40).optional(),
  paymentMethod: z.literal("COD"),
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantId: z.string().nullable().optional(),
        slug: z.string(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1)
    .max(100),
});

function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url && !url.includes("[PROJECT_REF]") && !url.includes("[PASSWORD]"),
  );
}

export async function POST(req: Request) {
  try {
    const json = await req.json().catch(() => null);
    const parsed = createOrderSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout fields.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const input = parsed.data;

    if (!isDatabaseConfigured())
      return NextResponse.json(
        { error: "Ordering unavailable. Please retry later." },
        { status: 503 },
      );
    const key = z.uuid().safeParse(req.headers.get("idempotency-key"));
    if (!key.success)
      return NextResponse.json(
        { error: "Refresh checkout before ordering." },
        { status: 400 },
      );
    const user = await getCurrentUser();
    if (input.manual && user?.role !== "ADMIN")
      return NextResponse.json(
        { error: "Administrator required." },
        { status: 403 },
      );
    const checkoutKey = createHash("sha256")
      .update(JSON.stringify([user?.id, key.data, input]))
      .digest("hex");
    function receipt(order: { orderNumber: string; totalAmount: unknown }) {
      const totalAmount = Number(order.totalAmount);
      const response = NextResponse.json({
        success: true,
        orderNumber: order.orderNumber,
        totalAmount,
        amountPaise: Math.round(totalAmount * 100),
        currency: "INR",
      });
      if (!user)
        response.cookies.set("guestOrder", checkoutKey, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/orders/" + order.orderNumber,
          maxAge: 86400,
        });
      return response;
    }
    const previous = await prisma.order.findUnique({ where: { checkoutKey } });
    if (previous) return receipt(previous);
    const orderNumber =
      "RHU-" + randomUUID().replaceAll("-", "").slice(0, 20).toUpperCase();

    // Server-side price calculation (never trust client totals)
    let subtotal = 0;
    let cost = 0,
      costsKnown = true;
    const versions = new Map<string, Date>();
    const resolvedItems: {
      productId: string;
      variantId: string | null;
      productName: string;
      variantName: string | null;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
      sku: string | null;
    }[] = [];

    const catalog = await prisma.product.findMany({
      where: {
        id: { in: input.items.map((i) => i.productId) },
        isActive: true,
        archivedAt: null,
        category: { isActive: true },
      },
      include: { variants: { include: { cost: true } }, inventory: true },
    });
    for (const reqItem of input.items) {
      const product = catalog.find(
        (p) => p.id === reqItem.productId && p.slug === reqItem.slug,
      );
      if (!product) {
        return NextResponse.json(
          { error: `Product not found: ${reqItem.slug}` },
          { status: 404 },
        );
      }
      if (
        (product.variants.length &&
          !product.variants.some((v) => v.isActive)) ||
        (reqItem.variantId &&
          !product.variants.some(
            (v) => v.id === reqItem.variantId && v.isActive,
          ))
      )
        return NextResponse.json(
          { error: "Variant unavailable." },
          { status: 409 },
        );
      const variant =
        product.variants.find(
          (v) => v.id === reqItem.variantId && v.isActive,
        ) ??
        product.variants.find((v) => v.isDefault && v.isActive) ??
        product.variants.find((v) => v.isActive);
      versions.set(product.id, product.updatedAt);
      if (variant?.cost)
        cost +=
          Math.round(Number(variant.cost.amount) * 100) * reqItem.quantity;
      else costsKnown = false;

      // Early check so customers see a clear message before payment starts.
      // The real, race-safe deduction happens in the transaction below.
      const available = product.inventory
        .filter((inv) => inv.variantId === (variant?.id ?? null))
        .reduce(
          (sum, inv) => sum + Math.max(0, inv.quantity - inv.reservedQuantity),
          0,
        );
      const alreadyRequested = resolvedItems
        .filter(
          (r) =>
            r.productId === product.id && r.variantId === (variant?.id ?? null),
        )
        .reduce((sum, r) => sum + r.quantity, 0);
      if (available < alreadyRequested + reqItem.quantity) {
        return NextResponse.json(
          {
            error: new InsufficientStockError(product.name, available).message,
          },
          { status: 409 },
        );
      }
      const unitPrice = product.price.plus(variant?.priceDelta ?? 0).toNumber();
      const lineTotal = unitPrice * reqItem.quantity;
      subtotal += lineTotal;

      resolvedItems.push({
        productId: product.id,
        variantId: variant?.id ?? null,
        productName: product.name,
        variantName: variant ? variantLabel(variant) : null,
        sku: variant?.sku ?? null,
        unitPrice,
        quantity: reqItem.quantity,
        lineTotal,
      });
    }
    subtotal = Math.round(subtotal * 100) / 100;
    const rule = input.promoCode ? await findCoupon(input.promoCode) : null;
    const promo = discount(rule, subtotal);
    if (input.promoCode && !promo.valid)
      return NextResponse.json(
        { error: promo.message + " Check your bag." },
        { status: 409 },
      );
    const discountAmount = promo.valid ? promo.discountAmount : 0;

    const shippingFee =
      subtotal >= siteConfig.freeShippingThreshold
        ? 0
        : siteConfig.standardShippingFee;
    const totalAmount =
      Math.round((subtotal - discountAmount + shippingFee) * 100) / 100;
    if (
      input.expectedTotal !== undefined &&
      Math.round(input.expectedTotal * 100) !== Math.round(totalAmount * 100)
    )
      return NextResponse.json(
        { error: "Prices changed. Refresh your bag before ordering." },
        { status: 409 },
      );

    try {
      await prisma.$transaction(
        async (tx) => {
          await stockContext(
            tx,
            input.manual ? user!.email : "Checkout",
            orderNumber,
          );
          const current = await tx.product.count({
            where: {
              OR: [...versions].map(([id, updatedAt]) => ({
                id,
                updatedAt,
                isActive: true,
                archivedAt: null,
                category: { isActive: true },
              })),
            },
          });
          if (current !== versions.size) throw new Error("Catalog changed");
          if (rule) {
            const valid = await tx.storeCoupon.findFirst({
              where: {
                code: rule.code,
                active: true,
                value: rule.value,
                minimum: rule.minimum,
                percent: rule.percent,
                OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
              },
            });
            if (!valid) throw new Error("Coupon changed");
          }
          await tx.order.create({
            data: {
              orderNumber,
              checkoutKey,
              promoCode: rule?.code,
              ...(costsKnown
                ? { saleCost: { create: { amount: cost / 100 } } }
                : {}),
              events: {
                create: {
                  actor: input.manual ? user!.email : (user?.id ?? "Guest"),
                  action: "created",
                  before: {},
                  after: { status: "CONFIRMED", paymentStatus: "PENDING" },
                },
              },
              userId: input.manual ? null : (user?.id ?? null),
              customerName: input.customerName,
              customerEmail: input.customerEmail.toLowerCase(),
              customerPhone: input.customerPhone,
              shippingAddress: input.shippingAddress,
              subtotal,
              shippingFee,
              discountAmount,
              totalAmount,
              currency: "INR",
              status: "CONFIRMED",
              paymentStatus: "PENDING",
              notes: input.notes ?? null,
              items: {
                create: resolvedItems.map((item) => ({
                  productId: item.productId,
                  variantId: item.variantId,
                  productName: item.productName,
                  variantName: item.variantName,
                  sku: item.sku,
                  unitPrice: item.unitPrice,
                  quantity: item.quantity,
                  lineTotal: item.lineTotal,
                })),
              },
              payments: {
                create: {
                  provider: input.paymentMethod,
                  amount: totalAmount,
                  currency: "INR",
                  status: "PENDING",
                },
              },
            },
          });
          await deductStock(tx, resolvedItems);
        },
        { maxWait: 10_000, timeout: 20_000 },
      );
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "P2002"
      ) {
        const saved = await prisma.order.findUnique({ where: { checkoutKey } });
        if (saved) return receipt(saved);
      }
      throw error;
    }
    revalidateCatalog();
    return receipt({ orderNumber, totalAmount });
  } catch (error) {
    if (error instanceof InsufficientStockError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Unable to create order at this time." },
      { status: 500 },
    );
  }
}
