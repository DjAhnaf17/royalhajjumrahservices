"use client";

import React from "react";
import type { ProductCardData } from "@/types";
import { useCart } from "@/components/layout/cart-provider";
import { ProductCard } from "@/components/products/product-card";

export function RecentlyViewedStrip({
  allProducts,
  excludeId,
}: {
  allProducts: ProductCardData[];
  excludeId?: string;
}) {
  const { recentlyViewedIds } = useCart();

  const items = recentlyViewedIds
    .filter((id) => id !== excludeId)
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is ProductCardData => Boolean(p))
    .slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="border-t border-border pt-14">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
          Continue Browsing
        </span>
        <h2 className="mt-1 font-serif text-2xl font-bold text-forest sm:text-3xl">
          Recently Viewed Essentials
        </h2>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
