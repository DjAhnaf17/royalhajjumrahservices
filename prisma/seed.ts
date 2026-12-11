import { PrismaClient, PilgrimageType, PackageTier } from "@prisma/client";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_FAQS,
  SAMPLE_PACKAGES,
  SAMPLE_PRODUCTS,
  SAMPLE_TESTIMONIALS,
} from "../src/lib/sample-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Royal Hajj & Umrah database...");

  // 1. Categories
  const categoryMap = new Map<string, string>();
  for (let i = 0; i < SAMPLE_CATEGORIES.length; i++) {
    const cat = SAMPLE_CATEGORIES[i];
    const upserted = await prisma.productCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: i },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        sortOrder: i,
        isActive: true,
      },
    });
    categoryMap.set(cat.slug, upserted.id);
  }

  // 2. Products, Variants, Images, Inventory
  for (const prod of SAMPLE_PRODUCTS) {
    const categoryId = categoryMap.get(prod.categorySlug);
    if (!categoryId) continue;

    const createdProduct = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        subtitle: prod.subtitle,
        price: prod.price,
        compareAtPrice: prod.compareAtPrice,
        isFeatured: prod.isFeatured,
      },
      create: {
        categoryId,
        name: prod.name,
        slug: prod.slug,
        subtitle: prod.subtitle,
        description: `${prod.subtitle}. Thoughtfully crafted for pilgrims seeking durability, breathability, and ease during Hajj and Umrah.`,
        highlights: [
          "Tested for comfort during long walking distances",
          "Fragrance-free and Ihram-compliant materials where applicable",
          "Neatly packed for international cabin and check-in luggage",
        ],
        price: prod.price,
        compareAtPrice: prod.compareAtPrice,
        currency: prod.currency,
        isFeatured: prod.isFeatured,
        isActive: true,
      },
    });

    const sku = `RHU-${prod.slug.slice(0, 8).toUpperCase()}-01`;
    const variant = await prisma.productVariant.upsert({
      where: { sku },
      update: { name: prod.defaultVariantName || "Standard" },
      create: {
        productId: createdProduct.id,
        sku,
        name: prod.defaultVariantName || "Standard",
        isDefault: true,
        isActive: true,
      },
    });

    const existingImages = await prisma.productImage.count({
      where: { productId: createdProduct.id },
    });
    if (existingImages === 0) {
      await prisma.productImage.create({
        data: {
          productId: createdProduct.id,
          url: prod.primaryImage,
          altText: prod.primaryImageAlt,
          isPrimary: true,
          sortOrder: 0,
        },
      });
    }

    await prisma.inventory.upsert({
      where: { variantId: variant.id },
      update: { quantity: prod.stockQuantity },
      create: {
        productId: createdProduct.id,
        variantId: variant.id,
        quantity: prod.stockQuantity,
        lowStockThreshold: 10,
      },
    });
  }

  // 3. Travel Packages & Features
  for (const pkg of SAMPLE_PACKAGES) {
    const upsertedPkg = await prisma.travelPackage.upsert({
      where: { slug: pkg.slug },
      update: {
        name: pkg.name,
        pricePerPerson: pkg.pricePerPerson,
        seatsAvailable: pkg.seatsAvailable,
      },
      create: {
        name: pkg.name,
        slug: pkg.slug,
        pilgrimageType: pkg.pilgrimageType as PilgrimageType,
        tier: pkg.tier as PackageTier,
        durationDays: pkg.durationDays,
        durationNights: pkg.durationNights,
        departureCities: pkg.departureCities,
        departureDate: pkg.departureDate ? new Date(pkg.departureDate) : null,
        makkahHotel: pkg.makkahHotel,
        makkahDistance: pkg.makkahDistance,
        madinahHotel: pkg.madinahHotel,
        madinahDistance: pkg.madinahDistance,
        accommodationBasis: pkg.accommodationBasis,
        pricePerPerson: pkg.pricePerPerson,
        currency: pkg.currency,
        seatsTotal: pkg.seatsTotal,
        seatsAvailable: pkg.seatsAvailable,
        imageUrl: pkg.imageUrl,
        shortDescription: pkg.shortDescription,
        fullDescription: pkg.fullDescription,
        isFeatured: true,
        isActive: true,
      },
    });

    const existingFeatures = await prisma.packageFeature.count({
      where: { packageId: upsertedPkg.id },
    });
    if (existingFeatures === 0) {
      await prisma.packageFeature.createMany({
        data: pkg.features.map((f, index) => ({
          packageId: upsertedPkg.id,
          title: f.title,
          isIncluded: f.isIncluded,
          sortOrder: index,
        })),
      });
    }
  }

  // 4. Testimonials (Sample labeled)
  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: SAMPLE_TESTIMONIALS.map((t, index) => ({
        customerName: t.customerName,
        location: t.location,
        packageLabel: t.packageLabel,
        review: t.review,
        rating: t.rating,
        isSample: t.isSample,
        isPublished: true,
        sortOrder: index,
      })),
    });
  }

  // 5. FAQs
  const existingFaqs = await prisma.faq.count();
  if (existingFaqs === 0) {
    await prisma.faq.createMany({
      data: SAMPLE_FAQS.map((f, index) => ({
        category: f.category,
        question: f.question,
        answer: f.answer,
        sortOrder: index,
        isPublished: true,
      })),
    });
  }

  // 6. Site Contents (Hero videos & banners)
  await prisma.siteContent.upsert({
    where: { key: "hero_media" },
    update: {},
    create: {
      key: "hero_media",
      section: "hero",
      title: "Your Sacred Journey Begins Here.",
      subtitle:
        "Experience the beauty of Makkah and Madinah. Discover trusted Hajj and Umrah services and everything you need for your blessed journey.",
      metadata: {
        arabicPhrase: "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ",
        makkahVideoUrl: "/videos/mekkah.mp4",
        makkahPosterUrl: "/images/hero/makkah-poster.jpg",
        madinahVideoUrl: "/videos/medinah.mp4",
        madinahPosterUrl: "/images/hero/madinah-poster.jpg",
      },
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
