"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import type { ProductCardData } from "@/types";
import { useCart } from "@/components/layout/cart-provider";
import { cn, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProductCardProps {
  product: ProductCardData;
  onQuickView?: (product: ProductCardData) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addItem, toggleWishlist, isInWishlist, currency } = useCart();
  const wishlisted = isInWishlist(product.id);
  const hasDiscount =
    product.compareAtPrice !== null &&
    product.compareAtPrice !== undefined &&
    product.compareAtPrice > product.price;

  const discountPercent = hasDiscount
    ? Math.round(
        ((product.compareAtPrice! - product.price) / product.compareAtPrice!) *
          100
      )
    : 0;

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      variantId: product.defaultVariantId ?? null,
      slug: product.slug,
      name: product.name,
      variantName: product.defaultVariantName ?? null,
      image: product.primaryImage,
      unitPrice: product.price,
      quantity: 1,
      maxStock: product.stockQuantity,
    });
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige-soft/50">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <Image
            src={product.primaryImage}
            alt={product.primaryImageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <Badge variant="gold" className="bg-gold text-charcoal font-semibold">
              Save {discountPercent}%
            </Badge>
          )}
          {product.stockQuantity > 0 && product.stockQuantity <= 15 && (
            <Badge variant="secondary" className="bg-ivory/95 text-forest">
              {product.stockQuantity} left
            </Badge>
          )}
          {product.stockQuantity <= 0 && (
            <Badge variant="destructive">Out of Stock</Badge>
          )}
        </div>

        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={
              wishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-white/95 shadow-sm backdrop-blur-xs transition-colors cursor-pointer",
              wishlisted
                ? "text-destructive border-destructive/30"
                : "text-charcoal/75 hover:text-emerald-deep"
            )}
          >
            <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-white/95 text-charcoal/75 shadow-sm backdrop-blur-xs transition-colors hover:text-emerald-deep cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-dark">
              {product.categoryName}
            </span>

            {product.reviewCount > 0 && product.averageRating !== null && (
              <div
                className="inline-flex items-center gap-1 text-xs font-medium text-forest"
                aria-label={`Rated ${product.averageRating} out of 5 from ${product.reviewCount} reviews`}
              >
                <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                <span>{product.averageRating}</span>
                <span className="text-muted-foreground">
                  ({product.reviewCount})
                </span>
              </div>
            )}
          </div>

          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-forest group-hover:text-emerald-deep line-clamp-2">
              {product.name}
            </h3>
          </Link>

          {product.subtitle && (
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">
              {product.subtitle}
            </p>
          )}
        </div>

        <div className="mt-5 space-y-3 border-t border-border/70 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-forest">
              {formatCurrency(product.price, currency)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted-foreground line-through">
                {formatCurrency(product.compareAtPrice!, currency)}
              </span>
            )}
          </div>

          <Button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stockQuantity <= 0}
            className="w-full"
            size="sm"
          >
            <ShoppingBag className="h-4 w-4" />
            {product.stockQuantity > 0 ? "Add to Cart" : "Out of Stock"}
          </Button>
        </div>
      </div>
    </article>
  );
}
