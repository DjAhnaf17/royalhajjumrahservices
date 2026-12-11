"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, BookOpen, CheckCircle2, Compass } from "lucide-react";
import { RevealOnScroll } from "@/components/animations/motion-primitives";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Miqat & Niyyah",
    subtitle: "Entering the Sacred State",
    arabic: "لَبَّيْكَ اللَّهُمَّ عُمْرَةً",
    transliteration: "Labbayka Allahumma 'Umratan",
    meaning: "Here I am, O Allah, intending to perform Umrah.",
    guidance:
      "Before crossing the designated Miqat boundary, bathe, wear your clean fragrance-free Ihram garments, and make your sincere intention.",
    checklist: [
      "Two-piece breathable combed cotton Ihram",
      "Fragrance-free travel soap & unscented hygiene kit",
      "Secure anti-theft Ihram waist belt for passport & phone",
    ],
    shopHref: "/shop?category=ihram-clothing",
    shopLabel: "Shop Ihram & Belts",
  },
  {
    step: "02",
    title: "Tawaf al-Qudum",
    subtitle: "Seven Circuits Around the Kaaba",
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً",
    transliteration:
      "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan",
    meaning:
      "Our Lord, grant us good in this world and good in the Hereafter.",
    guidance:
      "Begin at the Black Stone line (Hajar al-Aswad) with calm focus. Keep shoes stored cleanly in a breathable sling bag so your hands remain free for dua.",
    checklist: [
      "Lightweight dual-chamber shoe & essentials sling bag",
      "Laminated waterproof Manasik pocket Dua guide",
      "Olive wood or digital Tasbeeh for circuit counting",
    ],
    shopHref: "/shop?category=travel-bags",
    shopLabel: "Shop Tawaf Bags & Guides",
  },
  {
    step: "03",
    title: "Prayer at Maqam Ibrahim",
    subtitle: "Two Rak'ahs & Zamzam Hydration",
    arabic: "وَاتَّخِذُوا مِنْ مَقَامِ إِبْرَاهِيمَ مُصَلًّى",
    transliteration: "Wattakhidhu min maqami Ibrahima musalla",
    meaning: "And take the standing place of Ibrahim as a place of prayer.",
    guidance:
      "After completing seven circuits, offer two short Rak'ahs behind Maqam Ibrahim where space permits and hydrate generously with Zamzam water.",
    checklist: [
      "Insulated stainless steel hydration travel flask",
      "Compact pocket travel prayer mat",
      "Breathable spare cotton prayer cap",
    ],
    shopHref: "/shop?category=zamzam-accessories",
    shopLabel: "Shop Hydration Flasks",
  },
  {
    step: "04",
    title: "Sa'i (Safa & Marwa)",
    subtitle: "Walking Between the Two Hills",
    arabic: "إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ",
    transliteration: "Innas-Safa wal-Marwata min sha'a'irillah",
    meaning: "Indeed, As-Safa and Al-Marwah are among the symbols of Allah.",
    guidance:
      "Walk seven laps totaling roughly 3.15 km inside the shaded Mas'a gallery, remembering the perseverance of Hajar (peace be upon her).",
    checklist: [
      "Supportive sandals designed for marble floors",
      "Lightweight waist pouch for hydration & small essentials",
      "Pocket Dua booklet for personal supplications",
    ],
    shopHref: "/shop?category=travel-kits",
    shopLabel: "Shop Departure Kits",
  },
  {
    step: "05",
    title: "Madinah & Ziyarat",
    subtitle: "Serenity at Al-Masjid an-Nabawi",
    arabic: "الصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا رَسُولَ اللَّهِ",
    transliteration: "As-salatu was-salamu 'alayka ya Rasulallah",
    meaning: "Peace and blessings be upon you, O Messenger of Allah.",
    guidance:
      "Arrive in Madinah Munawwarah for peaceful prayers beneath the Green Dome, Nusuk-scheduled Rawdah visits, and guided Ziyarat to Quba Mosque and Mount Uhud.",
    checklist: [
      "Plush orthopedic memory-foam velvet Sajjadah",
      "Handcrafted olive wood 99-bead Tasbeeh",
      "Guided Ziyarat itinerary & hotel transfers",
    ],
    shopHref: "/shop?category=prayer-mats",
    shopLabel: "Shop Madinah Sajjadahs",
  },
];

export function PilgrimageJourneySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const active = JOURNEY_STEPS[activeIndex];

  return (
    <section className="bg-white py-20 lg:py-28 border-t border-border/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Interactive Ritual Companion
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest sm:text-4xl">
            Step-by-Step Sacred Journey Guide
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground">
            Walk through each milestone of Umrah and Hajj preparation with
            authentic supplications and practical packing readiness.
          </p>
        </RevealOnScroll>

        {/* Stepper Bar */}
        <div
          className="mt-8 sm:mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
          role="tablist"
          aria-label="Pilgrimage steps"
        >
          {JOURNEY_STEPS.map((item, idx) => {
            const selected = idx === activeIndex;
            return (
              <motion.button
                key={item.step}
                type="button"
                role="tab"
                aria-selected={selected}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "relative flex flex-col items-start rounded-2xl border p-3.5 sm:p-4 text-left transition-colors cursor-pointer last:col-span-2 sm:last:col-span-1",
                  selected
                    ? "border-emerald-deep bg-emerald-deep text-ivory shadow-md"
                    : "border-border bg-ivory/70 text-forest hover:border-gold hover:bg-white"
                )}
              >
                <span
                  className={cn(
                    "font-mono text-xs font-bold",
                    selected ? "text-gold-light" : "text-gold-dark"
                  )}
                >
                  STEP {item.step}
                </span>
                <span className="mt-1 font-serif text-base font-semibold">
                  {item.title}
                </span>
                <span
                  className={cn(
                    "mt-0.5 text-[11px] line-clamp-1",
                    selected ? "text-ivory/80" : "text-muted-foreground"
                  )}
                >
                  {item.subtitle}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Active Step Detail Card */}
        <div className="mt-8 rounded-3xl border border-gold/35 bg-ivory/65 p-6 sm:p-10 shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.step}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid gap-8 lg:grid-cols-12 items-center"
            >
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-deep">
                  <Compass className="h-4 w-4 text-gold-dark" />
                  <span>
                    Stage {active.step} · {active.subtitle}
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-forest">
                  {active.title}
                </h3>

                <div className="rounded-2xl border border-gold/30 bg-white p-5 space-y-2">
                  <p
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-2xl sm:text-3xl text-emerald-deep leading-relaxed"
                  >
                    {active.arabic}
                  </p>
                  <p className="text-xs font-semibold italic text-gold-dark">
                    {active.transliteration}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    &ldquo;{active.meaning}&rdquo;
                  </p>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-charcoal/85">
                  {active.guidance}
                </p>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-border bg-white p-6 space-y-5 shadow-2xs">
                <div className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
                  <BookOpen className="h-4 w-4 text-gold-dark" />
                  <span>Recommended Gear for This Stage</span>
                </div>

                <ul className="space-y-3">
                  {active.checklist.map((entry) => (
                    <li
                      key={entry}
                      className="flex items-start gap-2.5 text-sm text-charcoal/85"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-deep mt-0.5 shrink-0" />
                      <span>{entry}</span>
                    </li>
                  ))}
                </ul>

                <Button asChild className="w-full">
                  <Link href={active.shopHref}>
                    {active.shopLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
