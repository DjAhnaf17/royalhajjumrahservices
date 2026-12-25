import { website } from "@/lib/website";
import React from "react";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default async function PrivacyPolicyPage() {
  const siteConfig=await website();const body=siteConfig.policies["privacy-policy"];
  if(body)return <article className="mx-auto max-w-3xl px-5 py-16"><h1 className="font-serif text-4xl font-bold text-forest">{String(metadata.title)}</h1><p className="whitespace-pre-wrap break-words mt-6 leading-relaxed">{body}</p></article>
  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
        <h1 className="font-serif text-4xl font-bold text-forest">
          Privacy Policy
        </h1>
        <p className="text-sm text-muted-foreground">
          {siteConfig.name} respects the privacy of every pilgrim and shopper.
        </p>
        <div className="space-y-4 rounded-3xl border border-border bg-white p-8 text-sm leading-relaxed text-charcoal/85">
          <p>
            <strong>Information We Collect:</strong> When you place an order,
            create an account, or submit a Hajj/Umrah booking inquiry, we collect
            only the contact, shipping, and travel preference details necessary
            to fulfill your request.
          </p>
          <p>
            <strong>Payments</strong> are collected on delivery. We do not collect card numbers or banking PINs at checkout.
          </p>
          <p>
            <strong>Data Protection &amp; Contact:</strong> Customer records are
            stored with row-level access controls. To request deletion or
            updates, email {siteConfig.supportEmail}.
          </p>
        </div>
      </div>
    </div>
  );
}
