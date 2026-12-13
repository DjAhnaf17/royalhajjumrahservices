import { describe, expect, it } from "vitest";
import type { Prisma } from "@prisma/client";
import {
  deductStock,
  holdsStock,
  InsufficientStockError,
  restoreStock,
} from "@/lib/inventory";

interface Row {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
}

/** A tiny in-memory stand-in for the parts of the Prisma inventory API we use. */
function fakeTx(rows: Row[]) {
  const inventory = {
    findUnique: async ({
      where,
    }: {
      where: { id?: string; variantId?: string };
    }) =>
      rows.find((r) =>
        where.id ? r.id === where.id : r.variantId === where.variantId
      ) ?? null,
    findFirst: async ({ where }: { where: { productId: string } }) =>
      rows.find((r) => r.productId === where.productId) ?? null,
    updateMany: async ({
      where,
      data,
    }: {
      where: { id: string; quantity: { gte: number } };
      data: { quantity: { decrement: number } };
    }) => {
      const row = rows.find(
        (r) => r.id === where.id && r.quantity >= where.quantity.gte
      );
      if (!row) return { count: 0 };
      row.quantity -= data.quantity.decrement;
      return { count: 1 };
    },
    update: async ({
      where,
      data,
    }: {
      where: { id: string };
      data: { quantity: { increment: number } };
    }) => {
      const row = rows.find((r) => r.id === where.id)!;
      row.quantity += data.quantity.increment;
      return row;
    },
    create: async ({ data }: { data: Omit<Row, "id"> }) => {
      const row = { id: `new-${rows.length}`, ...data };
      rows.push(row);
      return row;
    },
  };
  return { inventory } as unknown as Prisma.TransactionClient;
}

const line = (quantity: number, variantId: string | null = "v1") => ({
  productId: "p1",
  variantId,
  productName: "Ihram Set",
  quantity,
});

describe("inventory", () => {
  it("deducts stock for an order", async () => {
    const rows = [{ id: "i1", productId: "p1", variantId: "v1", quantity: 5 }];
    await deductStock(fakeTx(rows), [line(2)]);
    expect(rows[0].quantity).toBe(3);
  });

  it("merges repeated lines and refuses to oversell", async () => {
    const rows = [{ id: "i1", productId: "p1", variantId: "v1", quantity: 3 }];
    await expect(deductStock(fakeTx(rows), [line(2), line(2)])).rejects.toThrow(
      InsufficientStockError
    );
    expect(rows[0].quantity).toBe(3);
  });

  it("reports how many are left", async () => {
    const rows = [{ id: "i1", productId: "p1", variantId: "v1", quantity: 1 }];
    await expect(deductStock(fakeTx(rows), [line(4)])).rejects.toThrow(
      'Only 1 left of "Ihram Set".'
    );
  });

  it("falls back to the product's row when no variant is given", async () => {
    const rows = [{ id: "i1", productId: "p1", variantId: "v1", quantity: 5 }];
    await deductStock(fakeTx(rows), [line(5, null)]);
    expect(rows[0].quantity).toBe(0);
  });

  it("puts stock back", async () => {
    const rows = [{ id: "i1", productId: "p1", variantId: "v1", quantity: 0 }];
    await restoreStock(fakeTx(rows), [line(2), line(1)]);
    expect(rows[0].quantity).toBe(3);
  });

  it("knows which order statuses hold stock", () => {
    expect(holdsStock("PENDING")).toBe(true);
    expect(holdsStock("DELIVERED")).toBe(true);
    expect(holdsStock("CANCELLED")).toBe(false);
    expect(holdsStock("REFUNDED")).toBe(false);
  });
});
