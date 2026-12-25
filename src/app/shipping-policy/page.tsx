import { website } from "@/lib/website";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping Policy",
};

export default async function ShippingPolicyPage() {
  const body=(await website()).policies["shipping-policy"];
  if(body)return <article className="mx-auto max-w-3xl px-5 py-16"><h1 className="font-serif text-4xl font-bold text-forest">{String(metadata.title)}</h1><p className="whitespace-pre-wrap break-words mt-6 leading-relaxed">{body}</p></article>
  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
        <h1 className="font-serif text-4xl font-bold text-forest">
          Shipping Policy
        </h1>
        <div className="space-y-4 rounded-3xl border border-border bg-white p-8 text-sm leading-relaxed text-charcoal/85">
          <p>
            <strong>Dispatch &amp; Delivery:</strong> In-stock essentials are
            dispatched within 24–48 business hours. Standard delivery across
            India takes 3–5 business days.
          </p>
          <p>
            <strong>Shipping Rates:</strong> Orders of ₹2,499 or more qualify
            for complimentary standard shipping. Orders below ₹2,499 carry a
            flat ₹149 shipping fee.
          </p>
        </div>
      </div>
    </div>
  );
}
