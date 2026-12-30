import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// unstable_cache needs the Next.js runtime; in unit tests call straight through.
vi.mock("next/cache", () => ({
  unstable_cache: <T>(fn: T) => fn,
  revalidateTag: () => {},
}));
import {
  getProductCategories,
  getProducts,
  getTravelPackages,
} from "@/services/catalog.service";
import { SAMPLE_CATEGORIES } from "@/lib/sample-data";
import sitemap from "@/app/sitemap";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/prisma", () => ({
  prisma: { product: { findMany: vi.fn() } },
}));

const findMany = vi.mocked(prisma.product.findMany);
const products = [
  {
    id: "a",
    slug: "cotton-set",
    name: "Cotton set",
    description: "Ihram",
    price: 250,
  },
  {
    id: "b",
    slug: "book",
    name: "Book",
    description: "Pocket guide",
    price: 99,
  },
].map((item) => ({
  ...item,
  category: { name: "Essentials", slug: "essentials" },
  images: [],
  variants: [],
  inventory: [],
  reviews: [],
}));

beforeEach(() => vi.stubEnv("DATABASE_URL", ""));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});
function connectCatalog() {
  vi.stubEnv("DATABASE_URL", "postgresql://test.invalid/shop");
  findMany.mockResolvedValue(
    products as unknown as Awaited<ReturnType<typeof findMany>>,
  );
}

describe("Catalog & Travel Service Layer", () => {
  it("exposes all 10 required store categories", async () => {
    const categories = await getProductCategories();
    expect(categories.length).toBeGreaterThanOrEqual(10);
    expect(categories.map((c) => c.slug)).toEqual(
      expect.arrayContaining(SAMPLE_CATEGORIES.map((c) => c.slug)),
    );
  });

  it("does not supply demo products or product URLs without a database", async () => {
    expect(await getProducts()).toEqual([]);
    expect(await getProducts({ search: "ihram" })).toEqual([]);
    expect(
      (await sitemap()).filter((r) => r.url.includes("/products/")),
    ).toEqual([]);
    expect(findMany).not.toHaveBeenCalled();
  });

  it("sorts catalog prices and searches descriptions", async () => {
    connectCatalog();
    const sorted = await getProducts({ sort: "price-asc" });
    expect(sorted.map((p) => p.price)).toEqual([99, 250]);
    expect(
      (await getProducts({ search: "  IHRAM " })).map((p) => p.id),
    ).toEqual(["a"]);
    expect(await getProducts({ search: "zzz-no-match" })).toEqual([]);
  });

  it("builds the sitemap from the visible catalog and drops removed items", async () => {
    connectCatalog();
    const links = async () =>
      (await sitemap()).filter((r) => r.url.includes("/products/"));
    expect((await links()).map((r) => new URL(r.url).pathname)).toEqual([
      "/products/cotton-set",
      "/products/book",
    ]);
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          isActive: true,
          archivedAt: null,
          category: { isActive: true },
        },
      }),
    );
    findMany.mockResolvedValue([]);
    expect(await links()).toEqual([]);
  });

  it("returns Hajj and Umrah travel packages with hotel metadata", async () => {
    const packages = await getTravelPackages();
    expect(packages.length).toBeGreaterThanOrEqual(3);
    for (const pkg of packages) {
      expect(pkg.makkahHotel.length).toBeGreaterThan(2);
      expect(pkg.madinahHotel.length).toBeGreaterThan(2);
      expect(pkg.features.length).toBeGreaterThan(0);
    }
  });
});
