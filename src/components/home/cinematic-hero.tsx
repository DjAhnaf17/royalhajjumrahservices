"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { preload } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, ShoppingBag } from "lucide-react";
import { useStoreContact } from "@/components/layout/store-contact";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import {
  AnimeBadgeFrame,
  AnimeGoldMotes,
  MagneticHover,
  useGsapHeroChoreography,
} from "@/components/animations/royal-motion";
import { cn } from "@/lib/utils";
import {
  HERO_IMAGE_WIDTHS,
  HERO_IMAGES,
  type HeroImageName,
} from "@/components/home/hero-images.generated";

interface Scene {
  id: string;
  label: string;
  arabicLabel: string;
  locationNote: string;
  image: HeroImageName;
  alt: string;
}

const HERO_SCENES: Scene[] = [
  {
    id: "makkah",
    label: "Makkah",
    arabicLabel: "مَكَّةُ",
    locationNote: "MASJID AL-HARAM • MAKKAH",
    image: "makkah",
    alt: "Pilgrims surrounding the Holy Kaaba in Masjid al-Haram, Makkah Mukarramah",
  },
  {
    id: "madinah",
    label: "Madinah",
    arabicLabel: "الْمَدِينَةُ",
    locationNote: "AL-MASJID AN-NABAWI • MADINAH",
    image: "madinah",
    alt: "The Green Dome and minarets of Al-Masjid an-Nabawi in Madinah Munawwarah",
  },
  {
    id: "tawaf",
    label: "Tawaf",
    arabicLabel: "الطَّوَاف",
    locationNote: "MATAF COURTYARD • MAKKAH",
    image: "tawaf",
    alt: "Pilgrims in Ihram performing Tawaf around the Holy Kaaba",
  },
];

const HERO_SIZES = "100vw";

function heroSrcSet(name: HeroImageName, format: "avif" | "webp") {
  return HERO_IMAGE_WIDTHS.map(
    (w) => `/images/hero/optimized/${name}-${w}.${format} ${w}w`
  ).join(", ");
}

