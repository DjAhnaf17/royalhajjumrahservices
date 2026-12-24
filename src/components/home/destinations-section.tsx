"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, MapPin } from "lucide-react";
import { RevealOnScroll, TiltCard } from "@/components/animations/motion-primitives";
import { AmbientGoldenMotes } from "@/components/animations/royal-effects";
import { useGsapParallaxImages } from "@/components/animations/royal-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LandmarkInfo {
  name: string;
  gearTip: string;
}

interface DestinationItem {
  name: string;
  arabic: string;
  subtitle: string;
  image: string;
  description: string;
  landmarks: LandmarkInfo[];
  href: string;
  ctaLabel: string;
}

const DESTINATIONS: DestinationItem[] = [
  {
    name: "Makkah Mukarramah",
    arabic: "مَكَّةُ الْمُكَرَّمَة",
    subtitle: "Built for Tawaf, Sa'i & Arafat",
    image: "/images/hero/makkah-poster.jpg",
    description:
      "Warm desert air and expansive marble courtyards call for breathable combed-cotton Ihrams, secure waist belts, and clean shoe carry bags.",
    landmarks: [
      {
        name: "Masjid al-Haram",
        gearTip: "Dual-chamber breathable shoe sling bag keeps footwear organized at every gate.",
      },
      {
        name: "Holy Kaaba (Mataf)",
        gearTip: "650 GSM combed cotton Ihram stays cool and gentle on shoulders during 7 circuits.",
      },
      {
        name: "Mount Arafat",
        gearTip: "Insulated 1L hydration flask and laminated pocket Dua booklet for Wuquf.",
      },
      {
        name: "Mina",
        gearTip: "Hidden-zipper anti-theft belt protects passport, phone, and cards in camp.",
      },
    ],
    href: "/shop?category=ihram-clothing",
    ctaLabel: "Shop Makkah Essentials",
  },
  {
    name: "Madinah Munawwarah",
    arabic: "الْمَدِينَةُ الْمُنَوَّرَة",
    subtitle: "Comfort for Quiet Prayer & Ziyarat",
    image: "/images/hero/madinah-poster.jpg",
    description:
      "Spend peaceful hours beneath the shaded canopies of Al-Masjid an-Nabawi with orthopedic prayer mats, natural Tasbeeh, and pocket guides.",
    landmarks: [
      {
        name: "Al-Masjid an-Nabawi",
        gearTip: "Memory-foam velvet Sajjadah eases knee pressure during extended prayers.",
      },
      {
        name: "Green Dome",
        gearTip: "Handcrafted olive wood 99-bead Tasbeeh for serene Salawat and Dhikr.",
      },
      {
        name: "Quba Mosque",
        gearTip: "Compact sling bag and pocket prayer mat ready for morning Ziyarat.",
      },
      {
        name: "Mount Uhud",
        gearTip: "Insulated stainless travel flask keeps cool water close during daytime walks.",
      },
    ],
    href: "/shop?category=prayer-mats",
    ctaLabel: "Shop Madinah Essentials",
  },
];

export function DestinationsSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  useGsapParallaxImages(sectionRef);
  const [selectedLandmarks, setSelectedLandmarks] = useState<Record<string, number>>({
    "Makkah Mukarramah": 0,
    "Madinah Munawwarah": 0,
  });

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-forest py-20 lg:py-28 text-ivory"
    >
      <AmbientGoldenMotes />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="max-w-2xl mx-auto text-center lg:mx-0 lg:text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Makkah &amp; Madinah Gear
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
            Prepared for Makkah &amp; Madinah
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ivory/80">
            Select a landmark below to see which essentials suit that part of
            your journey.
          </p>
        </RevealOnScroll>

        <div className="mt-10 sm:mt-12 grid gap-6 sm:gap-8 lg:grid-cols-2">
          {DESTINATIONS.map((dest, idx) => {
            const activeIdx = selectedLandmarks[dest.name] ?? 0;
            const activeLandmark = dest.landmarks[activeIdx];

            return (
              <RevealOnScroll key={dest.name} delay={idx * 0.1}>
                <TiltCard maxTilt={3}>
                  <article className="royal-glass-dark group relative flex h-full flex-col overflow-hidden rounded-3xl shadow-2xl">
                    <div className="relative h-60 sm:h-80 w-full overflow-hidden">
                      <Image
                        src={dest.image}
                        alt={dest.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="gsap-parallax-img object-cover will-change-transform"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/35 to-transparent" />
                      <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between">
                        <div>
                          <p
                            lang="ar"
                            dir="rtl"
                            className="font-arabic text-2xl text-gold-light"
                          >
                            {dest.arabic}
                          </p>
                          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-ivory">
                            {dest.name}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-8 space-y-6">
                      <div className="space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                          {dest.subtitle}
                        </p>
                        <p className="text-sm sm:text-base leading-relaxed text-ivory/85">
                          {dest.description}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="text-xs font-medium uppercase tracking-wider text-ivory/65">
                          Gear Recommendations by Landmark
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {dest.landmarks.map((landmark, lIdx) => {
                            const selected = lIdx === activeIdx;
                            return (
                              <button
                                key={landmark.name}
                                type="button"
                                onClick={() =>
                                  setSelectedLandmarks((prev) => ({
                                    ...prev,
                                    [dest.name]: lIdx,
                                  }))
                                }
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                                  selected
                                    ? "bg-gold text-charcoal shadow-xs"
                                    : "border border-gold/30 bg-forest/70 text-ivory/90 hover:border-gold"
                                )}
                              >
                                <MapPin
                                  className={cn(
                                    "h-3 w-3",
                                    selected ? "text-charcoal" : "text-gold"
                                  )}
                                />
                                {landmark.name}
                              </button>
                            );
                          })}
                        </div>

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activeLandmark.name}
                            initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                            transition={{ duration: 0.2 }}
                            className="rounded-2xl border border-gold/25 bg-forest/70 p-4 text-xs leading-relaxed text-ivory/85"
                          >
                            <strong className="text-gold-light">
                              {activeLandmark.name}:
                            </strong>{" "}
                            {activeLandmark.gearTip}
                          </motion.div>
                        </AnimatePresence>
                      </div>

                      <div className="pt-1">
                        <Button asChild variant="gold">
                          <Link href={dest.href}>
                            {dest.ctaLabel}
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </article>
                </TiltCard>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
