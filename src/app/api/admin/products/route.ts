import {stockContext} from "@/lib/store-server";
import {queueRestockEmails} from "@/lib/restock";
import { NextResponse } from "next/server";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";

const createProductSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(2).max(160),
  slug: z
    .string()
    .min(2)
    .max(160)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and dashes",
    ),
  subtitle: z.string().max(250).optional(),
  description: z.string().min(5),
  price: z.coerce.number().positive(),
  compareAtPrice: z.coerce.number().positive().nullable().optional(),
  imageUrl: z.string().min(1),
  stockQuantity: z.coerce.number().int().min(0).default(20),
  isFeatured: z.boolean().default(false),
});

export async function GET() {
  const admin = await requireAdminUser();
  if (admin?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    include: {
      category: true,
      inventory: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const admin = await requireAdminUser();
  if (admin?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await req.json().catch(() => null);
  const parsed = createProductSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]
          ? `${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`
          : "Invalid product data",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const sku = `RHU-${data.slug.slice(0, 8).toUpperCase()}-${Date.now()
    .toString()
    .slice(-4)}`;

  const slugTaken = await prisma.product.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });
  if (slugTaken) {
    return NextResponse.json(
      { error: `The slug "${data.slug}" is already used by another product.` },
      { status: 409 },
    );
  }

  const created = await prisma.$transaction(async (tx) => {
    await stockContext(tx,admin.email,"Opening stock");
    const created = await tx.product.create({
      data: {
        categoryId: data.categoryId,
        name: data.name,
        slug: data.slug,
        subtitle: data.subtitle ?? null,
        description: data.description,
        price: data.price,
        compareAtPrice: data.compareAtPrice ?? null,
        isFeatured: data.isFeatured,
        images: {
          create: {
            url: data.imageUrl,
            altText: data.name,
            isPrimary: true,
            sortOrder: 0,
          },
        },
        variants: {
          create: {
            sku,
            name: "Standard",
            isDefault: true,
          },
        },
      },
      include: { variants: true },
    });

    if (created.variants[0]) {
      await tx.inventory.create({
        data: {
          productId: created.id,
          variantId: created.variants[0].id,
          quantity: data.stockQuantity,
        },
      });
    }

    return created;
  });
  revalidateCatalog();
  return NextResponse.json({ product: created }, { status: 201 });
}

const updateProductSchema = z.object({
  expectedStock: z.number().int().optional(),
  productId: z.string().min(1),
  isActive: z.boolean().optional(),
  price: z.coerce.number().positive().max(10_000_000).optional(),
  compareAtPrice: z.coerce
    .number()
    .positive()
    .max(10_000_000)
    .nullable()
    .optional(),
  stockQuantity: z.coerce.number().int().min(0).max(1_000_000).optional(),
  lowStockThreshold: z.coerce.number().int().min(0).max(100_000).optional(),
});

export async function PATCH(req: Request) {
  const admin = await requireAdminUser();
  if (admin?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = updateProductSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update payload" },
      { status: 400 },
    );
  }

  const {
    productId,
    isActive,
    price,
    compareAtPrice,
    stockQuantity,
    lowStockThreshold,
  } = parsed.data;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: true, inventory: true },
  });
  if (!product||product.archivedAt) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (
    (product.inventory.length > 1 || product.variants.length > 1) &&
    (stockQuantity !== undefined || lowStockThreshold !== undefined || price!==undefined || compareAtPrice!==undefined || isActive!==undefined)
  )
    return NextResponse.json(
      { error: "Adjust individual variants in inventory." },
      { status: 409 },
    );
  if (
    stockQuantity !== undefined &&
    (parsed.data.expectedStock !== (product.inventory[0]?.quantity ?? 0) ||
      stockQuantity < (product.inventory[0]?.reservedQuantity ?? 0))
  )
    return NextResponse.json(
      { error: "Check reserved stock and refresh." },
      { status: 409 },
    );
  const finalPrice = price ?? Number(product.price);
  const finalCompareAt =
    compareAtPrice !== undefined
      ? compareAtPrice
      : product.compareAtPrice
        ? Number(product.compareAtPrice)
        : null;
  if (finalCompareAt !== null && finalCompareAt <= finalPrice) {
    return NextResponse.json(
      { error: "The original price must be higher than the selling price." },
      { status: 400 },
    );
  }

  await prisma.$transaction(
    async (tx) => {
      await stockContext(tx,admin.email,"Dashboard edit");
      const productData = {
        ...(typeof isActive === "boolean" ? { isActive } : {}),
        ...(price !== undefined ? { price } : {}),
        ...(compareAtPrice !== undefined ? { compareAtPrice } : {}),
      };
      if (Object.keys(productData).length > 0) {
        await tx.product.update({
          where: { id: productId,updatedAt:product.updatedAt },
          data: productData,
        });
      }

      if (stockQuantity === undefined && lowStockThreshold === undefined) {
        return;
      }

      // Stock lives on the default variant's inventory row (one per product here).
      const defaultVariant =
        product.variants.find((v) => v.isDefault) ?? product.variants[0];
      const row =
        product.inventory.find((inv) => inv.variantId === defaultVariant?.id) ??
        product.inventory[0];

      if (row) {
        await tx.inventory.update({
          where: { id: row.id, updatedAt: row.updatedAt },
          data: {
            ...(stockQuantity !== undefined ? { quantity: stockQuantity } : {}),
            ...(lowStockThreshold !== undefined ? { lowStockThreshold } : {}),
          },
        });
      } else {
        await tx.inventory.create({
          data: {
            productId,
            variantId: defaultVariant?.id ?? null,
            quantity: stockQuantity ?? 0,
            ...(lowStockThreshold !== undefined ? { lowStockThreshold } : {}),
          },
        });
      }
    },
    { maxWait: 10_000, timeout: 20_000 },
  );

  revalidateCatalog();
  queueRestockEmails();return NextResponse.json({ success: true });
}
