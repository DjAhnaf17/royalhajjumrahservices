import { variantLabel } from "@/lib/utils";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_FAQS,
  SAMPLE_PACKAGES,
  SAMPLE_PRODUCTS,
  SAMPLE_TESTIMONIALS,
} from "@/lib/sample-data";
import type { ProductCardData, TravelPackageData } from "@/types";

function hasDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url && !url.includes("[PROJECT_REF]") && !url.includes("[PASSWORD]"),
  );
}

async function loadProductCategories() {
  if (!hasDatabaseConfigured()) {
    if (process.env.NODE_ENV === "production") return [];
    return SAMPLE_CATEGORIES;
  }

  try {
    const categories = await prisma.productCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
      },
    });
    return categories;
  } catch {
    return [];
  }
}

async function loadProducts(options?: {
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
  sort?: "featured" | "price-asc" | "price-desc" | "newest";
}): Promise<ProductCardData[]> {
  if (!hasDatabaseConfigured()) {
    if (process.env.NODE_ENV === "production") return [];
    let list = [...SAMPLE_PRODUCTS];
    if (options?.featuredOnly) list = list.filter((p) => p.isFeatured);
    if (options?.categorySlug && options.categorySlug !== "all") {
      list = list.filter((p) => p.categorySlug === options.categorySlug);
    }
    if (options?.search) {
      const q = options.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.subtitle?.toLowerCase().includes(q) ?? false) ||
          p.categoryName.toLowerCase().includes(q),
      );
    }
    if (options?.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (options?.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    return list;
  }

  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        archivedAt: null,
        category: { isActive: true },
        ...(options?.featuredOnly ? { isFeatured: true } : {}),
        ...(options?.categorySlug && options.categorySlug !== "all"
          ? { category: { slug: options.categorySlug, isActive: true } }
          : {}),
        ...(options?.search
          ? {
              OR: [
                { name: { contains: options.search, mode: "insensitive" } },
                { subtitle: { contains: options.search, mode: "insensitive" } },
                {
                  description: {
                    contains: options.search,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { where: { isActive: true }, orderBy: { isDefault: "desc" } },
        inventory: true,
        reviews: { where: { isApproved: true }, select: { rating: true } },
      },
      orderBy:
        options?.sort === "price-asc"
          ? { price: "asc" }
          : options?.sort === "price-desc"
            ? { price: "desc" }
            : options?.sort === "newest"
              ? { createdAt: "desc" }
              : [{ isFeatured: "desc" }, { createdAt: "desc" }],
    });

    const cards = products.map((p) => {
      const primaryImg = p.images.find((i) => i.isPrimary) ?? p.images[0];
      const gallery = p.images.map((x) => x.url);
      const stock = (id: string | null) =>
        p.inventory
          .filter((x) => x.variantId === id)
          .reduce(
            (s, i) => s + Math.max(0, i.quantity - i.reservedQuantity),
            0,
          );
      const variants = p.variants.map((v) => ({
        id: v.id,
        name: v.name,
        color: v.color,
        size: v.size,
        price: p.price.plus(v.priceDelta).toNumber(),
        stock: stock(v.id),
        gallery: v.gallery.length ? v.gallery : gallery,
      }));
      const defaultVar = variants.find((v) => v.stock > 0) ?? variants[0];
      const totalStock = defaultVar?.stock ?? stock(null);
      const reviewCount = p.reviews.length;
      const averageRating =
        reviewCount > 0
          ? Number(
              (
                p.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
              ).toFixed(1),
            )
          : null;

      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        subtitle: p.subtitle,
        categoryName: p.category.name,
        categorySlug: p.category.slug,
        price: defaultVar?.price ?? Number(p.price),
        options: variants,
        gallery,
        description: p.description,
        highlights: p.highlights,
        isBestseller: p.isBestseller,
        compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
        currency: p.currency,
        primaryImage:
          defaultVar?.gallery[0] ||
          primaryImg?.url ||
          "/images/products/ihram-cotton.jpg",
        primaryImageAlt: primaryImg?.altText || p.name,
        stockQuantity: totalStock,
        averageRating,
        reviewCount,
        isFeatured: p.isFeatured,
        defaultVariantId: defaultVar?.id ?? null,
        defaultVariantName: defaultVar ? variantLabel(defaultVar) : null,
      };
    });
    if (options?.sort === "price-asc") cards.sort((a, b) => a.price - b.price);
    if (options?.sort === "price-desc") cards.sort((a, b) => b.price - a.price);
    return cards;
  } catch {
    return [];
  }
}

