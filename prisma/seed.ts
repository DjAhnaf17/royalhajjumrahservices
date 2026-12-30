import { PrismaClient, PilgrimageType, PackageTier } from "@prisma/client";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_FAQS,
  SAMPLE_PACKAGES,
  SAMPLE_TESTIMONIALS,
} from "../src/lib/sample-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Royal Hajj & Umrah database...");

  // 1. Categories
  for (let i = 0; i < SAMPLE_CATEGORIES.length; i++) {
    const cat = SAMPLE_CATEGORIES[i];
    await prisma.productCategory.upsert({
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
  }

  // Products and quantities come from the admin catalog and stock imports.

  // 2. Travel Packages & Features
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

  // 3. Testimonials (Sample labeled)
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

  // 4. FAQs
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

  // 5. Site Contents (Hero videos & banners)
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
