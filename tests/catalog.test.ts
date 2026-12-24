import { describe, expect, it, vi } from "vitest";

// unstable_cache needs the Next.js runtime; in unit tests call straight through.
vi.mock("next/cache", () => ({
  unstable_cache: <T>(fn: T) => fn,
  revalidateTag: () => {},
}));
import { getProductCategories, getProducts, getTravelPackages } from "@/services/catalog.service";
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from "@/lib/sample-data";

describe("Catalog & Travel Service Layer", () => {
  it("exposes all 10 required store categories", async () => {
    const categories = await getProductCategories();
    expect(categories.length).toBeGreaterThanOrEqual(10);
    expect(categories.map((c) => c.slug)).toEqual(
      expect.arrayContaining(SAMPLE_CATEGORIES.map((c) => c.slug))
    );
  });

  it("filters and sorts products accurately", async () => {
    const sorted = await getProducts({ sort: "price-asc" });
    expect(sorted.length).toBe(SAMPLE_PRODUCTS.length);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].price).toBeGreaterThanOrEqual(sorted[i - 1].price);
    }
  });

  it("answers searches from the product list", async () => {
    const results = await getProducts({ search: "  IHRAM " });
    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThan(SAMPLE_PRODUCTS.length);
    for (const p of results) {
      expect(`${p.name} ${p.subtitle ?? ""} ${p.categoryName}`.toLowerCase()).toContain("ihram");
    }
    expect(await getProducts({ search: "zzz-no-match" })).toEqual([]);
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
