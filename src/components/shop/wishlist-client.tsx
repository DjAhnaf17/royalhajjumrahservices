"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { ProductCardData } from "@/types";
import { useCart } from "@/components/layout/cart-provider";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";

export function WishlistClient({
  allProducts,
}: {
  allProducts: ProductCardData[];
}) {
  const { wishlistIds, addManyItems } = useCart();

  const savedProducts = allProducts.filter((p) => wishlistIds.includes(p.id));

  const handleMoveAllToBag = () => {
    addManyItems(
      savedProducts
        .filter((p) => p.stockQuantity > 0)
        .map((p) => ({
          productId: p.id,
          variantId: p.defaultVariantId ?? null,
          slug: p.slug,
          name: p.name,
          variantName: p.defaultVariantName ?? null,
          image: p.primaryImage,
          unitPrice: p.price,
          quantity: 1,
          maxStock: p.stockQuantity,
        }))
    );
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Saved Essentials
          </span>
          <h1 className="mt-1 font-serif text-4xl font-bold text-forest">
            Your Royal Wishlist ({savedProducts.length})
          </h1>
        </div>
        {savedProducts.length > 0 && (
          <Button onClick={handleMoveAllToBag}>
            <ShoppingBag className="h-4 w-4" />
            Add All Available to Bag
          </Button>
        )}
      </header>

      {savedProducts.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white p-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-beige-soft text-gold-dark">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="mt-5 font-serif text-2xl font-semibold text-forest">
            No items saved yet
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tap the heart icon on any Ihram set, prayer mat, or travel kit to
            save it for your upcoming journey.
          </p>
          <Button asChild className="mt-6">
            <Link href="/shop">Explore Store</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
