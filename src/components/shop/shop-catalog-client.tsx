"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { ProductCardData } from "@/types";
import { ProductCard } from "@/components/products/product-card";
import { QuickViewDialog } from "@/components/products/quick-view-dialog";
import { RecentlyViewedStrip } from "@/components/shop/recently-viewed-strip";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CategoryItem {
  name: string;
  slug: string;
  description?: string | null;
}

interface ShopCatalogClientProps {
  initialProducts: ProductCardData[];
  categories: CategoryItem[];
  initialCategory?: string;
  initialQuery?: string;
}

export function ShopCatalogClient({
  initialProducts,
  categories,
  initialCategory = "all",
  initialQuery = "",
}: ShopCatalogClientProps) {
  const prefersReduced = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );
  const [quickViewProduct, setQuickViewProduct] =
    useState<ProductCardData | null>(null);

  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];
    if (selectedCategory && selectedCategory !== "all") {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) || p.options?.some(v=>[v.color,v.size,v.name].join(" ").toLowerCase().includes(q)) ||
          (p.subtitle?.toLowerCase().includes(q) ?? false) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    return list;
  }, [initialProducts, selectedCategory, searchQuery, sortBy]);

  const activeCategoryMeta = categories.find(
    (c) => c.slug === selectedCategory
  );

  return (
    <div className="space-y-8">
      {/* Top Search & Sort Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-4 shadow-2xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Ihram, prayer mats, tasbeeh, travel kits..."
            className="pl-10 pr-9"
            aria-label="Search store products"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-charcoal cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium text-muted-foreground">
            Showing <strong className="text-forest">{filteredProducts.length}</strong>{" "}
            {filteredProducts.length === 1 ? "item" : "items"}
          </span>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-gold-dark" />
            <label htmlFor="shop-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "featured" | "price-asc" | "price-desc"
                )
              }
              className="h-10 rounded-lg border border-border bg-ivory px-3 text-xs font-medium text-forest focus:outline-none focus:ring-2 focus:ring-gold"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Pills (Swipeable on mobile) */}
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap"
        role="group"
        aria-label="Product categories"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "relative shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer",
            selectedCategory === "all"
              ? "text-ivory"
              : "border border-border bg-white text-charcoal hover:border-gold"
          )}
        >
          {selectedCategory === "all" && !prefersReduced && (
            <motion.span
              layoutId="shop-cat-pill"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="absolute inset-0 rounded-full bg-emerald-deep shadow-xs"
            />
          )}
          {selectedCategory === "all" && prefersReduced && (
            <span className="absolute inset-0 rounded-full bg-emerald-deep shadow-xs" />
          )}
          <span className="relative z-10">All Categories</span>
        </button>
        {categories.map((cat) => {
          const active = selectedCategory === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={cn(
                "relative shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "text-ivory"
                  : "border border-border bg-white text-charcoal hover:border-gold"
              )}
            >
              {active && !prefersReduced && (
                <motion.span
                  layoutId="shop-cat-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-emerald-deep shadow-xs"
                />
              )}
              {active && prefersReduced && (
                <span className="absolute inset-0 rounded-full bg-emerald-deep shadow-xs" />
              )}
              <span className="relative z-10">{cat.name}</span>
            </button>
          );
        })}
      </div>

      {activeCategoryMeta?.description && (
        <p className="text-sm text-muted-foreground">
          {activeCategoryMeta.description}
        </p>
      )}

      {/* Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white p-14 text-center">
          <h3 className="font-serif text-2xl font-semibold text-forest">
            No matching essentials found
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Try clearing your search filter or exploring another category.
          </p>
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <motion.div
          layout={!prefersReduced}
          className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                layout={!prefersReduced}
                initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
              >
                <ProductCard
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <QuickViewDialog key={quickViewProduct?.id}
        product={quickViewProduct}
        open={Boolean(quickViewProduct)}
        onOpenChange={(open) => {
          if (!open) setQuickViewProduct(null);
        }}
      />

      <RecentlyViewedStrip allProducts={initialProducts} />
    </div>
  );
}
