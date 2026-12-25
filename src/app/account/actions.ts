"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const fullName = z.string().trim().min(2).max(120);
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{7,23}$/)
  .refine((v) => v.replace(/\D/g, "").length >= 7);
const text = z.string().trim().min(2).max(100);
const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("profile"),
    fullName,
    phone: z.union([phone, z.literal("")]),
  }),
  z.object({
    action: z.literal("address"),
    id: z.string().optional(),
    fullName,
    phone,
    addressLine1: text.min(3).max(200),
    addressLine2: z.string().trim().max(200),
    city: text,
    state: text,
    postalCode: z
      .string()
      .trim()
      .regex(/^[1-9]\d{5}$/),
    isDefault: z.literal("on").optional(),
  }),
  z.object({ action: z.literal("remove"), id: z.string().min(1) }),
]);
export async function saveAccount(form: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const result = schema.safeParse(Object.fromEntries(form));
  if (!result.success) redirect("/account?result=invalid");
  const data = result.data,
    userId = user.id;
  try {
    if (data.action === "profile") {
      const fields = { fullName: data.fullName, phone: data.phone || null };
      await prisma.profile.upsert({
        where: { userId },
        create: { userId, ...fields },
        update: fields,
      });
    } else {
      await prisma.$transaction(
        async (tx) => {
          const addresses = await tx.address.findMany({
            where: { userId },
            select: { id: true, isDefault: true },
            orderBy: { createdAt: "asc" },
          });
          const existing = addresses.find((a) => a.id === data.id);
          if (data.id !== undefined && !existing)
            throw Error("Unknown address");
          if (data.action === "remove") {
            await tx.address.delete({ where: { id: data.id, userId } });
            const next = addresses.find((a) => a.id !== data.id);
            if (existing?.isDefault && next)
              await tx.address.update({
                where: { id: next.id, userId },
                data: { isDefault: true },
              });
            return;
          }
          const isDefault =
            !!data.isDefault ||
            !!existing?.isDefault ||
            !addresses.some((a) => a.isDefault);
          if (isDefault)
            await tx.address.updateMany({
              where: { userId, isDefault: true },
              data: { isDefault: false },
            });
          const fields = {
            fullName: data.fullName,
            phone: data.phone,
            addressLine1: data.addressLine1,
            addressLine2: data.addressLine2,
            city: data.city,
            state: data.state,
            postalCode: data.postalCode,
            country: "India",
            isDefault,
          };
          if (existing)
            await tx.address.update({
              where: { id: existing.id, userId },
              data: fields,
            });
          else await tx.address.create({ data: { ...fields, userId } });
        },
        { isolationLevel: "Serializable", timeout: 15000 },
      );
    }
  } catch {
    redirect("/account?result=error");
  }
  revalidatePath("/account");
  revalidatePath("/checkout");
  redirect("/account?result=saved");
}

export async function logout() {
  const client = await createSupabaseServerClient();
  if (!client || (await client.auth.signOut({ scope: "local" })).error)
    redirect("/account?result=error");
  redirect("/login");
}
