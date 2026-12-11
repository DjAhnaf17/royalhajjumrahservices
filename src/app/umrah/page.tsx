import React from "react";
import type { Metadata } from "next";
import { getProductCategories, getProducts } from "@/services/catalog.service";
import { ShopCatalogClient } from "@/components/shop/shop-catalog-client";

export const metadata: Metadata = {
  title: "Umrah Essentials Collection",
  description:
    "Shop breathable cotton Ihrams, cushioned Madinah prayer mats, shoe sling bags, and pocket Manasik Dua guides.",
};

export default async function UmrahEssentialsPage() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getProductCategories(),
  ]);

  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-3xl space-y-3 pb-10">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Pilgrimage Store Collection
          </span>
          <h1 className="font-serif text-4xl font-bold text-forest sm:text-5xl">
            Umrah Essentials &amp; Ihram Sets
          </h1>
          <p className="text-base text-muted-foreground">
            Pure combed cotton Ihram garments, orthopedic Sajjadahs, and
            compact essentials ready for cabin baggage.
          </p>
        </header>

        <ShopCatalogClient
          initialProducts={products}
          categories={categories}
          initialCategory="ihram-clothing"
        />
      </div>
    </div>
  );
}
