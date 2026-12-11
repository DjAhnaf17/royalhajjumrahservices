"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import type { ProductCardData } from "@/types";
import { useCart } from "@/components/layout/cart-provider";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  IhramSizeGuide,
  PinDeliveryEstimator,
} from "@/components/products/product-helpers";

interface ProductDetailClientProps {
  product: ProductCardData;
  description: string;
  highlights: string[];
}

export function ProductDetailClient({
  product,
  description,
  highlights,
}: ProductDetailClientProps) {
  const { addItem, toggleWishlist, isInWishlist, currency, trackViewedProduct } = useCart();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    trackViewedProduct(product.id);
  }, [product.id, trackViewedProduct]);

  const wishlisted = isInWishlist(product.id);
  const hasDiscount =
    product.compareAtPrice !== null &&
    product.compareAtPrice !== undefined &&
    product.compareAtPrice > product.price;

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      variantId: product.defaultVariantId ?? null,
      slug: product.slug,
      name: product.name,
      variantName: product.defaultVariantName ?? null,
      image: product.primaryImage,
      unitPrice: product.price,
      quantity,
      maxStock: product.stockQuantity,
    });
  };

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      {/* Product Image Gallery */}
      <div className="lg:col-span-6">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
          <Image
            src={product.primaryImage}
            alt={product.primaryImageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {hasDiscount && (
            <Badge
              variant="gold"
              className="absolute left-5 top-5 bg-gold text-charcoal font-semibold"
            >
              Special Offer
            </Badge>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-3">
          <Link
            href={`/shop?category=${product.categorySlug}`}
            className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark hover:underline"
          >
            {product.categoryName}
          </Link>
          <h1 className="font-serif text-3xl font-bold text-forest sm:text-4xl">
            {product.name}
          </h1>
          {product.subtitle && (
            <p className="text-base text-muted-foreground">{product.subtitle}</p>
          )}
        </div>

        {/* Pricing */}
        <div className="flex items-baseline gap-3 border-y border-border py-4">
          <span className="font-serif text-3xl font-bold text-forest">
            {formatCurrency(product.price, currency)}
          </span>
          {hasDiscount && (
            <span className="text-base text-muted-foreground line-through">
              {formatCurrency(product.compareAtPrice!, currency)}
            </span>
          )}
          <span className="ml-auto text-xs font-medium text-emerald-deep">
            {product.stockQuantity > 0
              ? `In Stock (${product.stockQuantity} units)`
              : "Out of Stock"}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm sm:text-base leading-relaxed text-charcoal/85">
          {description}
        </p>

        {/* Highlights */}
        <ul className="space-y-2.5 rounded-2xl border border-border bg-white p-5">
          {highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm text-forest">
              <Check className="h-4 w-4 text-emerald-deep mt-0.5 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {product.defaultVariantName && (
          <div className="text-sm text-muted-foreground">
            Selected Option:{" "}
            <strong className="text-forest">{product.defaultVariantName}</strong>
          </div>
        )}

        {/* Quantity + Add to Cart + Wishlist */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="flex items-center rounded-xl border border-border bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-3.5 text-charcoal hover:text-emerald-deep cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-10 text-center text-sm font-semibold">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() =>
                setQuantity((q) => Math.min(product.stockQuantity || 99, q + 1))
              }
              className="p-3.5 text-charcoal hover:text-emerald-deep cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <Button
            type="button"
            size="lg"
            onClick={handleAddToCart}
            disabled={product.stockQuantity <= 0}
            className="flex-1"
          >
            <ShoppingBag className="h-4 w-4" />
            Add to Cart
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => toggleWishlist(product.id)}
            aria-label="Toggle wishlist"
          >
            <Heart
              className={`h-4 w-4 ${
                wishlisted ? "fill-destructive text-destructive" : ""
              }`}
            />
          </Button>
        </div>

        {/* Shipping & Assurance Notes */}
        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-beige-soft/50 p-3.5 text-xs">
            <Truck className="h-4 w-4 text-emerald-deep shrink-0 mt-0.5" />
            <span>
              Complimentary shipping on orders above ₹2,499 across India.
            </span>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-beige-soft/50 p-3.5 text-xs">
            <ShieldCheck className="h-4 w-4 text-emerald-deep shrink-0 mt-0.5" />
            <span>
              7-day return window for unopened essentials in original packaging.
            </span>
          </div>
        </div>

        <PinDeliveryEstimator />
        <IhramSizeGuide />
      </div>
    </div>
  );
}
