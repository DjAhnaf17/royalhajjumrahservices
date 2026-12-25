import { website } from "@/lib/website";
import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund Policy",
};

export default async function RefundPolicyPage() {
  const body=(await website()).policies["refund-policy"];
  if(body)return <article className="mx-auto max-w-3xl px-5 py-16"><h1 className="font-serif text-4xl font-bold text-forest">{String(metadata.title)}</h1><p className="whitespace-pre-wrap break-words mt-6 leading-relaxed">{body}</p></article>
  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
        <h1 className="font-serif text-4xl font-bold text-forest">
          Refund Policy
        </h1>
        <div className="space-y-4 rounded-3xl border border-border bg-white p-8 text-sm leading-relaxed text-charcoal/85">
          <p>
            <strong>Pilgrimage Store Essentials:</strong> Unused, unwashed items
            in original sealed packaging may be returned within 7 days of
            delivery for a full refund or exchange.
          </p>
          <p>
            <strong>Travel Packages:</strong> Cancellation and refund schedules
            for confirmed airfare, hotel blocks, and visa fees follow supplier
            terms provided in writing before payment confirmation.
          </p>
        </div>
      </div>
    </div>
  );
}
