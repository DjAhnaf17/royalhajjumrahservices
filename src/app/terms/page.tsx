import React from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
        <h1 className="font-serif text-4xl font-bold text-forest">
          Terms &amp; Conditions
        </h1>
        <div className="space-y-4 rounded-3xl border border-border bg-white p-8 text-sm leading-relaxed text-charcoal/85">
          <p>
            <strong>Store Orders:</strong> Product prices are displayed in INR
            and verified server-side at checkout. Dispatch timelines depend on
            courier availability and regional serviceability.
          </p>
          <p>
            <strong>Pilgrimage Inquiries &amp; Travel Packages:</strong> Booking
            inquiries submitted online constitute a consultation request rather
            than an immediate flight or visa confirmation. Final itineraries are
            subject to official Saudi visa issuance and airline/hotel
            availability.
          </p>
          <p>
            For questions regarding these terms, reach {siteConfig.supportEmail}.
          </p>
        </div>
      </div>
    </div>
  );
}
