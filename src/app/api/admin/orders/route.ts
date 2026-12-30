import {stockContext} from "@/lib/store-server";
import {queueRestockEmails} from "@/lib/restock";
import { z } from "zod";
import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";
import { restoreStock } from "@/lib/inventory";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import { transitions, paymentActions } from "@/lib/order-policy";

const common = {
  orderId: z.string().min(1),
  revision: z.number().int().nonnegative(),
  note: z.string().trim().max(1000).optional(),
};
const schema = z.discriminatedUnion("action", [
  z.strictObject({
    ...common,
    action: z.literal("status"),
    status: z.enum(OrderStatus),
    restock: z.boolean().optional(),
  }),
  z.strictObject({
    ...common,
    action: z.literal("payment"),
    paymentStatus: z.enum(["CAPTURED", "FAILED", "REFUNDED"]),
    confirmed: z.literal(true),
  }),
  z.strictObject({
    ...common,
    action: z.literal("shipping"),
    trackingNumber: z.string().trim().max(100),
    courier: z.string().trim().max(100),
    trackingUrl: z.union([
      z.literal(""),
      z.url({ protocol: /^https$/ }).max(500),
    ]),
  }),
  z.strictObject({
    ...common,
    action: z.literal("note"),
    note: z.string().trim().min(1).max(1000),
  }),
]);
class Conflict extends Error {}
const fail = (error: string, status: number) =>
  Response.json({ error }, { status });
export async function PATCH(req: Request) {
  const actor = await requireAdminUser();
  if (!actor) return fail("Unauthorized", 401);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Check the update fields.", 400);
  const d = parsed.data;
  if (
    actor.role !== "ADMIN" &&
    (d.action === "payment" ||
      (d.action === "status" && ["CANCELLED", "RETURNED"].includes(d.status)))
  )
    return fail("Administrator approval required.", 403);
  try {
    await prisma.$transaction(
      async (tx) => {
        const where = { id: d.orderId, revision: d.revision };
        const o = await tx.order.findFirst({
          where,
          include: { items: true, payments: true },
        });
        if (!o)
          throw new Conflict(
            "Order changed or missing. Reload before updating.",
          );
        const before = {
          status: o.status,
          paymentStatus: o.paymentStatus,
          trackingNumber: o.trackingNumber,
          courier: o.courier,
          trackingUrl: o.trackingUrl,
        };
        const after = { ...before };
        let restock = false;
        switch (d.action) {
          case "status":
            if (!transitions[o.status].includes(d.status))
              throw new Conflict("Invalid order transition.");
            after.status = d.status;
            restock =
              d.status === "CANCELLED" ||
              (d.status === "RETURNED" && d.restock === true);
            break;
          case "shipping":
            after.trackingNumber = d.trackingNumber;
            after.courier = d.courier;
            after.trackingUrl = d.trackingUrl;
            break;
          case "payment":
            if (
              !paymentActions(o.status, o.paymentStatus).includes(
                d.paymentStatus,
              )
            )
              throw new Conflict("Payment change unavailable.");
            after.paymentStatus = d.paymentStatus;
            break;
        }
        const changed = await tx.order.updateMany({
          where,
          data: { ...after, revision: { increment: 1 } },
        });
        if (changed.count !== 1)
          throw new Conflict("Order changed. Reload before updating.");
        if (restock){await stockContext(tx,actor.email,after.status+" • "+o.orderNumber);await restoreStock(tx, o.items);}
        if (d.action === "payment") {
          const p = o.payments[0];
          if (
            o.payments.length !== 1 ||
            p.provider !== "COD" ||
            p.currency !== o.currency ||
            !p.amount.equals(o.totalAmount)
          )
            throw new Conflict("Requires a single full-value COD payment.");
          const result = await tx.payment.updateMany({
            where: { id: p.id, status: o.paymentStatus },
            data: { status: d.paymentStatus },
          });
          if (result.count !== 1)
            throw new Conflict("Payment already changed.");
        }
        await tx.orderEvent.create({
          data: {
            orderId: o.id,
            actor: actor.email,
            action: d.action,
            before,
            after: {
              ...after,
              restock,
              amount: o.totalAmount.toString(),
              currency: o.currency,
            },
            note: d.note,
          },
        });
      },
      { timeout: 20000 },
    );
    revalidateCatalog();
    if(d.action==="status" && (d.status==="CANCELLED"||d.status==="RETURNED"))queueRestockEmails();
    return Response.json({ success: true });
  } catch (e) {
    if (e instanceof Conflict) return fail(e.message, 409);
    return fail("Could not save. Refresh to check the current order.", 500);
  }
}
