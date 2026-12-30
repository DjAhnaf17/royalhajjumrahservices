import type { OrderStatus, Prisma } from "@prisma/client";

export interface StockLine {
  productId: string;
  variantId: string | null;
  productName: string;
  quantity: number;
}

export class InsufficientStockError extends Error {
  constructor(
    public productName: string,
    public available: number,
  ) {
    super(
      available > 0
        ? `Only ${available} left of "${productName}".`
        : `"${productName}" is out of stock.`,
    );
    this.name = "InsufficientStockError";
  }
}

/** Orders in these states no longer hold stock: it has been returned to inventory. */
const RELEASED_STATUSES: OrderStatus[] = ["CANCELLED", "REFUNDED"];

export function holdsStock(status: OrderStatus): boolean {
  return !RELEASED_STATUSES.includes(status);
}

/** Adds up quantities for the same product/variant so each is checked once. */
function mergeLines(lines: StockLine[]): StockLine[] {
  const merged = new Map<string, StockLine>();
  for (const line of lines) {
    const key = `${line.productId}:${line.variantId ?? ""}`;
    const existing = merged.get(key);
    if (existing) existing.quantity += line.quantity;
    else merged.set(key, { ...line });
  }
  return [...merged.values()];
}

async function findInventoryRow(tx: Prisma.TransactionClient, line: StockLine) {
  if (line.variantId) {
    const row = await tx.inventory.findUnique({
      where: { variantId: line.variantId },
    });
    return row?.productId===line.productId ? row : null;
  }
  return tx.inventory.findFirst({
    where: { productId: line.productId, variantId: null },
    orderBy: { quantity: "desc" },
  });
}

/**
 * Takes stock for an order. Each decrement only succeeds while enough units
 * remain, so two customers can't buy the last item at the same time.
 * Throws InsufficientStockError; run inside a transaction so a failure undoes all lines.
 */
export async function deductStock(
  tx: Prisma.TransactionClient,
  lines: StockLine[],
) {
  for (const line of mergeLines(lines)) {
    const row = await findInventoryRow(tx, line);
    if (!row) throw new InsufficientStockError(line.productName, 0);

    const result = await tx.inventory.updateMany({
      where: {
        id: row.id,
        reservedQuantity: row.reservedQuantity,
        quantity: { gte: line.quantity + (row.reservedQuantity ?? 0) },
      },
      data: { quantity: { decrement: line.quantity } },
    });
    if (result.count === 0) {
      const fresh = await tx.inventory.findUnique({ where: { id: row.id } });
      throw new InsufficientStockError(
        line.productName,
        Math.max(0, (fresh?.quantity ?? 0)-(fresh?.reservedQuantity ?? 0)),
      );
    }
  }
}

/** Puts an order's stock back, e.g. when it is cancelled or refunded. */
export async function restoreStock(
  tx: Prisma.TransactionClient,
  lines: StockLine[],
) {
  for (const line of mergeLines(lines)) {
    const row = await findInventoryRow(tx, line);
    if (row) {
      await tx.inventory.update({
        where: { id: row.id },
        data: { quantity: { increment: line.quantity } },
      });
    } else {
      await tx.inventory.create({
        data: {
          productId: line.productId,
          variantId: line.variantId,
          quantity: line.quantity,
        },
      });
    }
  }
}
