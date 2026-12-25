"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Moon, RotateCcw, Sparkles } from "lucide-react";
import {
  AmbientGoldenMotes,
  ArabesqueDivider,
  RoyalGlassCard,
} from "@/components/animations/royal-effects";
import { RevealOnScroll } from "@/components/animations/motion-primitives";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DHIKR_PRESETS = [
  {
    id: "talbiyah",
    label: "Talbiyah",
    arabic: "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ",
    transliteration: "Labbayka Allahumma Labbayk",
    target: 33,
  },
  {
    id: "subhanallah",
    label: "SubhanAllah",
    arabic: "سُبْحَانَ اللَّهِ",
    transliteration: "SubhanAllahi wa bihamdihi",
    target: 33,
  },
  {
    id: "alhamdulillah",
    label: "Alhamdulillah",
    arabic: "الْحَمْدُ لِلَّهِ",
    transliteration: "Alhamdulillahi Rabbil 'Alamin",
    target: 33,
  },
  {
    id: "allahuakbar",
    label: "Allahu Akbar",
    arabic: "اللَّهُ أَكْبَرُ",
    transliteration: "Allahu Akbar Kabira",
    target: 33,
  },
  {
    id: "salawat",
    label: "Salawat",
    arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
    transliteration: "Allahumma salli 'ala Muhammad",
    target: 99,
  },
];

const STORAGE_KEY = "rhu_tasbeeh_count_v1";

export function DhikrCompanionSection() {
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState(DHIKR_PRESETS[0].id);
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState<33 | 99>(33);
  const [rippleKey, setRippleKey] = useState(0);
  const [milestoneBanner, setMilestoneBanner] = useState(false);

  const handleTap = () => {
    setCount((prev) => {
      const next = prev + 1;
      if (next % target === 0) {
        setMilestoneBanner(true);
        window.setTimeout(() => setMilestoneBanner(false), 2200);
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate([16, 40, 16]);
        }
      } else if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(10);
      }
      return next;
    });
    setRippleKey((k) => k + 1);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) setCount(Number(saved) || 0);
      } catch {}
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(count));
    } catch {}
  }, [count]);

  const active =
    DHIKR_PRESETS.find((d) => d.id === selectedId) ?? DHIKR_PRESETS[0];

  const progress = Math.min(1, (count % target) / target || (count > 0 && count % target === 0 ? 1 : 0));
  const circumference = 2 * Math.PI * 58;
  const strokeDashoffset = circumference * (1 - progress);

  const handleSelectPreset = (preset: (typeof DHIKR_PRESETS)[number]) => {
    setSelectedId(preset.id);
    setTarget(preset.target as 33 | 99);
    setCount(0);
  };

  return (
    <section id="tasbeeh" className="relative overflow-hidden bg-forest py-20 lg:py-28 text-ivory">
      <AmbientGoldenMotes />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            <Moon className="h-3.5 w-3.5" />
            Dhikr &amp; Remembrance
          </span>
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">
            Digital Tasbeeh Counter
          </h2>
          <p className="text-sm sm:text-base text-ivory/80">
            Select a supplication and tap the ring to track your 33 or 99-bead
            daily count.
          </p>
          <ArabesqueDivider dark className="pt-2" />
        </RevealOnScroll>

        <div className="mt-8 sm:mt-10 grid gap-6 sm:gap-8 lg:grid-cols-12 items-center">
          {/* Left: Dhikr Selector + Arabic Display */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap justify-center lg:justify-start gap-2">
              {DHIKR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold transition-all cursor-pointer",
                    preset.id === selectedId
                      ? "bg-gold text-charcoal shadow-sm"
                      : "border border-gold/30 bg-white/5 text-ivory/85 hover:bg-white/10"
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <RoyalGlassCard dark className="p-6 sm:p-9 space-y-4 text-center sm:text-left">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-gold-light">
                <span>{active.label}</span>
                <span>Cycle Goal: {target}</span>
              </div>
              <p
                lang="ar"
                dir="rtl"
                className="font-arabic text-4xl sm:text-5xl text-gold-light leading-relaxed py-2"
              >
                {active.arabic}
              </p>
              <p className="text-sm italic text-ivory/80">
                {active.transliteration}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-2 pt-2">
                <span className="text-xs text-ivory/65">Target cycle:</span>
                {([33, 99] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTarget(t)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer transition-colors",
                      target === t
                        ? "bg-gold text-charcoal"
                        : "border border-ivory/20 text-ivory/80 hover:border-gold"
                    )}
                  >
                    {t} Beads
                  </button>
                ))}
              </div>
            </RoyalGlassCard>
          </div>

          {/* Right: Interactive Circular Tasbeeh Ring */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <RoyalGlassCard dark className="w-full max-w-sm p-6 sm:p-8 flex flex-col items-center space-y-5 sm:space-y-6">
              <motion.button
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.93 }}
                onClick={handleTap}
                aria-label={`Increment ${active.label} tasbeeh count`}
                className="group relative flex h-40 w-40 sm:h-44 sm:w-44 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-gold cursor-pointer"
              >
                {/* Expanding golden tap ripple */}
                {rippleKey > 0 && !prefersReduced && (
                  <span
                    key={rippleKey}
                    aria-hidden="true"
                    className={cn(
                      "tasbeeh-ripple-ring pointer-events-none absolute inset-2 rounded-full border-2",
                      milestoneBanner
                        ? "border-champagne shadow-[0_0_24px_rgba(243,227,182,0.8)]"
                        : "border-gold/75"
                    )}
                  />
                )}

                <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132">
                  <circle
                    cx="66"
                    cy="66"
                    r="58"
                    stroke="rgba(222, 193, 133, 0.2)"
                    strokeWidth="6"
                    fill="none"
                  />
                  <motion.circle
                    cx="66"
                    cy="66"
                    r="58"
                    stroke={milestoneBanner ? "#F3E3B6" : "#D4AF37"}
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={circumference}
                    animate={{ strokeDashoffset }}
                    transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  />
                </svg>

                <div
                  className={cn(
                    "absolute inset-4 flex flex-col items-center justify-center rounded-full border bg-forest/80 shadow-inner transition-colors",
                    milestoneBanner
                      ? "border-champagne shadow-[0_0_28px_-4px_rgba(243,227,182,0.55)]"
                      : "border-gold/30 group-hover:border-gold/70"
                  )}
                >
                  <motion.span
                    key={count}
                    initial={prefersReduced ? false : { scale: 0.82, opacity: 0.65 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 460, damping: 20 }}
                    className="font-serif text-4xl font-bold text-gold-light"
                  >
                    {count}
                  </motion.span>
                  <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-ivory/75">
                    Tap to Count
                  </span>
                </div>
              </motion.button>

              <AnimatePresence>
                {milestoneBanner && (
                  <motion.div
                    initial={prefersReduced ? false : { opacity: 0, y: 6, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/18 px-3 py-1 text-[11px] font-semibold text-champagne"
                  >
                    <Sparkles className="h-3 w-3 text-gold" />
                    MashaAllah · {target}-bead cycle complete
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex w-full items-center justify-between border-t border-ivory/15 pt-4 text-xs">
                <span className="text-ivory/75">
                  Completed Cycles:{" "}
                  <strong className="text-gold-light">
                    {Math.floor(count / target)}
                  </strong>
                </span>
                <Button
                  type="button"
                  variant="outlineLight"
                  size="sm"
                  onClick={() => setCount(0)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </Button>
              </div>
            </RoyalGlassCard>
          </div>
        </div>
      </div>
    </section>
  );
}
