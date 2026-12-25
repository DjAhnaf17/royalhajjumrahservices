"use client";

import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, CheckSquare, ShoppingBag, Square } from "lucide-react";
import type { ProductCardData } from "@/types";
import { useCart } from "@/components/layout/cart-provider";
import { formatCurrency } from "@/lib/utils";
import { RevealOnScroll } from "@/components/animations/motion-primitives";
import {
  AnimatedCurrency,
  AnimatedNumber,
} from "@/components/animations/royal-motion";
import { Button } from "@/components/ui/button";

interface PackingChecklistSectionProps {
  products: ProductCardData[];
}

export function PackingChecklistSection({
  products,
}: PackingChecklistSectionProps) {
  const prefersReduced = useReducedMotion();
  const { addManyItems, currency } = useCart();

  // Select 6 core essentials for interactive packing readiness
  const checklistProducts = useMemo(() => products.slice(0, 6), [products]);
  const [alreadyPackedIds, setAlreadyPackedIds] = useState<string[]>([]);

  const togglePacked = (id: string) => {
    setAlreadyPackedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const missingProducts = useMemo(
    () =>
      checklistProducts.filter(
        (p) => !alreadyPackedIds.includes(p.id) && p.stockQuantity > 0
      ),
    [checklistProducts, alreadyPackedIds]
  );

  const missingTotal = useMemo(
    () => missingProducts.reduce((sum, p) => sum + p.price, 0),
    [missingProducts]
  );

  const readinessPercent =
    checklistProducts.length > 0
      ? Math.round((alreadyPackedIds.length / checklistProducts.length) * 100)
      : 0;

  const handleAddMissing = () => {
    addManyItems(
      missingProducts.map((p) => ({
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
    <section id="packing-checklist" className="bg-ivory py-20 lg:py-24 border-t border-border/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="rounded-3xl border border-gold/35 bg-white p-5 sm:p-10 shadow-lg">
          <div className="grid gap-8 lg:gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                Smart Bundle Builder
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
                Interactive Pilgrimage Packing Checklist
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Check off the essentials you already own at home, and add
                everything you still need to your bag in a single click.
              </p>

              {/* Readiness Progress */}
              <div className="rounded-2xl border border-border bg-ivory/70 p-4 sm:p-5 space-y-3 text-left">
                <div className="flex items-center justify-between text-xs font-semibold text-forest">
                  <span>Packing Readiness</span>
                  <span>
                    {alreadyPackedIds.length} / {checklistProducts.length} Packed (
                    <AnimatedNumber value={readinessPercent} />%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-beige-soft">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${readinessPercent}%` }}
                    transition={{ type: "spring", stiffness: 260, damping: 28 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#241A13] via-[#9E7C22] to-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-gold/30 bg-forest p-5 text-ivory space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ivory/80">
                    Missing Items ({missingProducts.length})
                  </span>
                  <AnimatedCurrency
                    value={missingTotal}
                    currency={currency}
                    className="font-serif text-xl font-bold text-gold-light"
                  />
                </div>
                <Button
                  type="button"
                  variant="gold"
                  className="royal-btn-sheen w-full"
                  disabled={missingProducts.length === 0}
                  onClick={handleAddMissing}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {missingProducts.length === 0
                    ? "All Essentials Checked Off"
                    : `Add ${missingProducts.length} Missing Items to Bag`}
                </Button>
                <p className="text-[11px] text-ivory/70">
                  Tip: Use code <strong className="text-gold-light">UMRAH10</strong> in
                  your bag for 10% off essentials.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
              {checklistProducts.map((product) => {
                const packed = alreadyPackedIds.includes(product.id);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => togglePacked(product.id)}
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                      packed
                        ? "border-emerald-deep/40 bg-emerald-deep/5"
                        : "border-border bg-ivory/40 hover:border-gold"
                    }`}
                  >
                    <motion.span
                      key={packed ? "packed" : "open"}
                      initial={prefersReduced ? false : { scale: 0.72 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 480, damping: 20 }}
                      className="mt-0.5 text-emerald-deep shrink-0"
                    >
                      {packed ? (
                        <CheckSquare className="h-5 w-5" />
                      ) : (
                        <Square className="h-5 w-5 text-muted-foreground" />
                      )}
                    </motion.span>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-sm font-semibold ${
                          packed
                            ? "line-through text-muted-foreground"
                            : "text-forest"
                        }`}
                      >
                        {product.name}
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                          {product.categoryName}
                        </span>
                        <span className="font-semibold text-gold-dark">
                          {packed ? (
                            <span className="inline-flex items-center gap-1 text-emerald-deep">
                              <Check className="h-3 w-3" /> Packed
                            </span>
                          ) : (
                            formatCurrency(product.price, currency)
                          )}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
