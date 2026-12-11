"use client";

import React, { useMemo, useState } from "react";
import { Calculator, Users } from "lucide-react";
import type { TravelPackageData } from "@/types";
import { useCart } from "@/components/layout/cart-provider";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface PackageEstimatorProps {
  packages: TravelPackageData[];
}

export function PackageEstimator({ packages }: PackageEstimatorProps) {
  const { currency } = useCart();
  const [selectedSlug, setSelectedSlug] = useState(packages[0]?.slug || "");
  const [roomSharing, setRoomSharing] = useState<"quad" | "triple" | "double">(
    "quad"
  );
  const [travelers, setTravelers] = useState(2);
  const [railUpgrade, setRailUpgrade] = useState(true);

  const activePkg = useMemo(
    () => packages.find((p) => p.slug === selectedSlug) ?? packages[0],
    [packages, selectedSlug]
  );

  const estimate = useMemo(() => {
    if (!activePkg) return { perPerson: 0, total: 0 };
    const roomMultiplier =
      roomSharing === "double" ? 1.24 : roomSharing === "triple" ? 1.12 : 1;
    const railCost = railUpgrade ? 4500 : 0;
    const perPerson = Math.round(activePkg.pricePerPerson * roomMultiplier + railCost);
    return {
      perPerson,
      total: perPerson * travelers,
    };
  }, [activePkg, roomSharing, travelers, railUpgrade]);

  if (!activePkg) return null;

  return (
    <div className="rounded-3xl border border-gold/40 bg-white p-6 sm:p-8 shadow-lg space-y-6">
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-deep/10 text-emerald-deep">
          <Calculator className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-serif text-2xl font-bold text-forest">
            Interactive Package Cost Estimator
          </h2>
          <p className="text-xs text-muted-foreground">
            Estimate room-sharing &amp; group totals before requesting a formal
            quote.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="est-pkg"
              className="text-xs font-semibold uppercase tracking-wider text-forest"
            >
              Select Package
            </label>
            <select
              id="est-pkg"
              value={activePkg.slug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-input bg-ivory px-3.5 text-sm font-medium text-forest"
            >
              {packages.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name} ({p.durationNights} Nights)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-forest">
              Hotel Room Sharing
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(["quad", "triple", "double"] as const).map((basis) => (
                <button
                  key={basis}
                  type="button"
                  onClick={() => setRoomSharing(basis)}
                  className={`rounded-xl border py-2.5 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    roomSharing === basis
                      ? "border-emerald-deep bg-emerald-deep text-ivory"
                      : "border-border bg-ivory/60 text-forest hover:border-gold"
                  }`}
                >
                  {basis}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-gold-dark" />
                Number of Pilgrims
              </span>
              <span className="font-mono text-sm text-emerald-deep">
                {travelers} {travelers === 1 ? "Pilgrim" : "Pilgrims"}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              value={travelers}
              onChange={(e) => setTravelers(Number(e.target.value))}
              className="w-full accent-emerald-deep cursor-pointer"
              aria-label="Number of pilgrims"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer">
            <input
              type="checkbox"
              checked={railUpgrade}
              onChange={(e) => setRailUpgrade(e.target.checked)}
              className="h-4 w-4 accent-emerald-deep"
            />
            <span>Include Haramain High-Speed Rail transfer</span>
          </label>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-forest p-6 text-ivory space-y-5">
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-widest text-gold">
              Estimated Group Breakdown
            </div>
            <div className="font-serif text-xl font-semibold">
              {activePkg.name}
            </div>
            <p className="text-xs text-ivory/75">
              {activePkg.makkahHotel} · {activePkg.madinahHotel}
            </p>
          </div>

          <div className="space-y-2 border-y border-ivory/15 py-4 text-sm">
            <div className="flex justify-between text-ivory/80">
              <span>Est. Per Pilgrim ({roomSharing})</span>
              <span className="font-semibold text-ivory">
                {formatCurrency(estimate.perPerson, currency)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-gold-light">
              <span>Est. Group Total ({travelers})</span>
              <span>{formatCurrency(estimate.total, currency)}</span>
            </div>
          </div>

          <Button asChild variant="gold" className="w-full">
            <a href={`#inquiry`}>Lock In Inquiry for This Estimate</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
