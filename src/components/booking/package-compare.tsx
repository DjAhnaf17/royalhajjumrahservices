"use client";

import React from "react";
import Link from "next/link";
import { Building2, Check, Footprints } from "lucide-react";
import type { TravelPackageData } from "@/types";
import { useCart } from "@/components/layout/cart-provider";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function PackageCompare({
  packages,
}: {
  packages: TravelPackageData[];
}) {
  const { currency } = useCart();

  if (packages.length === 0) return null;

  return (
    <div className="space-y-8">
      {/* Side-by-Side Tier Comparison */}
      <div className="rounded-3xl border border-gold/30 bg-white p-6 sm:p-8 shadow-sm overflow-x-auto">
        <div className="mb-6">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Transparent Overview
          </span>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-forest">
            Compare Pilgrimage Packages Side by Side
          </h2>
        </div>

        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <th className="py-3 pr-4">Itinerary Detail</th>
              {packages.map((pkg) => (
                <th key={pkg.id} className="py-3 px-4 font-serif text-base text-forest normal-case">
                  <div className="flex items-center gap-2">
                    <span>{pkg.name}</span>
                    <Badge variant="gold">{pkg.tier}</Badge>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            <tr>
              <td className="py-3.5 pr-4 font-medium text-forest">Duration</td>
              {packages.map((pkg) => (
                <td key={pkg.id} className="py-3.5 px-4">
                  {pkg.durationDays} Days / {pkg.durationNights} Nights
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-medium text-forest">
                Makkah Proximity
              </td>
              {packages.map((pkg) => (
                <td key={pkg.id} className="py-3.5 px-4 text-xs">
                  <div className="font-semibold text-forest">{pkg.makkahHotel}</div>
                  <div className="text-emerald-deep">{pkg.makkahDistance}</div>
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-medium text-forest">
                Madinah Proximity
              </td>
              {packages.map((pkg) => (
                <td key={pkg.id} className="py-3.5 px-4 text-xs">
                  <div className="font-semibold text-forest">{pkg.madinahHotel}</div>
                  <div className="text-gold-dark">{pkg.madinahDistance}</div>
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-medium text-forest">
                Departure Cities
              </td>
              {packages.map((pkg) => (
                <td key={pkg.id} className="py-3.5 px-4 text-xs">
                  {pkg.departureCities.join(", ")}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-medium text-forest">
                Starting Price
              </td>
              {packages.map((pkg) => (
                <td key={pkg.id} className="py-3.5 px-4 font-serif text-lg font-bold text-forest">
                  {formatCurrency(pkg.pricePerPerson, currency)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 pr-4 font-medium text-forest">Action</td>
              {packages.map((pkg) => (
                <td key={pkg.id} className="py-4 px-4">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/packages/${pkg.slug}`}>View Itinerary</Link>
                  </Button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Walking Proximity Visualizer */}
      <div className="rounded-3xl border border-border bg-forest p-6 sm:p-8 text-ivory">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-ivory/15">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Sanctuary Access
            </span>
            <h3 className="mt-1 font-serif text-2xl font-bold">
              Haramain Hotel Walking Proximity
            </h3>
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-ivory/80">
            <Footprints className="h-4 w-4 text-gold" />
            <span>Step-free plaza access prioritized for elders</span>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-2xl border border-gold/25 bg-emerald-deep/45 p-5 space-y-3"
            >
              <div className="font-serif text-lg font-semibold text-gold-light">
                {pkg.name}
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <Building2 className="h-4 w-4 text-gold mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold">Makkah:</span>{" "}
                    {pkg.makkahDistance}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-gold mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold">Madinah:</span>{" "}
                    {pkg.madinahDistance}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
