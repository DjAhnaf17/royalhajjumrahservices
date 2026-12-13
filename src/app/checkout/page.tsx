"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Lock, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/components/layout/cart-provider";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { siteConfig } from "@/config/site";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    promoCode,
    promoDiscount,
    shippingFee,
    total,
    currency,
    clearCart,
  } = useCart();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    notes: "",
    giftWrap: false,
    giftMessage: "",
    paymentMethod: "RAZORPAY" as "RAZORPAY" | "COD",
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // An order created for online payment whose payment window was closed.
  // Pressing Pay again with the same details reopens it instead of creating
  // a second order (which would also hold the stock twice).
  const pendingOnlineOrder = useRef<{
    requestBody: string;
    data: {
      orderNumber: string;
      razorpayOrderId: string;
      razorpayKeyId: string;
      amountPaise: number;
      currency: string;
    };
  } | null>(null);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    setErrorMessage("");

    try {
      const requestBody = JSON.stringify({
        customerName: form.fullName,
        customerEmail: form.email,
        customerPhone: form.phone,
        shippingAddress: {
          addressLine1: form.addressLine1,
          addressLine2: form.addressLine2,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: "India",
        },
        notes: [
          form.notes,
          form.giftWrap
            ? `[Royal Gift Box Requested]${
                form.giftMessage ? ` Dua/Card: ${form.giftMessage}` : ""
              }`
            : "",
        ]
          .filter(Boolean)
          .join(" | "),
        paymentMethod: form.paymentMethod,
        promoCode: promoCode || undefined,
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          slug: item.slug,
          quantity: item.quantity,
        })),
      });

      let data;
      if (pendingOnlineOrder.current?.requestBody === requestBody) {
        data = pendingOnlineOrder.current.data;
      } else {
        const res = await fetch("/api/orders/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: requestBody,
        });
        data = await res.json();
        if (!res.ok) {
          setErrorMessage(data.error || "Unable to initialize order.");
          setSubmitting(false);
          return;
        }
        pendingOnlineOrder.current = data.razorpayOrderId
          ? { requestBody, data }
          : null;
      }

      if (form.paymentMethod === "COD" || !data.razorpayOrderId) {
        clearCart();
        router.push(`/orders/${data.orderNumber}`);
        return;
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setErrorMessage(
          "Payment gateway script could not load. Please check your connection or choose Cash on Delivery."
        );
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.razorpayKeyId,
        amount: data.amountPaise,
        currency: data.currency,
        name: siteConfig.name,
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: form.fullName,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: "#064E3B" },
        modal: {
          ondismiss: () =>
            setErrorMessage(
              `Payment was not completed. Your order ${data.orderNumber} is saved: press the pay button again to retry.`
            ),
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderNumber: data.orderNumber,
              ...response,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyRes.ok && verifyData.verified) {
            pendingOnlineOrder.current = null;
            clearCart();
            router.push(`/orders/${data.orderNumber}`);
          } else {
            setErrorMessage(
              verifyData.error ||
                "Payment verification failed. Please contact support."
            );
            setSubmitting(false);
          }
        },
      });

      rzp.open();
      setSubmitting(false);
    } catch {
      setErrorMessage("Unexpected error while placing order. Please retry.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-ivory py-20">
        <div className="mx-auto max-w-xl px-4 text-center">
          <h1 className="font-serif text-3xl font-bold text-forest">
            Your bag is empty
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Add pilgrimage essentials before proceeding to checkout.
          </p>
          <Button asChild className="mt-6">
            <Link href="/shop">Return to Store</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="pb-10">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Encrypted Checkout
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold text-forest">
            Complete Your Order
          </h1>
        </header>

        <form onSubmit={handleCheckout} className="grid gap-10 lg:grid-cols-12">
          {/* Customer & Shipping Details */}
          <div className="lg:col-span-7 space-y-6 rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="font-serif text-2xl font-semibold text-forest">
              Shipping &amp; Contact Information
            </h2>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
              >
                {errorMessage}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  placeholder="Tariq Ahmed"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="tariq@example.com"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone / WhatsApp Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="addressLine1">Street Address</Label>
                <Input
                  id="addressLine1"
                  required
                  value={form.addressLine1}
                  onChange={(e) =>
                    setForm({ ...form, addressLine1: e.target.value })
                  }
                  placeholder="House/Flat No., Building, Street"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="addressLine2">Landmark (Optional)</Label>
                <Input
                  id="addressLine2"
                  value={form.addressLine2}
                  onChange={(e) =>
                    setForm({ ...form, addressLine2: e.target.value })
                  }
                  placeholder="Near Masjid / Locality"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Mumbai"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="Maharashtra"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="postalCode">PIN Code</Label>
                <Input
                  id="postalCode"
                  required
                  value={form.postalCode}
                  onChange={(e) =>
                    setForm({ ...form, postalCode: e.target.value })
                  }
                  placeholder="400003"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="notes">
                  Delivery Notes / Departure Date (Optional)
                </Label>
                <Textarea
                  id="notes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Let us know if you have an upcoming flight date so we can prioritize dispatch."
                />
              </div>

              <div className="sm:col-span-2 rounded-2xl border border-gold/35 bg-ivory/60 p-4 space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.giftWrap}
                    onChange={(e) =>
                      setForm({ ...form, giftWrap: e.target.checked })
                    }
                    className="mt-1 h-4 w-4 accent-emerald-deep"
                  />
                  <div>
                    <div className="text-sm font-semibold text-forest">
                      Complimentary Royal Gift Wrap &amp; Handwritten Dua Card
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Ideal when gifting Ihram kits or prayer mats to departing
                      pilgrims.
                    </p>
                  </div>
                </label>
                {form.giftWrap && (
                  <Input
                    value={form.giftMessage}
                    onChange={(e) =>
                      setForm({ ...form, giftMessage: e.target.value })
                    }
                    placeholder="Optional personalized blessing or message for the card..."
                  />
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-3 border-t border-border pt-6">
              <h3 className="font-serif text-xl font-semibold text-forest">
                Payment Method
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-start gap-3 rounded-xl border border-border p-4 cursor-pointer hover:border-gold has-[:checked]:border-emerald-deep has-[:checked]:bg-emerald-deep/5">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={form.paymentMethod === "RAZORPAY"}
                    onChange={() =>
                      setForm({ ...form, paymentMethod: "RAZORPAY" })
                    }
                    className="mt-1 accent-emerald-deep"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-sm text-forest">
                      <CreditCard className="h-4 w-4 text-emerald-deep" />
                      Razorpay Secure Online
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      UPI, Cards, NetBanking &amp; Wallets
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 rounded-xl border border-border p-4 cursor-pointer hover:border-gold has-[:checked]:border-emerald-deep has-[:checked]:bg-emerald-deep/5">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={form.paymentMethod === "COD"}
                    onChange={() => setForm({ ...form, paymentMethod: "COD" })}
                    className="mt-1 accent-emerald-deep"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-sm text-forest">
                      <Truck className="h-4 w-4 text-gold-dark" />
                      Pay on Delivery
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Cash or UPI upon doorstep arrival
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-5">
            <div className="sticky top-28 rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Order Summary
              </h2>

              <ul className="divide-y divide-border/70">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <div>
                      <div className="font-medium text-forest">{item.name}</div>
                      <div className="text-xs text-muted-foreground">
                        Qty {item.quantity}
                        {item.variantName ? ` · ${item.variantName}` : ""}
                      </div>
                    </div>
                    <span className="font-semibold text-forest">
                      {formatCurrency(item.unitPrice * item.quantity, currency)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 border-t border-border pt-4 text-sm">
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
                <div className="flex justify-between border-t border-border pt-3 text-lg font-bold text-forest">
                  <span>Total Payable</span>
                  <span>{formatCurrency(total, currency)}</span>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full"
              >
                <Lock className="h-4 w-4" />
                {submitting
                  ? "Confirming Order..."
                  : form.paymentMethod === "RAZORPAY"
                    ? `Pay ${formatCurrency(total, currency)} Securely`
                    : `Place Order (${formatCurrency(total, currency)})`}
              </Button>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-emerald-deep" />
                <span>
                  Server-verified pricing &amp; encrypted payment flow
                </span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
