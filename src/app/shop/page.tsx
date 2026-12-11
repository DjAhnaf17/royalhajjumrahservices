import React from "react";
import type { Metadata } from "next";
import { getProductCategories, getProducts } from "@/services/catalog.service";
import { ShopCatalogClient } from "@/components/shop/shop-catalog-client";

export const metadata: Metadata = {
  title: "Pilgrimage Essentials Store",
  description:
    "Shop breathable 100% cotton Ihram sets, anti-theft Ihram belts, cushioned prayer mats, Hajj & Umrah travel kits, tasbeeh, and dua books.",
};

export const revalidate = 60;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts(),
    getProductCategories(),
  ]);

  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-3xl space-y-3 pb-10">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Royal Hajj &amp; Umrah Store
          </span>
          <h1 className="font-serif text-4xl font-bold text-forest sm:text-5xl">
            Pilgrimage &amp; Islamic Essentials
          </h1>
          <p className="text-base text-muted-foreground">
            Curated, durable, and Ihram-conscious travel gear built to support
            your focus and comfort in Makkah and Madinah.
          </p>
        </header>

        <ShopCatalogClient
          initialProducts={products}
          categories={categories}
          initialCategory={params.category || "all"}
          initialQuery={params.q || ""}
        />
      </div>
    </div>
  );
}
