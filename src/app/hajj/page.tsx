import React from "react";
import type { Metadata } from "next";
import { getProductCategories, getProducts } from "@/services/catalog.service";
import { ShopCatalogClient } from "@/components/shop/shop-catalog-client";

export const metadata: Metadata = {
  title: "Hajj Essentials Collection",
  description:
    "Shop complete Hajj departure kits, 650 GSM combed cotton Ihram sets, anti-theft waist belts, and Mina/Arafat travel gear.",
};

export default async function HajjEssentialsPage() {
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
            Hajj Departure Essentials
          </h1>
          <p className="text-base text-muted-foreground">
            Durable, lightweight textiles, hidden-zipper travel belts, and
            hydration accessories crafted for Mina, Arafat, and Makkah.
          </p>
        </header>

        <ShopCatalogClient
          initialProducts={products}
          categories={categories}
          initialCategory="travel-kits"
        />
      </div>
    </div>
  );
}
