"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/layout/cart-provider";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    promoCode,promoMessage,applyPromoCode,removePromoCode,
    promoDiscount,
    shippingFee,
    total,
    currency,
  } = useCart();

  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="pb-10">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Shopping Bag
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold text-forest">
            Your Pilgrimage Cart
          </h1>
        </header>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-border bg-white p-14 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-beige-soft text-emerald-deep">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-forest">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Add Ihram sets, prayer mats, or travel kits to prepare for your
              journey.
            </p>
            <Button asChild size="lg" className="mt-6">
              <Link href="/shop">Explore Store Essentials</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
                >
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-beige-soft">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 space-y-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-serif text-lg font-semibold text-forest hover:text-emerald-deep"
                    >
                      {item.name}
                    </Link>
                    {item.variantName && (
                      <p className="text-xs text-muted-foreground">
                        {item.variantName}
                      </p>
                    )}
                    <p className="text-sm font-medium text-gold-dark">
                      {formatCurrency(item.unitPrice, currency)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center rounded-lg border border-border bg-ivory">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 text-charcoal hover:text-emerald-deep cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 text-charcoal hover:text-emerald-deep cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="min-w-24 text-right font-semibold text-forest">
                      {formatCurrency(item.unitPrice * item.quantity, currency)}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-28 rounded-3xl border border-border bg-white p-6 shadow-sm space-y-5">
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  Order Summary
                </h2>
                <form onSubmit={e=>{e.preventDefault();void applyPromoCode(String(new FormData(e.currentTarget).get('coupon')))}} className="space-y-2">
                  <div className="flex gap-2"><input name="coupon" className="min-w-0 flex-1 rounded-lg border px-3" required maxLength={40} aria-label="Coupon code" placeholder="Coupon code" defaultValue={promoCode}/>
                  {promoCode?<Button type="reset" onClick={removePromoCode}>Clear</Button>:<Button type="submit">Apply</Button>}</div>
                  <p role="status" className="text-xs">{promoMessage}</p>
                </form>
                <div className="space-y-3 border-y border-border py-4 text-sm">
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
                  <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-forest">
                    <span>Total</span>
                    <span>{formatCurrency(total, currency)}</span>
                  </div>
                </div>
                <Button asChild size="lg" className="w-full">
                  <Link href="/checkout">
                    Proceed to Checkout <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
