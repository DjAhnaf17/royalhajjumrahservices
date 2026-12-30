import { it, expect } from "vitest";
import { PrismaClient } from "@prisma/client";
import { command, discount, stockStatus } from "@/lib/store";
import { previewRows } from "@/lib/stock-import";
import { manageStore } from "@/lib/manage-store";
import { deductStock, restoreStock } from "@/lib/inventory";
it("keeps offline figures separate, skips repeated MARG headers and preserves unknown counts", () => {
  const header = [
    "ITEM DESCRIPTION",
    "QTY.",
    "M.R.P.",
    "RATE",
    "AMOUNT",
    "COST",
  ];
  const rows = previewRows([
    header,
    ["BELT".padEnd(30) + "PCS", 2, 80, 49.5, 99, 30],
    ["STOCK & RATES STATEMENT", "", "", "Page"],
    header,
    ["BELT", " -", 0, 0, 0, 0],
    ["TOTAL AMOUNT ON COST 60"],
    ["Footer", 1, 2, 3],
  ]);
  expect(rows).toHaveLength(2);
  expect(rows[0]).toMatchObject({
    name: "BELT",
    selected: false,
    reported: 2,
    quantity: 0,
    price: 49.5,
    unit: "PCS",
  });
  expect(rows[1].reported).toBeNull();
  expect(rows[0].notes).toContain("Similar");
});
it("rejects negative, fractional or unversioned stock adjustments", () => {
  for (const quantity of [-1, 0.9, NaN])
    expect(
      command.safeParse({
        action: "stock",
        reason: "edit",
        rows: [
          {
            sku: "ONE",
            quantity,
            threshold: 1,
            version: new Date().toISOString(),
          },
        ],
      }).success,
    ).toBe(false);
  expect(
    command.safeParse({
      action: "stock",
      reason: "edit",
      rows: [{ sku: "ONE", quantity: 0, threshold: 1 }],
    }).success,
  ).toBe(false);
  expect(stockStatus(6, 1, 5)).toBe("Low stock");
  expect(stockStatus(6, 6, 5)).toBe("Sold out");
});
it("limits coupons by date, activation, minimum and total, preserving paise", () => {
  const rule = {
    code: "TEST",
    active: true,
    percent: true,
    value: 10,
    minimum: 100,
    expiresAt: null,
  };
  expect(discount(rule, 105.5).discountAmount).toBe(10.55);
  expect(
    discount({ ...rule, percent: false, value: 250 }, 150).discountAmount,
  ).toBe(150);
  expect(discount(rule, 75).valid).toBe(false);
  expect(discount({ ...rule, expiresAt: "2000-01-01" }, 150).valid).toBe(false);
  expect(discount({ ...rule, active: false }, 150).valid).toBe(false);
});
it.runIf(process.env.ROYAL_DEV_ROLLBACK === "1")(
  "creates drafts, edits variants, guards stale writes and preserves the ledger under rollback",
  async () => {
    const client = new PrismaClient(),
      rollback = Error("rollback"),
      sku = crypto.randomUUID();
    try {
      await expect(
        client.$transaction(
          async (tx) => {
            const run = (data: unknown) =>
              manageStore(tx, command.parse(data), "Store test");
            const category = await tx.productCategory.create({
              data: { name: sku, slug: sku },
            });
            const row = {
              name: "Sample",
              sku,
              price: 89.5,
              cost: 40,
              mrp: 100,
              quantity: 0,
              threshold: 2,
            };
            await run({
              action: "import",
              categoryId: category.id,
              rows: [row],
            });
            const v = await tx.productVariant.findUniqueOrThrow({
              where: { sku },
              include: { product: true, inventory: true, cost: true },
            });
            expect(v.product.isActive).toBe(false);
            expect(v.cost?.amount.toNumber()).toBe(40);
            const edit = {
              action: "stock",
              reason: "Delivery",
              rows: [
                {
                  sku,
                  version: v.inventory!.updatedAt.toISOString(),
                  quantity: 5,
                  threshold: 3,
                },
              ],
            };
            await run(edit);
            await expect(run(edit)).rejects.toThrow("changed");
            const productId = v.productId;
            const stock = await tx.inventory.findUniqueOrThrow({
              where: { variantId: v.id },
            });
            const option = {
              name: "Black",
              active: true,
              sku,
              price: 89.5,
              cost: 40,
              color: "Black",
              size: "M",
              gallery: [],
              quantity: 5,
              threshold: 2,
            };
            await run({
              action: "product",
              product: {
                id: productId,
                updatedAt: v.product.updatedAt.toISOString(),
                name: "Sample",
                categoryId: category.id,
                slug: sku,
                subtitle: "",
                description: "Test item",
                status: "Published",
                featured: true,
                bestseller: true,
                reason: "Add options",
                gallery: ["/images/products/tasbeeh.jpg"],
                mrp: 110,
                variants: [
                  {
                    ...option,
                    id: v.id,
                    version: stock.updatedAt.toISOString(),
                  },
                  {
                    ...option,
                    name: "Red",
                    color: "Red",
                    sku: sku + "-2",
                    price: 90,
                  },
                ],
              },
            });
            const line = {
              productId,
              variantId: v.id,
              quantity: 5,
              productName: "Test",
            };
            await deductStock(tx, [line]);
            await restoreStock(tx, [line]);
            const events = await tx.stockMovement.findMany({ where: { sku } });
            expect(events.map((x) => x.alert)).toContain("Restocked");
            expect(events.filter((x) => x.alert === "Sold out")).toHaveLength(
              2,
            );
            expect(
              await tx.inventory.count({ where: { productId, quantity: 5 } }),
            ).toBe(2);
            await expect(
              run({
                action: "delete",
                id: productId,
                updatedAt: v.product.updatedAt.toISOString(),
              }),
            ).rejects.toThrow("Archive");
            throw rollback;
          },
          { timeout: 60000 },
        ),
      ).rejects.toBe(rollback);
    } finally {
      await client.$disconnect();
    }
  },
  90000,
);
