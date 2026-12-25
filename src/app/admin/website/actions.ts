"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { websiteSchema, policies } from "@/lib/website";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
const content = z.discriminatedUnion("kind", [
  websiteSchema.extend({ kind: z.literal("website") }),
  z.object({ kind: z.enum(policies), body: z.string().trim().max(20000) }),
  z.object({
    kind: z.literal("faq"),
    id: z.string().min(1).optional(),
    question: z.string().trim().min(3).max(300),
    answer: z.string().trim().min(3).max(3000),
    category: z.string().trim().min(2).max(80),
    sortOrder: z.coerce.number().int().min(0).max(10000),
    isPublished: z.literal("on").optional(),
  }),
]);
export async function publish(form: FormData) {
  if ((await requireAdminUser())?.role !== "ADMIN") redirect("/account");
  const parsed = content.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/admin/website?result=invalid");
  const d = parsed.data;
  try {
    if (d.kind === "faq") {
      const fields = {
        question: d.question,
        answer: d.answer,
        category: d.category,
        sortOrder: d.sortOrder,
        isPublished: !!d.isPublished,
      };
      if (d.id) await prisma.faq.update({ where: { id: d.id }, data: fields });
      else await prisma.faq.create({ data: fields });
    } else {
      const fields =
        d.kind === "website"
          ? { metadata: websiteSchema.parse(d) }
          : { body: d.body || null };
      await prisma.siteContent.upsert({
        where: { key: d.kind },
        create: { key: d.kind, section: "website", ...fields },
        update: { ...fields, isActive: true },
      });
    }
  } catch {
    redirect("/admin/website?result=error");
  }
  if (d.kind === "faq") revalidateCatalog();
  revalidateTag("website", { expire: 0 });
  revalidatePath("/", "layout");
  redirect("/admin/website?result=saved");
}
