"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowRight, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AmbientGoldenMotes,
  ArabesqueDivider,
  RoyalGlassCard,
} from "@/components/animations/royal-effects";
import { cn } from "@/lib/utils";

interface Scene {
  id: string;
  label: string;
  arabicLabel: string;
  locationNote: string;
  imageSrc: string;
  alt: string;
  /** Attribution required by the image licence (see public/MEDIA_LICENSES.md). */
  credit: string;
}

/** 4K (3840px) stills; next/image serves smaller AVIF/WebP sizes per device. */
const HERO_SCENES: Scene[] = [
  {
    id: "makkah",
    label: "Makkah",
    arabicLabel: "مَكَّةُ",
    locationNote: "Masjid al-Haram · Makkah",
    imageSrc: "/images/hero/makkah-4k.jpg",
    alt: "Pilgrims surrounding the Holy Kaaba in Masjid al-Haram, Makkah Mukarramah",
    credit: "Photo: GusJuned · CC BY-SA 3.0",
  },
  {
    id: "madinah",
    label: "Madinah",
    arabicLabel: "الْمَدِينَةُ",
    locationNote: "Al-Masjid an-Nabawi · Madinah",
    imageSrc: "/images/hero/madinah-4k.jpg",
    alt: "The Green Dome and minarets of Al-Masjid an-Nabawi in Madinah Munawwarah",
    credit: "Photo: TheHadiRahim · CC0",
  },
  {
    id: "tawaf",
    label: "Tawaf",
    arabicLabel: "الطَّوَاف",
    locationNote: "Mataf Courtyard · Masjid al-Haram",
    imageSrc: "/images/hero/tawaf-4k.jpg",
    alt: "Pilgrims in Ihram performing Tawaf around the Holy Kaaba",
    credit: "Photo: Saudi Press Agency · CC BY-SA 4.0",
  },
];

export function CinematicHero() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  const activeScene = HERO_SCENES[activeSceneIndex];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSceneIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, 9000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative -mt-20 pt-24 sm:pt-28 flex min-h-[calc(100vh-36px)] w-full flex-col justify-between overflow-hidden bg-forest text-ivory"
      aria-label="Makkah and Madinah hero images"
    >
      {/* Full-Bleed 4K Image Background (cross-fades between scenes) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeScene.id}
          initial={prefersReducedMotion ? false : { opacity: 0.25 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0.25 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={prefersReducedMotion ? undefined : { scale: bgScale }}
          className="absolute inset-0 z-0 will-change-transform"
        >
          <Image
            src={activeScene.imageSrc}
            alt={activeScene.alt}
            fill
            priority={activeSceneIndex === 0}
            quality={85}
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>

      {/* Atmospheric Contrast Vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 bg-gradient-to-b from-forest/70 via-forest/45 to-forest/88"
      />
      <AmbientGoldenMotes className="z-10" />

      {/* Centered High-Contrast Royal Typography */}
      <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-8 text-center sm:px-6">
        <motion.div
          style={prefersReducedMotion ? undefined : { y: contentY }}
          className="space-y-5 w-full"
        >
          <RoyalGlassCard
            dark
            className="mx-auto inline-flex flex-col items-center gap-1 px-6 py-3"
          >
            <p
              lang="ar"
              dir="rtl"
              className="font-arabic text-2xl sm:text-4xl text-gold-light leading-relaxed"
            >
              لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ
            </p>
            <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] text-ivory/90">
              {activeScene.locationNote}
            </span>
          </RoyalGlassCard>

          <h1 className="font-serif text-3xl font-bold leading-[1.1] tracking-tight text-ivory sm:text-5xl lg:text-6xl drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
            Pilgrimage Essentials for{" "}
            <span className="text-gold-light">Makkah &amp; Madinah.</span>
          </h1>

          <ArabesqueDivider dark className="max-w-xs mx-auto" />

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-ivory/95 sm:text-base drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
            Pure combed cotton Ihram sets, cushioned prayer mats, anti-theft
            travel belts, and ready-to-pack Hajj and Umrah kits.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4 pt-1">
            <Button
              asChild
              variant="gold"
              size="lg"
              className="w-full sm:w-auto shadow-xl"
            >
              <Link href="/shop">
                <ShoppingBag className="h-4 w-4" />
                Shop Essentials
              </Link>
            </Button>
            <Button
              asChild
              variant="outlineLight"
              size="lg"
              className="w-full sm:w-auto"
            >
              <a href="#custom-box">
                Build Custom Kit
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Slim Bottom City Switcher Dock */}
      <div className="relative z-20 mx-auto mb-5 sm:mb-7 w-full max-w-3xl px-3 sm:px-6">
        <RoyalGlassCard
          dark
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-2xl sm:rounded-full p-2.5 sm:px-5 sm:py-2"
        >
          <div
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 flex-1"
            role="tablist"
            aria-label="Select hero scene"
          >
            {HERO_SCENES.map((scene, idx) => {
              const selected = idx === activeSceneIndex;
              return (
                <button
                  key={scene.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveSceneIndex(idx)}
                  className={cn(
                    "relative flex items-center justify-center gap-1.5 rounded-xl sm:rounded-full px-3 py-2 sm:py-1.5 text-xs font-medium transition-all cursor-pointer",
                    selected
                      ? "bg-gold text-charcoal shadow-sm font-semibold"
                      : "text-ivory/90 bg-white/5 sm:bg-transparent hover:bg-white/10"
                  )}
                >
                  <span>{scene.label}</span>
                  <span lang="ar" className="font-arabic text-sm opacity-90">
                    {scene.arabicLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <a
            href="#welcome"
            className="hidden sm:inline-flex h-8 items-center gap-1 rounded-full border border-ivory/25 bg-white/5 px-3 text-xs font-medium text-ivory/90 hover:border-gold hover:text-gold"
          >
            <span>Scroll</span>
            <ArrowDown className="h-3 w-3" />
          </a>
        </RoyalGlassCard>
      </div>

      <p className="pointer-events-none absolute bottom-1 right-3 z-20 text-[10px] text-ivory/55">
        {activeScene.credit}
      </p>
    </section>
  );
}
