import { website } from "@/lib/website";
import React from "react";
import {
  getProductCategories,
  getProducts,
  getPublishedFaqs,
} from "@/services/catalog.service";
import { CinematicHero } from "@/components/home/cinematic-hero";
import { PrayerTimesWidget } from "@/components/home/prayer-times-widget";
import { WelcomeSection } from "@/components/home/welcome-section";
import { ServicesSection } from "@/components/home/services-section";
import { DestinationsSection } from "@/components/home/destinations-section";
import { PilgrimageJourneySection } from "@/components/home/pilgrimage-journey-section";
import { FeaturedProductsSection } from "@/components/home/featured-products-section";
import { PackingChecklistSection } from "@/components/home/packing-checklist-section";
import { CustomKitBuilder } from "@/components/home/custom-kit-builder";
import { DhikrCompanionSection } from "@/components/home/dhikr-companion-section";
import { WhyChooseUsSection } from "@/components/home/why-choose-us-section";
import { FaqSection } from "@/components/home/faq-section";
import { NewsletterSection } from "@/components/home/newsletter-section";

export const revalidate = 60;

export default async function HomePage() {
  const [products, categories, faqs,config] = await Promise.all([
    getProducts(),
    getProductCategories(),
    getPublishedFaqs(),website(),
  ]);

  return (
    <>
      <CinematicHero headline={config.headline}/>
      <PrayerTimesWidget />
      <WelcomeSection />
      <ServicesSection />
      {products.length > 0 && (
        <>
          <FeaturedProductsSection products={products} categories={categories} />
          <CustomKitBuilder products={products} />
          <PackingChecklistSection products={products} />
        </>
      )}
      <DestinationsSection />
      <PilgrimageJourneySection />
      <DhikrCompanionSection />
      <WhyChooseUsSection />
      {/* TestimonialsSection intentionally hidden until verified customer reviews are published */}
      <FaqSection faqs={faqs} />
      <NewsletterSection />
    </>
  );
}
