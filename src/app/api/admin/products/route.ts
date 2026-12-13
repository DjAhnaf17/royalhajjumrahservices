import { NextResponse } from "next/server";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";

const createProductSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(160),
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
  if (!admin) {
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
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await req.json();
  const parsed = createProductSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const sku = `RHU-${data.slug.slice(0, 8).toUpperCase()}-${Date.now()
    .toString()
    .slice(-4)}`;

  const created = await prisma.product.create({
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
    await prisma.inventory.create({
      data: {
        productId: created.id,
        variantId: created.variants[0].id,
        quantity: data.stockQuantity,
      },
    });
  }

  revalidateCatalog();
  return NextResponse.json({ product: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const schema = z.object({
    productId: z.string(),
    isActive: z.boolean().optional(),
    stockQuantity: z.coerce.number().int().min(0).optional(),
  });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const { productId, isActive, stockQuantity } = parsed.data;

  if (typeof isActive === "boolean") {
    await prisma.product.update({
      where: { id: productId },
      data: { isActive },
    });
  }

  if (typeof stockQuantity === "number") {
    await prisma.inventory.updateMany({
      where: { productId },
      data: { quantity: stockQuantity },
    });
  }

  revalidateCatalog();
  return NextResponse.json({ success: true });
}
