"use client";

import React, { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

interface TrackedInquiry {
  referenceCode: string;
  pilgrimageType: string;
  departureCity: string;
  preferredTravelDate: string;
  travelerCount: number;
  status: string;
  packageName: string | null;
}

interface TrackedOrder {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  trackingNumber: string | null;
  trackingUrl?:string|null; courier?:string|null;
  totalAmount: number;
  items: { productName: string; quantity: number; lineTotal: number }[];
}

export function InquiryTracker() {
  const [mode, setMode] = useState<"inquiry" | "order">("inquiry");
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [inquiryResult, setInquiryResult] = useState<TrackedInquiry | null>(
    null,
  );
  const [orderResult, setOrderResult] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInquiryResult(null);
    setOrderResult(null);

    try {
      const endpoint =
        mode === "inquiry"
          ? `/api/inquiries?reference=${encodeURIComponent(
              reference.trim(),
            )}&email=${encodeURIComponent(email.trim())}`
          : "/api/orders/track";
      const res = await fetch(
        endpoint,
        mode === "inquiry"
          ? undefined
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderNumber: reference, email }),
            },
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to find matching record.");
      } else if (mode === "inquiry") {
        setInquiryResult(data);
      } else {
        setOrderResult(data);
      }
    } catch {
      setError("Network error while checking status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-white p-7 shadow-sm space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-forest">
          Track Booking or Order
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Check live status for Hajj/Umrah inquiries or store orders.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-ivory p-1 border border-border">
        <button
          type="button"
          onClick={() => {
            setMode("inquiry");
            setError("");
          }}
          className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
            mode === "inquiry"
              ? "bg-emerald-deep text-ivory"
              : "text-forest hover:bg-white"
          }`}
        >
          Booking Inquiry
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("order");
            setError("");
          }}
          className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
            mode === "order"
              ? "bg-emerald-deep text-ivory"
              : "text-forest hover:bg-white"
          }`}
        >
          Store Order
        </button>
      </div>

      <form onSubmit={handleTrack} className="space-y-3">
        <div className="space-y-1">
          <Label htmlFor="track-ref">
            {mode === "inquiry" ? "Inquiry Reference" : "Order Number"}
          </Label>
          <Input
            id="track-ref"
            required
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder={
              mode === "inquiry" ? "INQ-261211-XXXXX" : "RHU-261211-XXXXX"
            }
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="track-email">Email Address</Label>
          <Input
            id="track-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          className="w-full"
          disabled={loading}
        >
          <Search className="h-4 w-4" />
          {loading ? "Checking..." : "Check Status"}
        </Button>
      </form>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {inquiryResult && (
        <div className="rounded-xl border border-gold/40 bg-ivory p-4 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-forest">
              {inquiryResult.referenceCode}
            </span>
            <Badge variant="gold">{inquiryResult.status}</Badge>
          </div>
          <div>
            <strong>Type:</strong> {inquiryResult.pilgrimageType}
          </div>
          {inquiryResult.packageName && (
            <div>
              <strong>Package:</strong> {inquiryResult.packageName}
            </div>
          )}
          <div>
            <strong>Departure:</strong> {inquiryResult.departureCity} ·{" "}
            {inquiryResult.travelerCount} traveler(s)
          </div>
        </div>
      )}

      {orderResult && (
        <div className="rounded-xl border border-gold/40 bg-ivory p-4 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-forest">
              {orderResult.orderNumber}
            </span>
            <Badge variant="gold">{orderResult.status}</Badge>
          </div>
          <div>
            <strong>Payment:</strong> {orderResult.paymentStatus} ·{" "}
            <strong>Total:</strong> {formatCurrency(orderResult.totalAmount)}
          </div>
          {orderResult.trackingUrl?.startsWith("https://")&&<a href={orderResult.trackingUrl} className="underline">Track delivery ↗</a>}
          {orderResult.trackingNumber && (
            <div>
              <strong>Courier Tracking:</strong> {orderResult.courier} {orderResult.trackingNumber}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
