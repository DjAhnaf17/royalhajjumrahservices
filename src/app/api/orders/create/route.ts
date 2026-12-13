import { NextResponse } from "next/server";
import { z } from "zod";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { evaluatePromoCode, generateReferenceCode } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { SAMPLE_PRODUCTS } from "@/lib/sample-data";
import { deductStock, InsufficientStockError } from "@/lib/inventory";
import { razorpayConfigured } from "@/lib/razorpay";

const createOrderSchema = z.object({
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
  promoCode: z.string().max(40).optional(),
  paymentMethod: z.enum(["RAZORPAY", "COD"]).default("RAZORPAY"),
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantId: z.string().nullable().optional(),
        slug: z.string(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1),
});

function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url && !url.includes("[PROJECT_REF]") && !url.includes("[PASSWORD]")
  );
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = createOrderSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // Without keys an "online payment" order would be created but never paid.
    if (input.paymentMethod === "RAZORPAY" && !razorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            "Online payment is not available right now. Please choose Cash on Delivery.",
        },
        { status: 503 }
      );
    }
    const orderNumber = generateReferenceCode("RHU");

    // Server-side price calculation (never trust client totals)
    let subtotal = 0;
    const resolvedItems: {
      productId: string;
      variantId: string | null;
      productName: string;
      variantName: string | null;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }[] = [];

    const dbReady = isDatabaseConfigured();

    if (dbReady) {
      for (const reqItem of input.items) {
        const product = await prisma.product.findFirst({
          where: {
            OR: [{ id: reqItem.productId }, { slug: reqItem.slug }],
            isActive: true,
          },
          include: { variants: { where: { isActive: true } }, inventory: true },
        });
        if (!product) {
          return NextResponse.json(
            { error: `Product not found: ${reqItem.slug}` },
            { status: 404 }
          );
        }
        const variant =
          product.variants.find((v) => v.id === reqItem.variantId) ??
          product.variants.find((v) => v.isDefault) ??
          product.variants[0];

        // Early check so customers see a clear message before payment starts.
        // The real, race-safe deduction happens in the transaction below.
        const available = product.inventory
          .filter(
            (inv) => !variant || !inv.variantId || inv.variantId === variant.id
          )
          .reduce(
            (sum, inv) =>
              sum + Math.max(0, inv.quantity - inv.reservedQuantity),
            0
          );
        const alreadyRequested = resolvedItems
          .filter(
            (r) =>
              r.productId === product.id &&
              r.variantId === (variant?.id ?? null)
          )
          .reduce((sum, r) => sum + r.quantity, 0);
        if (available < alreadyRequested + reqItem.quantity) {
          return NextResponse.json(
            {
              error: new InsufficientStockError(product.name, available)
                .message,
            },
            { status: 409 }
          );
        }
        const unitPrice =
          Number(product.price) + (variant ? Number(variant.priceDelta) : 0);
        const lineTotal = unitPrice * reqItem.quantity;
        subtotal += lineTotal;

        resolvedItems.push({
          productId: product.id,
          variantId: variant?.id ?? null,
          productName: product.name,
          variantName: variant?.name ?? null,
          unitPrice,
          quantity: reqItem.quantity,
          lineTotal,
        });
      }
    } else {
      for (const reqItem of input.items) {
        const sample = SAMPLE_PRODUCTS.find(
          (p) => p.id === reqItem.productId || p.slug === reqItem.slug
        );
        if (!sample) {
          return NextResponse.json(
            { error: `Product not found: ${reqItem.slug}` },
            { status: 404 }
          );
        }
        const lineTotal = sample.price * reqItem.quantity;
        subtotal += lineTotal;
        resolvedItems.push({
          productId: sample.id,
          variantId: sample.defaultVariantId ?? null,
          productName: sample.name,
          variantName: sample.defaultVariantName ?? null,
          unitPrice: sample.price,
          quantity: reqItem.quantity,
          lineTotal,
        });
      }
    }

    const promo = input.promoCode
      ? evaluatePromoCode(input.promoCode, subtotal)
      : { valid: false, discountAmount: 0 };
    const discountAmount = promo.valid ? promo.discountAmount : 0;

    const shippingFee =
      subtotal >= siteConfig.freeShippingThreshold
        ? 0
        : siteConfig.standardShippingFee;
    const totalAmount = Math.max(0, subtotal - discountAmount) + shippingFee;

    let razorpayOrderId: string | null = null;
    const rzpKeyId = process.env.RAZORPAY_KEY_ID;
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (input.paymentMethod === "RAZORPAY") {
      const razorpay = new Razorpay({
        key_id: rzpKeyId!,
        key_secret: rzpKeySecret!,
      });
      const rzpOrder = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: "INR",
        receipt: orderNumber,
      });
      razorpayOrderId = rzpOrder.id;
    }

    if (dbReady) {
      const user = await getCurrentUser();
      await prisma.$transaction(
        async (tx) => {
          await deductStock(tx, resolvedItems);
          await tx.order.create({
            data: {
              orderNumber,
              userId: user?.id ?? null,
              customerName: input.customerName,
              customerEmail: input.customerEmail,
              customerPhone: input.customerPhone,
              shippingAddress: input.shippingAddress,
              subtotal,
              shippingFee,
              discountAmount,
              totalAmount,
              currency: "INR",
              status: input.paymentMethod === "COD" ? "CONFIRMED" : "PENDING",
              paymentStatus: "PENDING",
              notes: input.notes ?? null,
              items: {
                create: resolvedItems.map((item) => ({
                  productId: item.productId,
                  variantId: item.variantId,
                  productName: item.productName,
                  variantName: item.variantName,
                  unitPrice: item.unitPrice,
                  quantity: item.quantity,
                  lineTotal: item.lineTotal,
                })),
              },
              payments: {
                create: {
                  provider: input.paymentMethod === "COD" ? "COD" : "RAZORPAY",
                  providerOrderId: razorpayOrderId,
                  amount: totalAmount,
                  currency: "INR",
                  status: "PENDING",
                },
              },
            },
          });
        },
        { maxWait: 10_000, timeout: 20_000 }
      );
    }

    return NextResponse.json({
      success: true,
      orderNumber,
      totalAmount,
      amountPaise: Math.round(totalAmount * 100),
      currency: "INR",
      razorpayOrderId,
      // The key id is public; read it at runtime so key changes need no rebuild.
      razorpayKeyId: razorpayOrderId ? rzpKeyId : null,
    });
  } catch (error) {
    if (error instanceof InsufficientStockError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Unable to create order at this time." },
      { status: 500 }
    );
  }
}
