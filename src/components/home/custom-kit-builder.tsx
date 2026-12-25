"use client";

import React, { useMemo, useState } from "react";
import { Check, Gift, ShoppingBag } from "lucide-react";
import type { ProductCardData } from "@/types";
import { useCart } from "@/components/layout/cart-provider";
import { formatCurrency, cn } from "@/lib/utils";
import { RevealOnScroll } from "@/components/animations/motion-primitives";
import { RoyalGlassCard } from "@/components/animations/royal-effects";
import { AnimatedCurrency } from "@/components/animations/royal-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const EDITIONS = [
  { id: "men", label: "Men's Pilgrimage Box", desc: "650 GSM Ihram & travel belt focus" },
  { id: "women", label: "Women's Modest Box", desc: "Sajjadah, sling bag & Dua guide" },
  { id: "gift", label: "Royal Gift Box", desc: "Velvet ribbon & greeting card" },
] as const;

export function CustomKitBuilder({
  products,
}: {
  products: ProductCardData[];
}) {
  const { addManyItems, currency } = useCart();
  const selectable = useMemo(() => products.slice(0, 6), [products]);

  const [edition, setEdition] = useState<"men" | "women" | "gift">("men");
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    products.slice(0, 3).map((p) => p.id)
  );
  const [recipientName, setRecipientName] = useState("");

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const chosenProducts = useMemo(
    () => selectable.filter((p) => selectedIds.includes(p.id) && p.stockQuantity > 0),
    [selectable, selectedIds]
  );

  const rawTotal = useMemo(
    () => chosenProducts.reduce((sum, p) => sum + p.price, 0),
    [chosenProducts]
  );

  const hasBundleSavings = chosenProducts.length >= 3;
  const estimatedDiscount = hasBundleSavings ? Math.round(rawTotal * 0.1) : 0;

  const handleAddBox = () => {
    addManyItems(
      chosenProducts.map((p) => ({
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
    <section
      id="custom-box"
      className="bg-beige-soft/50 py-16 sm:py-24 border-t border-border/70 islamic-lattice-bg"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            <Gift className="h-3.5 w-3.5" />
            Custom Gift &amp; Departure Box
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest sm:text-4xl">
            Build Your Custom Hajj &amp; Umrah Box
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            Pick 3 or more items to assemble a personal departure box or family
            gift. Apply code <strong>UMRAH10</strong> in your bag for 10% off.
          </p>
        </RevealOnScroll>

        <div className="mt-8 sm:mt-10 grid gap-6 sm:gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="grid gap-3 sm:grid-cols-3">
              {EDITIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setEdition(item.id)}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    edition === item.id
                      ? "border-emerald-deep bg-forest text-ivory shadow-md"
                      : "border-border bg-white text-forest hover:border-gold"
                  )}
                >
                  <div className="font-serif text-base font-semibold">
                    {item.label}
                  </div>
                  <div
                    className={cn(
                      "mt-1 text-xs",
                      edition === item.id ? "text-ivory/75" : "text-muted-foreground"
                    )}
                  >
                    {item.desc}
                  </div>
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {selectable.map((item) => {
                const picked = selectedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleProduct(item.id)}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                      picked
                        ? "border-emerald-deep bg-white shadow-sm ring-1 ring-gold/50"
                        : "border-border bg-white/70 hover:border-gold"
                    )}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-forest">
                        {item.name}
                      </div>
                      <div className="mt-0.5 text-xs text-gold-dark font-medium">
                        {formatCurrency(item.price, currency)}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                        picked
                          ? "border-emerald-deep bg-emerald-deep text-ivory"
                          : "border-border bg-ivory"
                      )}
                    >
                      {picked && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <RoyalGlassCard dark className="p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-gold/25 pb-4">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-gold-light">
                    Box Summary
                  </span>
                  <h3 className="font-serif text-xl font-bold text-ivory">
                    {EDITIONS.find((e) => e.id === edition)?.label}
                  </h3>
                </div>
                <Gift className="h-5 w-5 text-gold" />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="box-recipient"
                  className="text-xs font-medium text-ivory/80"
                >
                  Personalize Blessing Card (Optional)
                </label>
                <Input
                  id="box-recipient"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Recipient's name (e.g., Haji Yusuf)"
                  className="bg-ivory text-charcoal"
                />
              </div>

              <div className="rounded-2xl border border-gold/30 bg-forest/70 p-4 text-center space-y-1">
                <p
                  lang="ar"
                  dir="rtl"
                  className="font-arabic text-2xl text-gold-light"
                >
                  تَقَبَّلَ اللَّهُ مِنْكُمْ
                </p>
                <p className="text-xs text-ivory/80">
                  {recipientName.trim()
                    ? `May Allah accept your blessed journey, ${recipientName.trim()}.`
                    : "May Allah accept your pilgrimage and grant you a safe return."}
                </p>
              </div>

              <div className="space-y-1.5 border-t border-ivory/15 pt-4 text-sm">
                <div className="flex justify-between text-ivory/80">
                  <span>Selected Items ({chosenProducts.length})</span>
                  <AnimatedCurrency value={rawTotal} currency={currency} />
                </div>
                {hasBundleSavings && (
                  <div className="flex justify-between text-xs text-gold-light">
                    <span>With Code UMRAH10 (10% off)</span>
                    <span>
                      -<AnimatedCurrency value={estimatedDiscount} currency={currency} />
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 text-lg font-bold text-ivory">
                  <span>Estimated Total</span>
                  <AnimatedCurrency
                    value={rawTotal - estimatedDiscount}
                    currency={currency}
                    className="text-gold-light"
                  />
                </div>
              </div>

              <Button
                type="button"
                variant="gold"
                size="lg"
                className="royal-btn-sheen w-full"
                disabled={chosenProducts.length === 0}
                onClick={handleAddBox}
              >
                <ShoppingBag className="h-4 w-4" />
                Add {chosenProducts.length} Items to Bag
              </Button>
            </RoyalGlassCard>
          </div>
        </div>
      </div>
    </section>
  );
}
