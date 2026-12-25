"use client";

import React, { useState } from "react";
import { CheckCircle2, PackagePlus } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { useStoreContact } from "@/components/layout/store-contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function BulkOrderForm() {
  const siteConfig = useStoreContact();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    kitCount: 10,
    neededByDate: "",
    notes: "",
    website: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [referenceCode, setReferenceCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          whatsapp: form.phone,
          departureCity: form.city,
          preferredTravelDate: form.neededByDate,
          travelerCount: form.kitCount,
          pilgrimageType: "CUSTOM_PILGRIMAGE",
          additionalNotes: `[Bulk/Custom Store Kit Request — ${form.kitCount} kits] ${form.notes}`,
          website: form.website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Unable to submit request.");
        return;
      }
      setReferenceCode(data.referenceCode);
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Please retry.");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-gold/40 bg-white p-8 sm:p-10 text-center shadow-lg space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-deep/10 text-emerald-deep">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="font-serif text-3xl font-bold text-forest">
          Custom Kit Request Received
        </h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Reference <strong className="font-mono text-forest">{referenceCode}</strong>{" "}
          is saved. Our store team will prepare a tailored wholesale/family quote.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="gold">
            <a
              href={siteConfig.getWhatsAppLink(
                `Assalamu Alaikum! Following up on custom kit request ${referenceCode} for ${form.kitCount} kits.`
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </Button>
          <Button variant="outline" onClick={() => setStatus("idle")}>
            New Request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-border bg-white p-6 sm:p-10 shadow-lg space-y-6"
    >
      <div className="space-y-1.5">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
          Wholesale &amp; Family Gifting
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Request Custom Bulk Kits or Gift Boxes
        </h2>
        <p className="text-sm text-muted-foreground">
          Ordering Ihrams, prayer mats, or departure gift boxes for a family
          group or community? Share your quantity below.
        </p>
      </div>

      {errorMessage && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      <input
        type="text"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="bulk-name">Full Name</Label>
          <Input
            id="bulk-name"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Your full name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bulk-email">Email Address</Label>
          <Input
            id="bulk-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bulk-phone">Phone / WhatsApp</Label>
          <Input
            id="bulk-phone"
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98765 43210"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bulk-city">Delivery City</Label>
          <Input
            id="bulk-city"
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="Mumbai / Delhi / Hyderabad"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bulk-count">Estimated Kit Quantity</Label>
          <Input
            id="bulk-count"
            type="number"
            min={1}
            max={50}
            required
            value={form.kitCount}
            onChange={(e) =>
              setForm({ ...form, kitCount: Number(e.target.value) || 1 })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bulk-date">Needed By Date</Label>
          <Input
            id="bulk-date"
            type="date"
            required
            value={form.neededByDate}
            onChange={(e) =>
              setForm({ ...form, neededByDate: e.target.value })
            }
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="bulk-notes">Items &amp; Customization Notes</Label>
          <Textarea
            id="bulk-notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Specify Ihram sets, prayer mats, tasbeehs, or custom gift cards..."
          />
        </div>
      </div>

      <Button type="submit" size="lg" disabled={status === "submitting"}>
        <PackagePlus className="h-4 w-4" />
        {status === "submitting" ? "Submitting..." : "Submit Store Request"}
      </Button>
    </form>
  );
}
