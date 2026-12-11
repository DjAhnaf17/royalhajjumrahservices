"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { ProductCardData } from "@/types";
import { ProductCard } from "@/components/products/product-card";
import { QuickViewDialog } from "@/components/products/quick-view-dialog";
import {
  RevealOnScroll,
  StaggerGrid,
  StaggerItem,
} from "@/components/animations/motion-primitives";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CategoryItem {
  name: string;
  slug: string;
}

interface FeaturedProductsSectionProps {
  products: ProductCardData[];
  categories: CategoryItem[];
}

export function FeaturedProductsSection({
  products,
  categories,
}: FeaturedProductsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );
  const [quickViewProduct, setQuickViewProduct] =
    useState<ProductCardData | null>(null);

  const visibleProducts = useMemo(() => {
    let list = [...products];
    if (selectedCategory !== "all") {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    return list.slice(0, 8);
  }, [products, selectedCategory, sortBy]);

  const filterChips = useMemo(
    () => [{ name: "All", slug: "all" }, ...categories.slice(0, 6)],
    [categories]
  );

  return (
    <section id="store" className="bg-ivory py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Pilgrimage Store
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-forest sm:text-4xl">
              Hajj &amp; Umrah Essentials
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-muted-foreground">
              Breathable cotton Ihrams, anti-theft belts, cushioned prayer mats,
              and ready-to-pack departure kits.
            </p>
          </div>

          <Button asChild variant="outline" className="self-start md:self-auto">
            <Link href="/shop">
              Visit Full Store <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </RevealOnScroll>

        {/* Horizontal Swipeable Filter Chips on Mobile + Sort */}
        <div className="mt-8 flex flex-col gap-3 border-y border-border/80 py-3.5 md:flex-row md:items-center md:justify-between">
          <div
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap"
            role="group"
            aria-label="Filter products by category"
          >
            {filterChips.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={cn(
                    "relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "text-ivory"
                      : "border border-border bg-white text-charcoal hover:border-gold hover:text-forest"
                  )}
                >
                  {active && !prefersReducedMotion && (
                    <motion.span
                      layoutId="home-store-cat-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-emerald-deep"
                    />
                  )}
                  {active && prefersReducedMotion && (
                    <span className="absolute inset-0 rounded-full bg-emerald-deep" />
                  )}
                  <span className="relative z-10">{cat.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            <label
              htmlFor="home-product-sort"
              className="text-xs font-medium text-muted-foreground"
            >
              Sort:
            </label>
            <select
              id="home-product-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "featured" | "price-asc" | "price-desc"
                )
              }
              className="h-9 rounded-lg border border-border bg-white px-3 text-xs font-medium text-forest focus:outline-none focus:ring-2 focus:ring-gold"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* 2-Column Mobile / 4-Column Desktop Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-border bg-white p-10 text-center">
            <p className="font-serif text-xl text-forest">
              No products found in this category yet.
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => setSelectedCategory("all")}
            >
              Show All Products
            </Button>
          </div>
        ) : (
          <StaggerGrid
            key={`${selectedCategory}-${sortBy}`}
            className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4"
          >
            {visibleProducts.map((product) => (
              <StaggerItem key={product.id} className="h-full">
                <ProductCard
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}

        <QuickViewDialog
          product={quickViewProduct}
          open={Boolean(quickViewProduct)}
          onOpenChange={(open) => {
            if (!open) setQuickViewProduct(null);
          }}
        />
      </div>
    </section>
  );
}
