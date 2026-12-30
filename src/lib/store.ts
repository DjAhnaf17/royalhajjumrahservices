import { z } from "zod";
const code = z.string().trim().min(1).max(96);
const count = z.number().int().min(0).max(1000000);
const money = z.number().nonnegative().max(99999999).multipleOf(0.01);
const sku = code.regex(/^[\w./-]+$/);
const gallery = z
  .array(
    z
      .string()
      .max(800)
      .regex(
        /^(?:\/(?:images\/products\/[\w./-]+\.(?:png|jpg|jpeg|webp|avif)|api\/photos\/[\da-f-]{36})|https:\/\/(?:[\w-]+\.supabase\.co|images\.(?:pexels|unsplash)\.com|res\.cloudinary\.com)\/[^\s]+)$/i,
      )
      .refine((value) => !value.includes("..")),
  )
  .max(12);
const option = z.object({
  id: code.optional(),
  name: z.string().trim().min(1).max(100),
  sku,
  color: z.string().trim().max(60),
  size: z.string().trim().max(60),
  gallery,
  active: z.boolean(),
  price: money.positive(),
  cost: money.nullable(),
  quantity: count,
  threshold: count,
  version: z.iso.datetime().optional(),
});
export const productForm = z
  .object({
    id: code.optional(),
    updatedAt: z.iso.datetime().optional(),
    name: z.string().trim().min(2).max(160),
    slug: z
      .string()
      .max(160)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    categoryId: code,
    description: z.string().trim().max(5000),
    subtitle: z.string().trim().max(250),
    mrp: money.nullable(),
    featured: z.boolean(),
    bestseller: z.boolean(),
    status: z.enum(["Draft", "Published", "Archived"]),
    gallery,
    variants: z.array(option).min(1).max(100),
    reason: z.string().trim().min(1).max(200),
  })
  .superRefine((p, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: "custom", message });
    if (
      p.status === "Published" &&
      (!p.description ||
        !p.variants.some((v) => v.active) ||
        p.variants.some(
          (v) => v.active && !v.gallery.length && !p.gallery.length,
        ))
    )
      fail(
        "Published products need a description, an active variant and photos for every active option.",
      );
    if (p.variants.some((v) => p.mrp !== null && v.price > p.mrp))
      fail("MRP cannot be below a selling price.");
    if (
      new Set(p.variants.map((v) => v.sku.toUpperCase())).size !==
      p.variants.length
    )
      fail("Each variant needs a unique SKU.");
  });
export type ProductForm = z.infer<typeof productForm>;
export const batchRows = z
  .array(
    z.object({
      sku,
      quantity: count,
      threshold: count,
      version: z.iso.datetime(),
    }),
  )
  .min(1)
  .max(1000);
export const importRows = z
  .array(
    z.object({
      name: z.string().trim().min(2).max(160),
      unit: z.string().trim().max(40).optional(),
      sku,
      quantity: count,
      price: money.positive(),
      mrp: money.nullable(),
      cost: money.nullable(),
      threshold: count,
    }),
  )
  .min(1)
  .max(1000);
export type Draft = z.infer<typeof importRows>[number];
export const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("product"), product: productForm }),
  z.object({
    action: z.literal("delete"),
    id: code,
    updatedAt: z.iso.datetime(),
  }),
  z.object({
    action: z.literal("stock"),
    reason: z.string().trim().min(2).max(200),
    rows: batchRows,
  }),
  z.object({ action: z.literal("import"), categoryId: code, rows: importRows }),
  z.object({ action: z.literal("moderate"), id: code, approved: z.boolean() }),
  z.object({ action: z.literal("retry") }),
  z.object({
    action: z.literal("coupon"),
    code: code.toUpperCase().regex(/^[A-Z0-9_-]{2,40}$/),
    percent: z.boolean(),
    value: money.positive(),
    minimum: money,
    active: z.boolean(),
    expiresAt: z.iso.datetime().nullable(),
  }),
]);
export type Coupon = {
  code: string;
  percent: boolean;
  value: number;
  minimum: number;
  active: boolean;
  expiresAt: string | null;
};
export function discount(
  rule: Coupon | null,
  subtotal: number,
  now = Date.now(),
) {
  if (!rule?.active || (rule.expiresAt && Date.parse(rule.expiresAt) <= now))
    return {
      valid: false,
      discountAmount: 0,
      message: "This code is unavailable or expired.",
    };
  if (subtotal < rule.minimum)
    return {
      valid: false,
      discountAmount: 0,
      message: "Minimum subtotal ₹" + rule.minimum,
    };
  const amount = Math.min(
    subtotal,
    rule.percent ? Math.round(subtotal * rule.value) / 100 : rule.value,
  );
  return {
    valid: true,
    discountAmount: amount,
    message: rule.code + " applied. You save ₹" + amount.toFixed(2),
  };
}
export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
export function stockStatus(
  quantity: number,
  reserved: number,
  threshold: number,
) {
  const available = quantity - reserved;
  return available <= 0
    ? "Sold out"
    : available <= threshold
      ? "Low stock"
      : "Available";
}
