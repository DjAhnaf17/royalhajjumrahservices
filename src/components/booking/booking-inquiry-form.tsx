"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import type { TravelPackageData } from "@/types";
import { useStoreContact } from "@/components/layout/store-contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface BookingInquiryFormProps {
  packages: TravelPackageData[];
  defaultPackageSlug?: string;
  defaultType?: "HAJJ" | "UMRAH" | "CUSTOM_PILGRIMAGE" | "VISA_ONLY";
}

export function BookingInquiryForm({
  packages,
  defaultPackageSlug,
  defaultType = "UMRAH",
}: BookingInquiryFormProps) {
  const siteConfig = useStoreContact();
  const matchedPkg = packages.find((p) => p.slug === defaultPackageSlug);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    whatsapp: "",
    departureCity: "",
    preferredTravelDate: "",
    travelerCount: 2,
    pilgrimageType: matchedPkg?.pilgrimageType ?? defaultType,
    packageId: matchedPkg?.id ?? "",
    additionalNotes: "",
    website: "", // Honeypot
  });

  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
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
          ...form,
          packageId: form.packageId || null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Unable to submit inquiry.");
        return;
      }

      setReferenceCode(data.referenceCode);
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Please try again.");
    }
  };

  if (status === "success") {
    const whatsappMsg = `Assalamu Alaikum! I submitted a ${form.pilgrimageType} inquiry (Reference: ${referenceCode}) from ${form.departureCity} for ${form.travelerCount} traveler(s).`;

    return (
      <div className="rounded-3xl border border-gold/40 bg-white p-8 sm:p-10 text-center shadow-lg space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-deep/10 text-emerald-deep">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="font-serif text-3xl font-bold text-forest">
          Inquiry Received Successfully
        </h3>
        <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
          Thank you, <strong>{form.fullName}</strong>. A confirmation has been
          queued for <strong>{form.email}</strong>, and our pilgrimage team will
          follow up shortly.
        </p>
        <div className="inline-block rounded-2xl border border-gold/40 bg-ivory px-6 py-3">
          <span className="text-xs uppercase tracking-wider text-muted-foreground">
            Booking Reference
          </span>
          <div className="font-mono text-xl font-bold text-emerald-deep">
            {referenceCode}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button asChild variant="gold" size="lg">
            <a
              href={siteConfig.getWhatsAppLink(whatsappMsg)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Continue on WhatsApp
            </a>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setStatus("idle");
              setReferenceCode("");
            }}
          >
            Submit Another Inquiry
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
          Dedicated Travel Desk
        </span>
        <h3 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
          Request a Hajj or Umrah Booking Consultation
        </h3>
        <p className="text-sm text-muted-foreground">
          Share your preferred dates and group size. No payment is charged upon
          inquiry.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      )}

      {/* Honeypot field hidden from users */}
      <input
        type="text"
        name="website"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="inq-fullName">Full Name</Label>
          <Input
            id="inq-fullName"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Your full name"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-email">Email Address</Label>
          <Input
            id="inq-email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-phone">Phone Number</Label>
          <Input
            id="inq-phone"
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98765 43210"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-whatsapp">WhatsApp Number</Label>
          <Input
            id="inq-whatsapp"
            type="tel"
            required
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            placeholder="+91 98765 43210"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-city">Departure City</Label>
          <Input
            id="inq-city"
            required
            value={form.departureCity}
            onChange={(e) =>
              setForm({ ...form, departureCity: e.target.value })
            }
            placeholder="e.g., Mumbai, New Delhi, Hyderabad"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-date">Preferred Travel Date</Label>
          <Input
            id="inq-date"
            type="date"
            required
            value={form.preferredTravelDate}
            onChange={(e) =>
              setForm({ ...form, preferredTravelDate: e.target.value })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-travelers">Number of Travelers</Label>
          <Input
            id="inq-travelers"
            type="number"
            min={1}
            max={50}
            required
            value={form.travelerCount}
            onChange={(e) =>
              setForm({ ...form, travelerCount: Number(e.target.value) || 1 })
            }
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inq-type">Pilgrimage Type</Label>
          <select
            id="inq-type"
            value={form.pilgrimageType}
            onChange={(e) =>
              setForm({
                ...form,
                pilgrimageType: e.target.value as
                  | "HAJJ"
                  | "UMRAH"
                  | "CUSTOM_PILGRIMAGE"
                  | "VISA_ONLY",
              })
            }
            className="flex h-11 w-full rounded-lg border border-input bg-white px-3.5 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <option value="UMRAH">Umrah Package</option>
            <option value="HAJJ">Hajj Package</option>
            <option value="CUSTOM_PILGRIMAGE">Customized Family Pilgrimage</option>
            <option value="VISA_ONLY">Visa &amp; Hotel Assistance</option>
          </select>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="inq-package">Preferred Package (Optional)</Label>
          <select
            id="inq-package"
            value={form.packageId}
            onChange={(e) => setForm({ ...form, packageId: e.target.value })}
            className="flex h-11 w-full rounded-lg border border-input bg-white px-3.5 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <option value="">Open to recommendations</option>
            {packages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.name} ({pkg.durationNights} Nights)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="inq-notes">
            Additional Requirements (Wheelchair access, room preference, elder
            care)
          </Label>
          <Textarea
            id="inq-notes"
            value={form.additionalNotes}
            onChange={(e) =>
              setForm({ ...form, additionalNotes: e.target.value })
            }
            placeholder="Share rooming needs, senior traveler support, or special itinerary requests..."
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <Button type="submit" size="lg" disabled={status === "submitting"}>
          <Send className="h-4 w-4" />
          {status === "submitting" ? "Submitting Inquiry..." : "Submit Inquiry"}
        </Button>

        <a
          href={siteConfig.getWhatsAppLink(
            "Assalamu Alaikum! I would like to discuss a Hajj or Umrah booking inquiry."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-deep hover:underline"
        >
          <WhatsAppIcon className="h-4 w-4 text-gold-dark" />
          Prefer WhatsApp? Chat directly
        </a>
      </div>
    </form>
  );
}
