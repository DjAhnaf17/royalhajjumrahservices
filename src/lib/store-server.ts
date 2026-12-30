import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import type { Coupon } from "./store";
export async function stockContext(
  tx: Prisma.TransactionClient,
  actor: string,
  reason: string,
) {
  await tx.$queryRaw`select set_config('store.actor',${actor},true) as actor,set_config('store.reason',${reason},true) as reason`;
}
export async function findCoupon(raw: string): Promise<Coupon | null> {
  const rule = await prisma.storeCoupon.findUnique({
    where: { code: raw.trim().toUpperCase() },
  });
  return rule?.active
    ? {
        ...rule,
        value: Number(rule.value),
        minimum: Number(rule.minimum),
        expiresAt: rule.expiresAt?.toISOString() ?? null,
      }
    : null;
}

// Avoid reporting unpublished imports as sold-out customer options.
export async function visibleInventoryIds() {
  const rows = await prisma.inventory.findMany({
    where: {
      product: {
        isActive: true,
        archivedAt: null,
        category: { isActive: true },
      },
      variant: { isActive: true },
    },
    select: { id: true },
  });
  return rows.map((row) => row.id);
}
