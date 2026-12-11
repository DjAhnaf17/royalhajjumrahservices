"use client";

import React, { useState } from "react";
import { Ruler, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PinDeliveryEstimator() {
  const [pin, setPin] = useState("");
  const [result, setResult] = useState("");

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pin.replace(/\D/g, "");
    if (clean.length !== 6) {
      setResult("Please enter a valid 6-digit Indian PIN code.");
      return;
    }

    const metroPrefixes = ["11", "40", "50", "56", "60", "70", "38", "41"];
    const isMetro = metroPrefixes.some((p) => clean.startsWith(p));
    setResult(
      isMetro
        ? `Estimated delivery to ${clean}: 2–3 business days (Express dispatch eligible).`
        : `Estimated delivery to ${clean}: 3–5 business days across standard courier routes.`
    );
  };

  return (
    <div className="rounded-2xl border border-border bg-white p-5 space-y-3">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
        <Truck className="h-4 w-4 text-emerald-deep" />
        <span>Check Estimated Delivery</span>
      </div>
      <form onSubmit={handleCheck} className="flex gap-2">
        <Input
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="Enter 6-digit PIN (e.g. 400003)"
          maxLength={6}
          className="h-10"
          aria-label="Delivery PIN code"
        />
        <Button type="submit" variant="outline" size="sm" className="h-10 px-4">
          Check
        </Button>
      </form>
      {result && <p className="text-xs text-emerald-deep font-medium">{result}</p>}
    </div>
  );
}

export function IhramSizeGuide() {
  return (
    <div className="rounded-2xl border border-gold/35 bg-ivory/70 p-5 space-y-2.5 text-xs">
      <div className="flex items-center gap-2 font-semibold uppercase tracking-wider text-forest">
        <Ruler className="h-4 w-4 text-gold-dark" />
        <span>Sizing &amp; Fabric Guide</span>
      </div>
      <p className="text-muted-foreground leading-relaxed">
        Standard two-piece Ihram measures <strong>110 × 220 cm</strong> per
        sheet—ideal for heights up to 6&apos;1&quot;. Wash in cool water before
        packing; avoid scented detergents prior to Miqat.
      </p>
    </div>
  );
}
