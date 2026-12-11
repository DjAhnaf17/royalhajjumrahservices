import React from "react";
import {
  Award,
  CheckCircle2,
  Gift,
  Headset,
  ShieldCheck,
  Truck,
} from "lucide-react";
import {
  RevealOnScroll,
  StaggerGrid,
  StaggerItem,
} from "@/components/animations/motion-primitives";
import { RoyalGlassCard } from "@/components/animations/royal-effects";

const PILLARS = [
  {
    icon: Award,
    title: "650 GSM Combed Cotton",
    description:
      "Pure breathable natural cotton Ihram garments selected specifically for Makkah warmth and extended walking.",
  },
  {
    icon: CheckCircle2,
    title: "Ihram-Compliant Care",
    description:
      "Fragrance-free soaps, zero-snag hidden waist belts, and soft non-irritating seams for peace of mind.",
  },
  {
    icon: Truck,
    title: "Fast India-Wide Dispatch",
    description:
      "Orders ship within 24–48 business hours with complimentary delivery above ₹2,499 across major Indian cities.",
  },
  {
    icon: ShieldCheck,
    title: "Encrypted Razorpay Checkout",
    description:
      "Pay securely via UPI, cards, NetBanking, or Pay on Delivery with server-verified pricing.",
  },
  {
    icon: Gift,
    title: "Royal Gift Packaging",
    description:
      "Optional complimentary velvet gift wrapping and personalized Dua cards for departing loved ones.",
  },
  {
    icon: Headset,
    title: "WhatsApp Store Concierge",
    description:
      "Friendly sizing guidance, bulk family kit quotes, and real-time order assistance via WhatsApp and email.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="bg-beige-soft/55 py-20 lg:py-28 border-y border-border/70 islamic-lattice-bg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Craft &amp; Reliability
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest sm:text-4xl">
            Why Pilgrims Shop Royal Hajj &amp; Umrah
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Every textile, belt, and prayer essential is tested for comfort,
            durability, and effortless packing.
          </p>
        </RevealOnScroll>

        <StaggerGrid className="mt-10 sm:mt-12 grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <StaggerItem key={pillar.title}>
                <RoyalGlassCard className="h-full p-5 sm:p-7 text-center sm:text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <div className="mx-auto sm:mx-0 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-deep/10 text-emerald-deep">
                    <Icon className="h-6 w-6 text-emerald-deep" />
                  </div>
                  <h3 className="mt-4 sm:mt-5 font-serif text-lg sm:text-xl font-semibold text-forest">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 sm:mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {pillar.description}
                  </p>
                </RoyalGlassCard>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
