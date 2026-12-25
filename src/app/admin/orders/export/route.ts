import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { searchOrders } from "@/lib/order-search";
import { ist } from "@/lib/order-policy";
export async function GET(req: Request) {
  if ((await requireAdminUser())?.role !== "ADMIN")
    return new Response(null, { status: 403 });
  const rows = await prisma.order.findMany({
    ...searchOrders(new URL(req.url).searchParams),
    take: 5000,
    select: {
      orderNumber: true,
      createdAt: true,
      customerName: true,
      status: true,
      paymentStatus: true,
      totalAmount: true,
    },
  });
  const csv = [
    ["Order", "Date IST", "Customer", "Status", "Payment", "Total INR"],
    ...rows.map((o) => [
      o.orderNumber,
      ist(o.createdAt),
      o.customerName,
      o.status,
      o.paymentStatus,
      String(o.totalAmount),
    ]),
  ]
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            (/^\s*[=+@-]/.test(v) ? "'" : "") +
            v.replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv;charset=utf-8",
      "Content-Disposition": "attachment; filename=orders.csv",
      "Cache-Control": "private,no-store",
    },
  });
}
