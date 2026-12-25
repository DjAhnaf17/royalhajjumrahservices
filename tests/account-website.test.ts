import { expect, it, vi } from "vitest";
import { PrismaClient, type Prisma } from "@prisma/client";
import { saveAccount } from "@/app/account/actions";
import { publish } from "@/app/admin/website/actions";
import { website, defaults, websiteSchema } from "@/lib/website";
const ctx = vi.hoisted(() => ({
  id: "",
  role: "",
  tx: null as Prisma.TransactionClient | null,
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw Error(path);
  },
}));
vi.mock("next/cache", () => ({
  unstable_cache: (fn: unknown) => fn,
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));
vi.mock("@/lib/revalidate-catalog", () => ({ revalidateCatalog: vi.fn() }));
vi.mock("@/lib/auth", () => ({
  getCurrentUser: async () => (ctx.id ? { id: ctx.id } : null),
  requireAdminUser: async () => ({ role: ctx.role }),
}));
vi.mock("@/lib/prisma", () => ({
  prisma: new Proxy(
    {},
    {
      get(_, key) {
        if (!ctx.tx) throw Error("No test transaction");
        if (key === "$transaction")
          return (fn: (t: Prisma.TransactionClient) => Promise<unknown>) =>
            fn(ctx.tx!);
        return Reflect.get(ctx.tx, key);
      },
    },
  ),
}));
function form(data: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(data)) f.set(k, v);
  return f;
}
it("requires authentication for account edits", async () => {
  await expect(saveAccount(new FormData())).rejects.toThrow("/login");
});
it("blocks staff and customers from publishing", async () => {
  for (const role of ["CUSTOMER", "STAFF"]) {
    ctx.role = role;
    await expect(
      publish(form({ kind: "website", ...defaults })),
    ).rejects.toThrow("/account");
  }
});
it("validates the public settings and rejects links in contact identifiers", () => {
  expect(websiteSchema.safeParse(defaults).success).toBe(true);
  for (const key of ["instagramHandle", "whatsappNumber"])
    expect(
      websiteSchema.safeParse({ ...defaults, [key]: "https://example.com" })
        .success,
    ).toBe(false);
});
it.runIf(process.env.ROYAL_DEV_ROLLBACK === "1")(
  "checks ownership, defaults, profile updates and website publishing under rollback",
  async () => {
    const db = new PrismaClient(),
      rollback = Error("rollback");
    try {
      await db.$transaction(
        async (tx) => {
          ctx.tx = tx;
          const user = await tx.user.create({
            data: { email: crypto.randomUUID() + "@example.invalid" },
          });
          ctx.id = user.id;
          const common = { fullName: "Example Test", phone: "9876543210" };
          const address = {
            ...common,
            action: "address",
            addressLine1: "First street",
            addressLine2: "",
            city: "Chennai",
            state: "Tamil Nadu",
            postalCode: "600001",
          };
          const save = (values: Record<string, string>) =>
            expect(saveAccount(form(values))).rejects.toThrow(
              "/account?result=saved",
            );
          await save({ ...common, action: "profile", role: "ADMIN" });
          expect(
            (await tx.user.findUniqueOrThrow({ where: { id: user.id } })).role,
          ).toBe("CUSTOMER");
          await save(address);
          const first = await tx.address.findFirstOrThrow({
            where: { userId: ctx.id },
          });
          expect(first.isDefault).toBe(true);
          ctx.id = crypto.randomUUID();
          for (const action of ["address", "remove"])
            await expect(
              saveAccount(form({ ...address, action, id: first.id })),
            ).rejects.toThrow("/account?result=error");
          ctx.id = user.id;
          await save({
            ...address,
            addressLine1: "Second street",
            isDefault: "on",
          });
          const rows = await tx.address.findMany({
            where: { userId: ctx.id, isDefault: true },
          });
          expect(rows).toHaveLength(1);
          expect(rows[0].addressLine1).toBe("Second street");
          await save({ action: "remove", id: rows[0].id });
          expect(
            (await tx.address.findUniqueOrThrow({ where: { id: first.id } }))
              .isDefault,
          ).toBe(true);
          ctx.role = "ADMIN";
          await expect(
            publish(
              form({
                ...defaults,
                kind: "website",
                headline: "Temporary headline",
                announcements: "One\nTwo",
              }),
            ),
          ).rejects.toThrow("/admin/website?result=saved");
          const settings = await website();
          expect(settings.headline).toBe("Temporary headline");
          expect(settings.announcementMessages).toEqual(["One", "Two"]);
          throw rollback;
        },
        { timeout: 60000, maxWait: 15000 },
      );
    } catch (e) {
      if (e !== rollback) throw e;
    } finally {
      ctx.tx = null;
      ctx.id = "";
      await db.$disconnect();
    }
  },
  90000,
);
