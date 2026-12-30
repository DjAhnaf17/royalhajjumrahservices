import { emailReady } from "@/lib/restock";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import { z } from "zod";
const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.enum(["subscribe", "unsubscribe"]),
    variantId: z.string().min(1),
  }),
  z.object({
    action: z.literal("review"),
    productId: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(3).max(1000),
  }),
]);
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user)
    return Response.json({ message: "Sign in first." }, { status: 401 });
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ message: "Check your request." }, { status: 400 });
  const d = parsed.data;
  if (d.action === "review") {
    const delivered = await prisma.orderItem.findFirst({
      where: {
        productId: d.productId,
        order: { userId: user.id, status: "DELIVERED" },
      },
    });
    if (!delivered)
      return Response.json(
        { message: "Reviews are available after delivery on this account." },
        { status: 403 },
      );
    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`select 1 from users where id=${user.id} for update`;
      const where = { userId: user.id, productId: d.productId };
      const existing = await tx.productReview.findFirst({ where });
      const fields = {
        ...where,
        authorName: user.fullName?.split(" ")[0] || "Customer",
        rating: d.rating,
        comment: d.comment,
        isApproved: false,
        isVerified: true,
      };
      if (existing)
        await tx.productReview.update({
          where: { id: existing.id },
          data: fields,
        });
      else await tx.productReview.create({ data: fields });
    });
    revalidateCatalog();
    return Response.json({
      message: "Thank you. Your review is waiting for approval.",
    });
  }
  const key = { email: user.email, variantId: d.variantId };
  if (d.action === "unsubscribe") {
    await prisma.restockRequest.deleteMany({ where: key });
    return Response.json({ message: "Alert cancelled." });
  }
  const row = await prisma.inventory.findFirst({
    where: {
      variantId: d.variantId,
      variant: { isActive: true },
      product: {
        isActive: true,
        archivedAt: null,
        category: { isActive: true },
      },
    },
  });
  if (!row || row.quantity > row.reservedQuantity)
    return Response.json(
      { message: "Refresh to check availability." },
      { status: 409 },
    );
  await prisma.restockRequest.upsert({
    where: { variantId_email: key },
    create: key,
    update: {},
  });
  return Response.json({
    message: emailReady()
      ? "We’ll email your account once when this option returns."
      : "Your request is saved. Email notifications are currently paused.",
  });
}
