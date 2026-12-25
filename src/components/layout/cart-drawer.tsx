"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
  ArrowRight,
  Truck,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { useCart } from "@/components/layout/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { useStoreContact } from "@/components/layout/store-contact";

export function CartDrawer() {
  const siteConfig = useStoreContact();
  const {
    items,
    currency,
    promoCode,
    promoDiscount,
    promoMessage,
    applyPromoCode,
    removePromoCode,
    isDrawerOpen,
    closeDrawer,
    removeItem,
    updateQuantity,
    subtotal,
    shippingFee,
    total,
    itemCount,
  } = useCart();

  const [promoInput, setPromoInput] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDrawerOpen) closeDrawer();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const remainingForFreeShipping = Math.max(
    0,
    siteConfig.freeShippingThreshold - subtotal
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / siteConfig.freeShippingThreshold) * 100)
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    applyPromoCode(promoInput);
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Cart"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-forest/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl border-l border-border"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-5 bg-white">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-emerald-deep" />
                <h2 className="font-serif text-xl font-semibold text-forest">
                  Your Bag ({itemCount})
                </h2>
              </div>
              <button
                onClick={closeDrawer}
                className="rounded-full p-2 text-charcoal/70 transition-colors hover:bg-beige-soft hover:text-charcoal cursor-pointer"
                aria-label="Close shopping bag"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-border/70 bg-beige-soft/60 px-6 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-forest">
                  <Truck className="h-4 w-4 text-emerald-deep shrink-0" />
                  {remainingForFreeShipping === 0 ? (
                    <span>You have unlocked complimentary shipping!</span>
                  ) : (
                    <span>
                      Add{" "}
                      <strong className="text-emerald-deep">
                        {formatCurrency(remainingForFreeShipping, currency)}
                      </strong>{" "}
                      more for complimentary shipping
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-emerald-deep transition-all duration-300"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-beige-soft text-emerald-deep">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-forest">
                    Your bag is currently empty
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                    Explore breathable Ihram clothing, cushioned prayer mats, and
                    curated Hajj &amp; Umrah essentials.
                  </p>
                  <Button asChild className="mt-6" onClick={closeDrawer}>
                    <Link href="/shop">Browse Essentials</Link>
                  </Button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex gap-4 rounded-xl border border-border/80 bg-white p-3.5 shadow-2xs"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-beige-soft">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={closeDrawer}
                              className="font-medium text-sm text-forest hover:text-emerald-deep line-clamp-1"
                            >
                              {item.name}
                            </Link>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {item.variantName && (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {item.variantName}
                            </p>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center rounded-lg border border-border bg-ivory">
                            <button
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              className="px-2 py-1 text-charcoal hover:text-emerald-deep cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              className="px-2 py-1 text-charcoal hover:text-emerald-deep cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-forest">
                            {formatCurrency(
                              item.unitPrice * item.quantity,
                              currency
                            )}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-border bg-white px-6 py-5 space-y-4">
                {/* Promo Code Bar */}
                <form onSubmit={handleApplyPromo} className="space-y-1.5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gold-dark" />
                      <Input
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo: UMRAH10 or PILGRIM500"
                        className="h-9 pl-8 text-xs"
                        aria-label="Promo code"
                      />
                    </div>
                    {promoCode ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          removePromoCode();
                          setPromoInput("");
                        }}
                      >
                        Clear
                      </Button>
                    ) : (
                      <Button type="submit" variant="secondary" size="sm">
                        Apply
                      </Button>
                    )}
                  </div>
                  {promoMessage && (
                    <p
                      className={`text-[11px] ${
                        promoCode ? "text-emerald-deep" : "text-destructive"
                      }`}
                    >
                      {promoMessage}
                    </p>
                  )}
                </form>

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal, currency)}</span>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-emerald-deep font-medium">
                      <span>Promo ({promoCode})</span>
                      <span>-{formatCurrency(promoDiscount, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span>
                      {shippingFee === 0
                        ? "Complimentary"
                        : formatCurrency(shippingFee, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 text-base font-semibold text-forest">
                    <span>Estimated Total</span>
                    <span>{formatCurrency(total, currency)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    asChild
                    onClick={closeDrawer}
                    className="w-full"
                  >
                    <Link href="/cart">View Cart</Link>
                  </Button>
                  <Button asChild onClick={closeDrawer} className="w-full">
                    <Link href="/checkout">
                      Checkout <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>

                <a
                  href={siteConfig.getWhatsAppLink(
                    `Assalamu Alaikum! I would like to order:\n${items
                      .map(
                        (i) =>
                          `• ${i.name}${
                            i.variantName ? ` (${i.variantName})` : ""
                          } × ${i.quantity} = ${formatCurrency(
                            i.unitPrice * i.quantity,
                            currency
                          )}`
                      )
                      .join("\n")}\nTotal: ${formatCurrency(total, currency)}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold/45 bg-ivory py-2.5 text-xs font-semibold text-forest transition-colors hover:bg-beige-soft"
                >
                  <WhatsAppIcon className="h-4 w-4 text-emerald-deep" />
                  Order Directly via WhatsApp
                </a>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
