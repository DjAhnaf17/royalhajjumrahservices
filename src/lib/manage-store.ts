import { Prisma } from "@prisma/client";
import { randomUUID } from "node:crypto";
import type { z } from "zod";
import { command, slugify, type ProductForm, type Draft } from "./store";
import { stockContext } from "./store-server";
type Tx = Prisma.TransactionClient;
export class StoreConflict extends Error {}
function check(
  value: unknown,
  message = "The stock or product changed. Refresh before saving.",
): asserts value {
  if (!value) throw new StoreConflict(message);
}
async function saveProduct(tx: Tx, p: ProductForm) {
  const price = (p.variants.find((v) => v.active) ?? p.variants[0]).price;
  const data = {
    name: p.name,
    slug: p.slug,
    subtitle: p.subtitle,
    description: p.description,
    categoryId: p.categoryId,
    price,
    compareAtPrice: p.mrp,
    isActive: p.status === "Published",
    archivedAt: p.status === "Archived" ? new Date() : null,
    isFeatured: p.featured,
    isBestseller: p.bestseller,
  };
  if (data.isActive)
    check(
      await tx.productCategory.findFirst({
        where: { id: p.categoryId, isActive: true },
      }),
      "Select a visible category.",
    );
  if (p.id) check(p.updatedAt);
  const product = p.id
    ? await tx.product.update({
        where: { id: p.id, updatedAt: p.updatedAt },
        data,
      })
    : await tx.product.create({ data });
  const productId = product.id;
  const old = await tx.productVariant.findMany({
    where: { productId },
    include: { inventory: true },
  });
  check(
    old.every((o) => p.variants.some((v) => o.id === v.id)),
    "Disable existing options instead of removing them.",
  );
  check(
    !(await tx.inventory.count({ where: { productId, variantId: null } })),
    "This older product has shared inventory. Assign it to an option first.",
  );
  await tx.productImage.deleteMany({ where: { productId } });
  if (p.gallery.length)
    await tx.productImage.createMany({
      data: p.gallery.map((url, i) => ({
        url,
        productId,
        sortOrder: i,
        isPrimary: i === 0,
        altText: p.name,
      })),
    });
  const defaultIndex = Math.max(
    0,
    p.variants.findIndex((v) => v.active),
  );
  const ids = new Set();
  for (const [i, v] of p.variants.entries()) {
    const prev = old.find((x) => x.id === v.id);
    if (v.id) {
      check(prev && !ids.has(v.id));
      ids.add(v.id);
    }
    const fields = {
      sku: v.sku,
      name: v.name,
      color: v.color,
      size: v.size,
      gallery: v.gallery,
      priceDelta: new Prisma.Decimal(v.price).minus(price),
      isDefault: i === defaultIndex,
      isActive: v.active,
    };
    const variant = prev
      ? await tx.productVariant.update({
          where: { id: prev.id, productId },
          data: fields,
        })
      : await tx.productVariant.create({ data: { productId, ...fields } });
    const variantId = variant.id;
    const stock = { quantity: v.quantity, lowStockThreshold: v.threshold };
    if (prev?.inventory) {
      check(v.version && prev.inventory.updatedAt.toISOString() === v.version);
      check(
        v.quantity >= prev.inventory.reservedQuantity,
        "Cannot remove reserved units.",
      );
      await tx.inventory.update({
        where: {
          variantId,
          updatedAt: v.version,
          reservedQuantity: { lte: v.quantity },
        },
        data: stock,
      });
    } else
      await tx.inventory.create({ data: { variantId, productId, ...stock } });
    if (v.cost === null)
      await tx.variantCost.deleteMany({ where: { variantId } });
    else
      await tx.variantCost.upsert({
        where: { variantId },
        create: { variantId, amount: v.cost },
        update: { amount: v.cost },
      });
  }
}
async function importDrafts(tx: Tx, categoryId: string, rows: Draft[]) {
  const mapped = rows.map((r) => ({
    ...r,
    id: randomUUID(),
    variant: randomUUID(),
  }));
  check(
    new Set(rows.map((r) => r.sku.toUpperCase())).size === rows.length,
    "Duplicate SKUs in file.",
  );
  check(
    rows.every((r) => r.mrp === null || r.mrp >= r.price),
    "Check MRP and rate.",
  );
  await tx.product.createMany({
    data: mapped.map((r) => ({
      id: r.id,
      name: r.name,
      categoryId,
      description: r.name,
      slug:
        (slugify(r.name).slice(0, 85).replace(/-$/, "") || "product") +
        "-" +
        slugify(r.sku).slice(0, 64).replace(/-$/, ""),
      price: r.price,
      compareAtPrice: r.mrp,
      isActive: false,
    })),
  });
  await tx.productVariant.createMany({
    data: mapped.map((r) => ({
      id: r.variant,
      productId: r.id,
      sku: r.sku,
      isDefault: true,
      name: r.unit || "Standard",
    })),
  });
  await tx.inventory.createMany({
    data: mapped.map((r) => ({
      variantId: r.variant,
      productId: r.id,
      quantity: r.quantity,
      lowStockThreshold: r.threshold,
    })),
  });
  const costs = mapped.flatMap((r) =>
    r.cost === null ? [] : [{ variantId: r.variant, amount: r.cost }],
  );
  if (costs.length) await tx.variantCost.createMany({ data: costs });
}
export async function manageStore(
  tx: Tx,
  d: z.infer<typeof command>,
  actor: string,
) {
  switch (d.action) {
    case "import":
      await stockContext(tx, actor, "Excel import • draft");
      return importDrafts(tx, d.categoryId, d.rows);
    case "stock": {
      await stockContext(tx, actor, d.reason);
      const rows = d.rows.map((r) => ({
        ...r,
        version: new Date(r.version).toISOString(),
      }));
      check(
        new Set(rows.map((r) => r.sku)).size === rows.length,
        "Duplicate SKU.",
      );
      const updated =
        await tx.$executeRaw`UPDATE inventory i SET quantity=r.quantity, low_stock_threshold=r.threshold, updated_at=clock_timestamp() AT TIME ZONE 'UTC'
 FROM product_variants v, jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) AS r(sku text,quantity int,threshold int,version timestamptz)
 WHERE v.sku=r.sku AND i.variant_id=v.id AND i.updated_at=(r.version AT TIME ZONE 'UTC') AND i.reserved_quantity<=r.quantity`;
      check(updated === rows.length);
      return;
    }
    case "product":
      await stockContext(tx, actor, d.product.reason);
      return saveProduct(tx, d.product);
    case "delete": {
      const removed = await tx.product.deleteMany({
        where: {
          id: d.id,
          updatedAt: d.updatedAt,
          isActive: false,
          orderItems: { none: {} },
          reviews: { none: {} },
          cartItems: { none: {} },
          wishlistItems: { none: {} },
          inventory: {
            none: {
              OR: [{ quantity: { gt: 0 } }, { reservedQuantity: { gt: 0 } }],
            },
          },
          variants: { none: { subscriptions: { some: {} } } },
        },
      });
      check(
        removed.count === 1,
        "Only empty, unpublished products without customer activity can be deleted. Archive others.",
      );
      return;
    }
    case "moderate":
      return tx.productReview.update({
        where: { id: d.id },
        data: { isApproved: d.approved },
      });
    case "coupon": {
      check(!d.percent || d.value <= 100, "Percentage cannot exceed 100.");
      const { code, minimum, value, percent, active, expiresAt } = d;
      const fields = { minimum, value, percent, active, expiresAt };
      return tx.storeCoupon.upsert({
        where: { code },
        create: { code, ...fields },
        update: fields,
      });
    }
    case "retry":
      return;
  }
}
