"use server";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import { InquiryStatus } from "@prisma/client";
import { z } from "zod";
const text = z.string().trim().min(1).max(200);
const slug = text.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const count = z.coerce.number().int().min(0).max(1000000);
const id = text,
  updatedAt = z.coerce.date(),
  isActive = z.literal("on").optional().transform(Boolean);
const schema = z.discriminatedUnion("section", [
  z.object({
    section: z.literal("categories"),
    name: text,
    slug,
    id: id.optional(),
    isActive,
    description: z.string().max(1500),
  }),
  z.object({
    section: z.literal("inventory"),
    id,
    updatedAt,
    quantity: count,
    lowStockThreshold: count,
  }),
  z.object({
    section: z.literal("inquiries"),
    id,
    updatedAt,
    status: z.enum(InquiryStatus),
    adminNotes: z.string().max(1000),
  }),
  z.object({
    section: z.enum(["hajj", "umrah"]),
    id: id.optional(),
    name: text,
    slug,
    pricePerPerson: z.coerce.number().positive().max(99999999),
    tier: z.enum(["ESSENTIAL", "EXECUTIVE", "ROYAL"]),
    durationDays: count,
    durationNights: count,
    departureCities: text.transform((s) =>
      s
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
    ),
    departureDate: z
      .union([z.iso.date(), z.literal("")])
      .transform((s) => (s ? new Date(s) : null)),
    makkahHotel: text,
    makkahDistance: text,
    madinahHotel: text,
    madinahDistance: text,
    accommodationBasis: text,
    seatsTotal: count,
    seatsAvailable: count,
    shortDescription: z.string().trim().min(5).max(500),
    fullDescription: z.string().trim().min(5).max(20000),
    imageUrl: z
      .string()
      .regex(/^(\/[^/]|https:\/\/)/)
      .max(1000),
    isActive,
  }),
]);
export async function save(form: FormData) {
  const actor = await requireAdminUser();
  if (!actor) redirect("/admin-login");
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const section = String(form.get("section"));
    redirect(
      ["hajj", "umrah", "categories", "inventory", "inquiries"].includes(
        section,
      )
        ? "/admin/" + section + "?result=error"
        : "/admin",
    );
  }
  const d = parsed.data;
  if (actor.role !== "ADMIN" && d.section !== "inquiries") redirect("/admin");
  let ok = false;
  try {
    switch (d.section) {
      case "categories": {
        const data = {
          name: d.name,
          slug: d.slug,
          description: d.description,
          isActive: d.isActive,
        };
        if (d.id)
          await prisma.productCategory.update({ where: { id: d.id }, data });
        else await prisma.productCategory.create({ data });
        break;
      }
      case "inventory":
        await prisma.inventory.update({
          where: {
            id: d.id,
            updatedAt: d.updatedAt,
            reservedQuantity: { lte: d.quantity },
          },
          data: {
            quantity: d.quantity,
            lowStockThreshold: d.lowStockThreshold,
          },
        });
        break;
      case "inquiries":
        await prisma.bookingInquiry.update({
          where: { id: d.id, updatedAt: d.updatedAt },
          data: { status: d.status, adminNotes: d.adminNotes },
        });
        break;
      default: {
        const { id, section, ...fields } = d;
        if (
          d.seatsAvailable > d.seatsTotal ||
          d.durationDays < 1 ||
          !d.departureCities.length
        )
          throw Error();
        const pilgrimageType = section === "hajj" ? "HAJJ" : "UMRAH";
        if (id)
          await prisma.travelPackage.update({
            where: { id, pilgrimageType },
            data: fields,
          });
        else
          await prisma.travelPackage.create({
            data: { ...fields, pilgrimageType },
          });
      }
    }
    ok = true;
  } catch {
    ok = false;
  }
  if (ok) revalidateCatalog();
  redirect("/admin/" + d.section + "?result=" + (ok ? "saved" : "error"));
}