function HeroPicture({ scene, priority }: { scene: Scene; priority: boolean }) {
  const img = HERO_IMAGES[scene.image];
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={heroSrcSet(scene.image, "avif")}
        sizes={HERO_SIZES}
      />
      <source
        type="image/webp"
        srcSet={heroSrcSet(scene.image, "webp")}
        sizes={HERO_SIZES}
      />
      <img
        src={`/images/hero/optimized/${scene.image}-1600.webp`}
        alt={scene.alt}
        width={img.width}
        height={img.height}
        decoding="async"
        loading="eager"
        fetchPriority={priority ? "high" : "low"}
        className="absolute inset-0 h-full w-full object-cover object-center"
        style={{
          backgroundImage: `url(${img.blurDataURL})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
    </picture>
  );
}

function SceneMiniIcon({ id }: { id: string }) {
  if (id === "madinah") {
    return (
      <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
        <path d="M9 2.5V4.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M4.5 11.5C4.5 7.5 6.5 5 9 5C11.5 5 13.5 7.5 13.5 11.5Z" fill="currentColor" fillOpacity="0.85" />
        <rect x="3" y="11.5" width="12" height="4" rx="0.8" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
      <rect x="3.5" y="4" width="11" height="10.5" rx="1.2" stroke="currentColor" strokeWidth="1.3" fill="currentColor" fillOpacity="0.18" />
      <path d="M3.5 7.5H14.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function CinematicHero({headline}:{headline?:string}) {
  const siteConfig = useStoreContact();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const contentLayerRef = useRef<HTMLDivElement | null>(null);

  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [loadRemainingScenes, setLoadRemainingScenes] = useState(false);

  // GSAP ScrollTrigger parallax + staggered GPU-composited entrance
  useGsapHeroChoreography({
    sectionRef,
    bgLayerRef,
    contentLayerRef,
  });

  useEffect(() => {
    const enable = () => setLoadRemainingScenes(true);
    if (document.readyState === "complete") {
      const t = window.setTimeout(enable, 0);
      return () => window.clearTimeout(t);
    }
    window.addEventListener("load", enable, { once: true });
    return () => window.removeEventListener("load", enable);
  }, []);

  preload(`/images/hero/optimized/${HERO_SCENES[0].image}-1600.avif`, {
    as: "image",
    type: "image/avif",
    imageSrcSet: heroSrcSet(HERO_SCENES[0].image, "avif"),
    imageSizes: HERO_SIZES,
    fetchPriority: "high",
  });

  const activeScene = HERO_SCENES[activeSceneIndex];

  useEffect(() => {
    if (!loadRemainingScenes) return;
    const timer = setInterval(() => {
      setActiveSceneIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [loadRemainingScenes]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative -mt-[86px] lg:-mt-[106px] flex min-h-[min(100vh-36px,840px)] w-full flex-col justify-between overflow-hidden bg-[#0D0B09] pt-24 sm:pt-28 lg:pt-32 text-ivory"
      aria-label="Makkah and Madinah hero showcase"
    >
      {/* GSAP-Parallax Background Scenes */}
      <div
        ref={bgLayerRef}
        className="absolute inset-0 z-0 will-change-transform"
      >
        {HERO_SCENES.map((scene, idx) => {
          if (idx !== 0 && !loadRemainingScenes) return null;
          const isActive = idx === activeSceneIndex;
          return (
            <div
              key={scene.id}
              aria-hidden={!isActive}
              className="absolute inset-0 overflow-hidden transition-opacity duration-[1100ms] ease-out will-change-[opacity]"
              style={{ opacity: isActive ? 1 : 0 }}
            >
              <div
                key={isActive ? `kb-${scene.id}-${activeSceneIndex}` : scene.id}
                className={cn(
                  "absolute inset-0",
                  isActive && !prefersReducedMotion && "royal-ken-burns"
                )}
              >
                <HeroPicture scene={scene} priority={idx === 0} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Low-Key Obsidian → Espresso Radial & Vertical Grading Overlays */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 50% 44%, rgba(36,26,19,0.28) 0%, rgba(13,11,9,0.68) 65%, rgba(13,11,9,0.92) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-b from-[#0D0B09]/72 via-transparent to-[#0D0B09]/92"
      />
      {/* Warm Ambient Golden Core Glow behind Calligraphy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] z-10 h-[360px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4AF37]/10 blur-3xl"
      />

      {/* Anime.js Floating Gold Dust Motes */}
      <AnimeGoldMotes className="z-10" />

      {/* Centered High-Contrast Royal Typography */}
      <div
        ref={contentLayerRef}
        className="relative z-20 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-10 text-center sm:px-6 will-change-transform"
      >
        <div className="flex w-full flex-col items-center space-y-5 sm:space-y-6">
          {/* Ornate Gold-Framed Talbiyah Badge (Anime.js stroke-draw frame) */}
          <div className="gsap-hero-item relative inline-flex flex-col items-center px-7 py-3.5 sm:px-10 sm:py-4 rounded-2xl bg-[#1A120D]/80 shadow-[0_18px_48px_-14px_rgba(0,0,0,0.8)] backdrop-blur-md">
            <AnimeBadgeFrame />
            <p
              lang="ar"
              dir="rtl"
              className="font-arabic relative z-10 text-2xl sm:text-[38px] leading-[1.35] text-champagne drop-shadow-[0_2px_12px_rgba(212,175,55,0.28)]"
            >
              لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ
            </p>
            <span className="relative z-10 mt-1 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-sand">
              {activeScene.locationNote}
            </span>
          </div>

          {/* Regal Serif Headline */}
          <h1 className="gsap-hero-item royal-hero-headline font-serif text-[34px] font-bold leading-[1.08] tracking-[-0.015em] sm:text-[50px] lg:text-[60px] drop-shadow-[0_6px_26px_rgba(0,0,0,0.72)]">
            {headline||<>Pilgrimage Essentials for<br/>Makkah &amp; Madinah.</>}
          </h1>

          {/* Refined Subtitle */}
          <p className="gsap-hero-item mx-auto max-w-xl text-sm leading-relaxed text-sand sm:text-[16px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.72)]">
            Pure combed cotton Ihram sets, cushioned prayer mats, anti-theft
            travel belts, and ready-to-pack Hajj and Umrah kits.
          </p>

          {/* CTA Pill Group */}
          <div className="gsap-hero-item flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-5 pt-1 w-full sm:w-auto">
            <MagneticHover className="w-full sm:w-auto">
              <Button
                asChild
                size="lg"
                className="royal-btn-sheen h-12 w-full sm:w-auto rounded-full bg-gradient-to-r from-[#E6C86E] via-[#D4AF37] to-[#C89D28] px-8 text-sm font-bold text-[#0D0B09] shadow-[0_14px_34px_-10px_rgba(212,175,55,0.55)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
              >
                <Link href="/shop">
                  <ShoppingBag className="h-4 w-4" />
                  Shop Essentials
                </Link>
              </Button>
            </MagneticHover>

            <MagneticHover className="w-full sm:w-auto">
              <Button
                asChild
                variant="outlineLight"
                size="lg"
                className="h-12 w-full sm:w-auto rounded-full border-gold/65 bg-[#1A120D]/70 px-8 text-sm font-semibold text-ivory backdrop-blur-md transition-all duration-200 hover:border-champagne hover:bg-[#241A13]/90 hover:text-champagne active:scale-[0.98]"
              >
                <a href="#custom-box">
                  Build Custom Kit
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </MagneticHover>
          </div>
        </div>
      </div>

      {/* Bottom Floating Bar: WhatsApp | Segmented Scene Dock | Scroll */}
      <div className="gsap-hero-item relative z-20 mx-auto mb-5 sm:mb-7 flex w-full max-w-[1400px] items-center justify-between gap-3 px-3 sm:px-6">
        {/* Left: WhatsApp Icon Button */}
        <a
          href={siteConfig.getWhatsAppLink(
            "Assalamu Alaikum! I need assistance from Royal Hajj & Umrah Collections."
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Royal Hajj & Umrah on WhatsApp"
          title="Chat on WhatsApp"
          className="hidden md:inline-flex h-11 w-11 items-center justify-center rounded-full border border-gold/45 bg-[#1A120D]/85 text-[#25D366] shadow-[0_12px_30px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#25D366]/70 hover:bg-[#25D366] hover:text-white active:scale-95"
        >
          <WhatsAppIcon className="h-5 w-5" />
        </a>

        {/* Center: Motion layoutId Segmented Scene Capsule */}
        <div
          className="mx-auto md:mx-0 flex items-center gap-1 rounded-full border border-gold/38 bg-[#1A120D]/80 p-1.5 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.75)] backdrop-blur-xl"
          role="tablist"
          aria-label="Select hero sanctuary scene"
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
                  "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer",
                  selected
                    ? "text-[#0D0B09] font-bold"
                    : "text-sand hover:text-champagne"
                )}
              >
                {selected && !prefersReducedMotion && (
                  <motion.span
                    layoutId="hero-scene-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#E6C86E] via-[#D4AF37] to-[#C89D28] shadow-sm"
                  />
                )}
                {selected && prefersReducedMotion && (
                  <span className="absolute inset-0 -z-10 rounded-full bg-gold" />
                )}
                <SceneMiniIcon id={scene.id} />
                <span>{scene.label}</span>
                {!selected && (
                  <span lang="ar" className="hidden sm:inline font-arabic text-[13px] opacity-85">
                    {scene.arabicLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Scroll Indicator Pill */}
        <a
          href="#welcome"
          className="hidden md:inline-flex h-10 items-center gap-1.5 rounded-full border border-gold/40 bg-[#1A120D]/80 px-4 text-xs font-medium text-ivory/90 shadow-lg backdrop-blur-md transition-all hover:border-gold hover:bg-[#241A13] hover:text-champagne whitespace-nowrap"
        >
          <span>Scroll</span>
          <ArrowDown className="h-3.5 w-3.5 text-gold" />
        </a>
      </div>
    </section>
  );
}
