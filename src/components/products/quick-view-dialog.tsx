"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import type { ProductCardData } from "@/types";
import { useCart } from "@/components/layout/cart-provider";
import { formatCurrency, variantLabel } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface QuickViewDialogProps {
  product: ProductCardData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickViewDialog({
  product: base,
  open,
  onOpenChange,
}: QuickViewDialogProps) {
  const { addItem, toggleWishlist, isInWishlist, currency } = useCart();
  const [quantity, setQuantity] = useState(1);

  const [choice, choose] = useState("");
  if (!base) return null;
  const variant = base.options?.find((o) => o.id === choice);
  const product = variant
    ? {
        ...base,
        price: variant.price,
        stockQuantity: variant.stock,
        defaultVariantId: variant.id,
        defaultVariantName: variantLabel(variant),
        primaryImage: variant.gallery[0] ?? base.primaryImage,
      }
    : base;

  const wishlisted = isInWishlist(product.id);
  const hasDiscount =
    product.compareAtPrice !== null &&
    product.compareAtPrice !== undefined &&
    product.compareAtPrice > product.price;

  const handleAdd = () => {
    addItem({
      productId: product.id,
      variantId: product.defaultVariantId ?? null,
      slug: product.slug,
      name: product.name,
      variantName: product.defaultVariantName ?? null,
      image: product.primaryImage,
      unitPrice: product.price,
      quantity: Math.min(quantity, product.stockQuantity, 50),
      maxStock: product.stockQuantity,
    });
    onOpenChange(false);
    setQuantity(1);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden">
        <div className="grid md:grid-cols-2">
          <div className="relative aspect-square bg-beige-soft/60">
            <Image
              src={product.primaryImage}
              alt={product.primaryImageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-7">
            <div className="space-y-4">
              <Badge variant="gold">{product.categoryName}</Badge>
              <DialogHeader>
                <DialogTitle>{product.name}</DialogTitle>
                {product.subtitle && (
                  <DialogDescription className="text-sm text-charcoal/80">
                    {product.subtitle}
                  </DialogDescription>
                )}
              </DialogHeader>

              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="text-2xl font-bold text-forest">
                  {formatCurrency(product.price, currency)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatCurrency(product.compareAtPrice!, currency)}
                  </span>
                )}
              </div>

              {(product.options?.length ?? 0) > 1 && (
                <select
                  aria-label="Product option"
                  className="w-full rounded-lg border p-2"
                  value={product.defaultVariantId ?? ""}
                  onChange={(e) => {
                    choose(e.target.value);
                    setQuantity(1);
                  }}
                >
                  {product.options?.map((o) => (
                    <option key={o.id} value={o.id}>
                      {variantLabel(o)}
                      {!o.stock ? " — Sold out" : ""}
                    </option>
                  ))}
                </select>
              )}
              {product.defaultVariantName && (
                <div className="text-xs text-muted-foreground">
                  Variant:{" "}
                  <span className="font-medium text-forest">
                    {product.defaultVariantName}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs font-medium text-emerald-deep">
                <Check className="h-4 w-4" />
                <span>
                  {product.stockQuantity > 0
                    ? `In stock (${product.stockQuantity} available for dispatch)`
                    : "Currently out of stock"}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-border pt-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-lg border border-border bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-charcoal hover:text-emerald-deep cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(product.stockQuantity || 1, 50, q + 1),
                      )
                    }
                    className="p-2.5 text-charcoal hover:text-emerald-deep cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  type="button"
                  onClick={handleAdd}
                  disabled={product.stockQuantity <= 0}
                  className="flex-1"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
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

              <Button asChild variant="link" className="w-full justify-center">
                <Link
                  href={`/products/${product.slug}`}
                  onClick={() => onOpenChange(false)}
                >
                  View Full Product Details <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
