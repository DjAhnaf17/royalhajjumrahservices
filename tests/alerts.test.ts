import { it, expect, vi } from "vitest";
const mock = vi.hoisted(() => ({
  send: vi.fn(),
  remove: vi.fn(),
  requests: vi.fn(),
  deleteMany: vi.fn(),
  upsert: vi.fn(),
  review: vi.fn(),
  delivered: vi.fn(),
  find: vi.fn(),
}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: mock.send };
  },
}));
vi.mock("@/config/site", () => ({
  siteConfig: { url: "https://shop.example.invalid" },
}));
vi.mock("@/lib/auth", () => ({
  getCurrentUser: async () => ({
    id: "customer",
    email: "customer@example.invalid",
  }),
}));
vi.mock("@/lib/revalidate-catalog", () => ({ revalidateCatalog: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    inventory: {
      fields: { reservedQuantity: "reserved" },
      findFirst: mock.find,
    },
    restockRequest: {
      findMany: mock.requests,
      deleteMany: mock.remove,
      upsert: mock.upsert,
    },
    orderItem: { findFirst: mock.delivered },
    $transaction: (fn: (tx: unknown) => Promise<void>) =>
      fn({
        $queryRaw: vi.fn(),
        productReview: { findFirst: vi.fn(), create: mock.review },
      }),
  },
}));
import { sendRestocks } from "@/lib/restock";
import { POST } from "@/app/api/store/route";
const submit = (body: object) =>
  POST(
    new Request("https://shop.example.invalid/api/store", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
it("sends only to the signed-in address for unavailable stock", async () => {
  const body = {
    action: "subscribe",
    variantId: "cyan",
    email: "other@example.invalid",
  };
  mock.find
    .mockResolvedValueOnce({ quantity: 1, reservedQuantity: 0 })
    .mockResolvedValueOnce({ quantity: 1, reservedQuantity: 1 });
  expect((await submit(body)).status).toBe(409);
  expect((await submit(body)).status).toBe(200);
  expect(mock.upsert).toHaveBeenCalledWith(
    expect.objectContaining({
      create: { variantId: "cyan", email: "customer@example.invalid" },
    }),
  );
});
it("holds reviews for approval and checks delivery", async () => {
  const body = {
    action: "review",
    productId: "test",
    rating: 4,
    comment: "Very useful",
  };
  expect((await submit(body)).status).toBe(403);
  mock.delivered.mockResolvedValueOnce({ id: "purchased" });
  expect((await submit(body)).status).toBe(200);
  expect(mock.review).toHaveBeenCalledWith({
    data: expect.objectContaining({
      isVerified: true,
      isApproved: false,
      userId: "customer",
    }),
  });
});
it("keeps failures queued and removes only a provider-confirmed email", async () => {
  vi.stubEnv("RESEND_API_KEY", "test");
  vi.stubEnv("RESEND_FROM_EMAIL", "sender@example.invalid");
  const entry = {
    id: "1",
    email: "customer@example.invalid",
    variantId: "cyan",
    variant: { name: "Cyan", product: { name: "Gift", slug: "gift" } },
  };
  mock.requests.mockResolvedValue([entry]);
  mock.send
    .mockResolvedValueOnce({ error: { message: "retry" } })
    .mockResolvedValueOnce({ error: null });
  try {
    await sendRestocks();
    expect(mock.remove).not.toHaveBeenCalled();
    await sendRestocks();
    expect(mock.remove).toHaveBeenCalledWith({ where: { id: "1" } });
    expect(mock.send).toHaveBeenCalledWith(
      expect.objectContaining({
        text: expect.stringContaining("gift?option=cyan"),
      }),
      { idempotencyKey: "restock-1" },
    );
  } finally {
    vi.unstubAllEnvs();
  }
});
