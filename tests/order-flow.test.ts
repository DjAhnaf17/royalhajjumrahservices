import { it, expect, vi } from "vitest";
import { PrismaClient, type Prisma } from "@prisma/client";
import { paymentActions, transitions } from "@/lib/order-policy";
import { searchOrders } from "@/lib/order-search";
import { PATCH } from "@/app/api/admin/orders/route";
import { POST } from "@/app/api/orders/create/route";
import { POST as adminStore } from "@/app/api/admin/store/route";
import { POST as customerStore } from "@/app/api/store/route";
import { getOverview } from "@/lib/admin-overview";
const ctx = vi.hoisted(() => ({
  role: "",
  db: null as Prisma.TransactionClient | null,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: new Proxy(
    {},
    {
      get(_, key) {
        if (!ctx.db) throw Error("No test transaction");
        if (key === "$transaction")
          return (fn: (t: Prisma.TransactionClient) => Promise<unknown>) =>
            fn(ctx.db!);
        return Reflect.get(ctx.db, key);
      },
    },
  ),
}));
vi.mock("@/lib/auth", () => ({
  getCurrentUser: async () => null,
  requireAdminUser: async () =>
    ctx.role ? { email: "test@example.invalid", role: ctx.role } : null,
}));
vi.mock("@/lib/revalidate-catalog", () => ({ revalidateCatalog: () => {} }));
const patch = (data: object) =>
  PATCH(
    new Request("http://localhost", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  );
const payment = {
  action: "payment",
  paymentStatus: "CAPTURED",
  confirmed: true,
};
it("blocks unauthenticated updates", async () => {
  ctx.role = "";
  expect((await patch({})).status).toBe(401);
});
it("blocks staff collections and cancellations", async () => {
  ctx.role = "STAFF";
  for (const data of [payment, { action: "status", status: "CANCELLED" }])
    expect((await patch({ ...data, orderId: "one", revision: 0 })).status).toBe(
      403,
    );
});
it("prevents payment replay and invalid fulfilment transitions", () => {
  expect(paymentActions("DELIVERED", "PENDING")).toContain("CAPTURED");
  expect(paymentActions("DELIVERED", "CAPTURED")).toEqual([]);
  expect(paymentActions("CANCELLED", "PENDING")).toEqual([]);
  expect(transitions.CANCELLED).toEqual([]);
  expect(transitions.CONFIRMED).not.toContain("DELIVERED");
});
it("filters order dates using Indian midnight", () => {
  expect(
    searchOrders(new URLSearchParams("from=2026-12-25")).where.createdAt,
  ).toMatchObject({ gte: new Date("2026-12-24T18:30:00Z") });
});
it.runIf(process.env.ROYAL_DEV_ROLLBACK === "1")(
  "saves one order, records full payment and restores stock once",
  async () => {
    const db = new PrismaClient();
    const rollback = new Error("intentional rollback");
    const key = crypto.randomUUID();
    try {
      await db.$transaction(
        async (tx) => {
          ctx.db = tx;
          ctx.role = "ADMIN";
          const category = await tx.productCategory.create({
            data: { name: key, slug: key },
          });
          const product = await tx.product.create({
            data: {
              name: key,
              slug: key,
              categoryId: category.id,
              price: 900,
              description: key,
              inventory: { create: { quantity: 3 } },
            },
          });
          const place = () =>
            POST(
              new Request("http://localhost", {
                method: "POST",
                headers: { "idempotency-key": key },
                body: JSON.stringify({
                  customerName: "Test Order",
                  customerEmail: "checkout@example.invalid",
                  customerPhone: "0000000000",
                  shippingAddress: {
                    addressLine1: "Test",
                    city: "Test",
                    state: "Test",
                    postalCode: "000000",
                  },
                  items: [{ productId: product.id, slug: key, quantity: 2 }],
                  paymentMethod: "COD",
                }),
              }),
            );
          const first = await place();
          expect(first.status).toBe(200);
          const { orderNumber } = await first.json();
          expect((await (await place()).json()).orderNumber).toBe(orderNumber);
          const { id: orderId } = await tx.order.findUniqueOrThrow({
            where: { orderNumber },
          });
          const stock = async () =>
            (
              await tx.inventory.findFirstOrThrow({
                where: { productId: product.id },
              })
            ).quantity;
          expect(await stock()).toBe(1);
          const change = (revision: number, data: object) =>
            patch({ orderId, revision, ...data }).then((r) => r.status);
          expect(await change(0, payment)).toBe(200);
          expect(await change(1, payment)).toBe(409);
          const cancel = { action: "status", status: "CANCELLED" };
          expect(await change(1, cancel)).toBe(200);
          expect(await change(1, cancel)).toBe(409);
          expect(await stock()).toBe(3);
          expect(
            await change(2, { ...payment, paymentStatus: "REFUNDED" }),
          ).toBe(200);
          expect(await tx.orderEvent.count({ where: { orderId } })).toBe(4);
          throw rollback;
        },
        { timeout: 60000, maxWait: 15000 },
      );
    } catch (e) {
      if (e !== rollback) throw e;
    } finally {
      ctx.db = null;
      await db.$disconnect();
    }
  },
  90000,
);

it("protects the admin store and requires an account for customer alerts", async () => {
  ctx.role = "STAFF";
  expect((await adminStore(new Request("http://localhost"))).status).toBe(403);
  expect((await customerStore(new Request("http://localhost"))).status).toBe(
    401,
  );
});
it.runIf(process.env.ROYAL_DEV_ROLLBACK === "1")(
  "checks a discounted color purchase and private cost snapshot",
  async () => {
    const db = new PrismaClient();
    const rollback = new Error("intentional rollback"),
      key = crypto.randomUUID();
    try {
      await expect(
        db.$transaction(
          async (tx) => {
            ctx.db = tx;
            const category = await tx.productCategory.create({
              data: { name: key, slug: key },
            });
            const p = await tx.product.create({
              data: {
                categoryId: category.id,
                slug: key,
                name: key,
                description: key,
                price: 100,
              },
            });
            const v = await tx.productVariant.create({
              data: {
                productId: p.id,
                sku: key,
                name: "Medium",
                color: "Cyan",
                priceDelta: 20,
                cost: { create: { amount: 55 } },
                inventory: {
                  create: { productId: p.id, quantity: 3, reservedQuantity: 1 },
                },
              },
            });
            const code = "SAVE" + key.slice(0, 8).toUpperCase();
            await tx.storeCoupon.create({
              data: { code, percent: true, value: 10, minimum: 200 },
            });
            const place = (qty: number, promoCode = code) =>
              POST(
                new Request("http://localhost", {
                  method: "POST",
                  headers: { "idempotency-key": key },
                  body: JSON.stringify({
                    customerName: "Store Test",
                    customerEmail: "test@example.invalid",
                    customerPhone: "0000000000",
                    paymentMethod: "COD",
                    shippingAddress: {
                      addressLine1: "Test",
                      city: "Test",
                      state: "Test",
                      postalCode: "000000",
                    },
                    promoCode,
                    items: [
                      {
                        productId: p.id,
                        variantId: v.id,
                        slug: key,
                        quantity: qty,
                      },
                    ],
                  }),
                }),
              );
            expect((await place(3)).status).toBe(409);
            expect((await place(1)).status).toBe(409);
            expect((await place(2, "EXPIRED-" + key.slice(0, 8))).status).toBe(
              409,
            );
            const r = await place(2);
            expect(r.status).toBe(200);
            const { orderNumber } = await r.json();
            const order = await tx.order.findUniqueOrThrow({
              where: { orderNumber },
              include: { saleCost: true, items: true },
            });
            expect(order.items[0].variantName).toBe("Medium · Cyan");
            expect(order.promoCode).toBe(code);
            expect(Number(order.saleCost?.amount)).toBe(110);
            expect(Number(order.discountAmount)).toBe(24);
            const overview = await getOverview(tx as PrismaClient);
            expect(
              overview.products.find((x) => x.id === p.id)?.lowOption?.stock,
            ).toBe(0);
            throw rollback;
          },
          { timeout: 60000 },
        ),
      ).rejects.toBe(rollback);
    } finally {
      ctx.db = null;
      await db.$disconnect();
    }
  },
  90000,
);