async function loadTravelPackages(options?: {
  type?: "HAJJ" | "UMRAH" | "CUSTOM_PILGRIMAGE" | "VISA_ONLY";
  featuredOnly?: boolean;
}): Promise<TravelPackageData[]> {
  if (!hasDatabaseConfigured()) {
    if (process.env.NODE_ENV === "production") return [];
    let list = [...SAMPLE_PACKAGES];
    if (options?.type)
      list = list.filter((p) => p.pilgrimageType === options.type);
    return list;
  }

  try {
    const packages = await prisma.travelPackage.findMany({
      where: {
        isActive: true,
        ...(options?.type ? { pilgrimageType: options.type } : {}),
        ...(options?.featuredOnly ? { isFeatured: true } : {}),
      },
      include: {
        features: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: [{ isFeatured: "desc" }, { pricePerPerson: "asc" }],
    });

    return packages.map((pkg) => ({
      id: pkg.id,
      slug: pkg.slug,
      name: pkg.name,
      pilgrimageType: pkg.pilgrimageType,
      tier: pkg.tier,
      durationDays: pkg.durationDays,
      durationNights: pkg.durationNights,
      departureCities: pkg.departureCities,
      departureDate: pkg.departureDate ? pkg.departureDate.toISOString() : null,
      makkahHotel: pkg.makkahHotel,
      makkahDistance: pkg.makkahDistance,
      madinahHotel: pkg.madinahHotel,
      madinahDistance: pkg.madinahDistance,
      accommodationBasis: pkg.accommodationBasis,
      pricePerPerson: Number(pkg.pricePerPerson),
      currency: pkg.currency,
      seatsAvailable: pkg.seatsAvailable,
      seatsTotal: pkg.seatsTotal,
      imageUrl: pkg.imageUrl,
      shortDescription: pkg.shortDescription,
      fullDescription: pkg.fullDescription,
      features: pkg.features.map((f) => ({
        id: f.id,
        title: f.title,
        detail: f.detail,
        isIncluded: f.isIncluded,
      })),
    }));
  } catch {
    return [];
  }
}

async function loadPublishedTestimonials() {
  if (!hasDatabaseConfigured()) {
    if (process.env.NODE_ENV === "production") return [];
    return SAMPLE_TESTIMONIALS;
  }

  try {
    const items = await prisma.testimonial.findMany({
      where: {
        isPublished: true,
        ...(process.env.NODE_ENV === "production" ? { isSample: false } : {}),
      },
      orderBy: { sortOrder: "asc" },
    });
    return items;
  } catch {
    return [];
  }
}

async function loadPublishedFaqs() {
  if (!hasDatabaseConfigured()) {
    if (process.env.NODE_ENV === "production") return [];
    return SAMPLE_FAQS;
  }

  try {
    const items = await prisma.faq.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
    });
    return items;
  } catch {
    return [];
  }
}

// -----------------------------------------------------------------------------
// Cached public catalog reads
// -----------------------------------------------------------------------------
// Catalog data is the same for every visitor, so each query result is kept for
// CATALOG_REVALIDATE_SECONDS instead of hitting the database on every request.
// Admin writes call revalidateCatalog() to clear it immediately.

export const CATALOG_CACHE_TAG = "catalog";
const CATALOG_REVALIDATE_SECONDS = 60;
const cacheOptions = {
  tags: [CATALOG_CACHE_TAG],
  revalidate: CATALOG_REVALIDATE_SECONDS,
};

export const getProductCategories = unstable_cache(
  loadProductCategories,
  ["catalog:categories"],
  cacheOptions,
);

type ProductQueryOptions = NonNullable<Parameters<typeof loadProducts>[0]>;

const getCachedProducts = unstable_cache(
  loadProducts,
  ["catalog:products"],
  cacheOptions,
);

/** Lower-cased searchable text per active product (name, subtitle, description, category). */
async function loadProductSearchIndex(): Promise<
  { id: string; text: string }[]
> {
  if (!hasDatabaseConfigured()) {
    if (process.env.NODE_ENV === "production") return [];
    return SAMPLE_PRODUCTS.map((p) => ({
      id: p.id,
      text: [p.name, p.subtitle, p.categoryName]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    }));
  }
  const rows = await prisma.product.findMany({
    where: { isActive: true },
    select: { id: true, name: true, subtitle: true, description: true },
  });
  return rows.map((p) => ({
    id: p.id,
    text: [p.name, p.subtitle, p.description]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  }));
}

const getProductSearchIndex = unstable_cache(
  loadProductSearchIndex,
  ["catalog:product-search-index"],
  cacheOptions,
);

/**
 * Searches are answered from the cached product list and search index rather
 * than a new database query per search term.
 */
export async function getProducts(
  options?: ProductQueryOptions,
): Promise<ProductCardData[]> {
  const search = options?.search?.trim().toLowerCase();
  if (!search) {
    return getCachedProducts(
      options?.search !== undefined
        ? { ...options, search: undefined }
        : options,
    );
  }

  const { search: _ignored, ...rest } = options ?? {};
  void _ignored;
  try {
    const [list, index] = await Promise.all([
      getCachedProducts(rest),
      getProductSearchIndex(),
    ]);
    const matches = new Set(
      index
        .filter((entry) => entry.text.includes(search))
        .map((entry) => entry.id),
    );
    return list.filter(
      (p) =>
        matches.has(p.id) ||
        p.options?.some((v) =>
          [v.color, v.name, v.size].join(" ").toLowerCase().includes(search),
        ) ||
        p.categoryName.toLowerCase().includes(search),
    );
  } catch {
    return getCachedProducts(options);
  }
}

export const getTravelPackages = unstable_cache(
  loadTravelPackages,
  ["catalog:packages"],
  cacheOptions,
);

export const getPublishedTestimonials = unstable_cache(
  loadPublishedTestimonials,
  ["catalog:testimonials"],
  cacheOptions,
);

export const getPublishedFaqs = unstable_cache(
  loadPublishedFaqs,
  ["catalog:faqs"],
  cacheOptions,
);
