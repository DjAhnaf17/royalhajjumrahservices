import { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { z } from "zod";
export function searchOrders(params: URLSearchParams) {
  const q = params.get("q")?.trim().slice(0, 120);
  const status = z.enum(OrderStatus).safeParse(params.get("status")).data;
  const paymentStatus = z
    .enum(PaymentStatus)
    .safeParse(params.get("payment")).data;
  const start = z.iso.date().safeParse(params.get("from")).data;
  const end = z.iso.date().safeParse(params.get("to")).data;
  const where: Prisma.OrderWhereInput = {
    status,
    paymentStatus,
    createdAt: {
      gte: start ? new Date(start + "T00:00:00+05:30") : undefined,
      lte: end ? new Date(end + "T23:59:59.999+05:30") : undefined,
    },
    OR: q
      ? ["orderNumber", "customerName", "customerEmail", "customerPhone"].map(
          (k) => ({ [k]: { contains: q, mode: "insensitive" } }),
        )
      : undefined,
  };
  const sort = params.get("sort");
  const orderBy: Prisma.OrderOrderByWithRelationInput[] =
    sort === "amount"
      ? [{ totalAmount: "desc" }]
      : [{ createdAt: sort === "oldest" ? "asc" : "desc" }];
  orderBy.push({ id: "desc" });
  return { where, orderBy };
}
