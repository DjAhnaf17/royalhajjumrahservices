import { visibleInventoryIds } from "@/lib/store-server";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET(req: Request) {
  if ((await requireAdminUser())?.role !== "ADMIN")
    return new Response(null, { status: 403 });
  const since = Number(new URL(req.url).searchParams.get("since"));
  const until = Date.now();
  const createdAt = {
    gt: new Date(
      Number.isSafeInteger(since) && since > 0 && since <= until ? since : 0,
    ),
    lte: new Date(until),
  };
  const [orders, events] = await Promise.all([
    prisma.order.count({ where: { createdAt } }),
    prisma.stockMovement.count({
      where: {
        createdAt,
        inventoryId: { in: await visibleInventoryIds() },
        alert: { not: null },
      },
    }),
  ]);
  return Response.json(
    { orders, events, until },
    { headers: { "Cache-Control": "no-store" } },
  );
}
