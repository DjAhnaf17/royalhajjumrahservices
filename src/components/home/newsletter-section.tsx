"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RevealOnScroll } from "@/components/animations/motion-primitives";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "homepage" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe right now.");
        return;
      }
      setStatus("success");
      setMessage(
        data.message ||
          "Thank you for subscribing to our pilgrimage & store updates."
      );
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again shortly.");
    }
  };

  return (
    <section className="bg-emerald-deep py-20 text-ivory">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="rounded-3xl border border-gold/30 bg-forest/70 p-8 sm:p-12 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold/20 text-gold">
            <Mail className="h-5 w-5" />
          </div>
          <h2 className="mt-5 font-serif text-3xl font-bold sm:text-4xl">
            Receive Restock Alerts &amp; Packing Guides
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-ivory/80">
            Get notified when handcrafted Ihram sets, memory-foam Sajjadahs,
            and seasonal departure gift bundles arrive in stock.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
          >
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
              className="h-12 bg-ivory text-charcoal border-gold/30"
            />
            <Button
              type="submit"
              variant="gold"
              size="lg"
              disabled={status === "submitting"}
              className="h-12 shrink-0"
            >
              {status === "submitting" ? "Subscribing..." : "Subscribe"}
            </Button>
          </form>

          {status === "success" && (
            <div className="mt-4 inline-flex items-center gap-2 text-sm text-gold-light">
              <CheckCircle2 className="h-4 w-4" />
              <span>{message}</span>
            </div>
          )}
          {status === "error" && (
            <p className="mt-4 text-sm text-red-300">{message}</p>
          )}
        </RevealOnScroll>
      </div>
    </section>
  );
}
