"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const FLOATING_MOTES = [
  { id: 1, x: "14%", y: "22%", size: 4, delay: 0.1, duration: 3.2 },
  { id: 2, x: "82%", y: "18%", size: 5, delay: 0.35, duration: 3.6 },
  { id: 3, x: "24%", y: "74%", size: 3, delay: 0.2, duration: 2.9 },
  { id: 4, x: "76%", y: "78%", size: 4, delay: 0.45, duration: 3.4 },
  { id: 5, x: "48%", y: "12%", size: 3, delay: 0.15, duration: 3.1 },
  { id: 6, x: "88%", y: "52%", size: 4, delay: 0.3, duration: 3.3 },
  { id: 7, x: "10%", y: "50%", size: 3, delay: 0.25, duration: 3.0 },
  { id: 8, x: "62%", y: "86%", size: 5, delay: 0.4, duration: 3.5 },
];

export function RoyalPreloader() {
  const [visible, setVisible] = React.useState(true);
  const [exiting, setExiting] = React.useState(false);
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(() => {
    const exitDelay = shouldReduceMotion ? 450 : 1750;
    const hideDelay = shouldReduceMotion ? 750 : 2600;

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, exitDelay);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, hideDelay);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, [shouldReduceMotion]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="royal-preloader"
          initial={{ opacity: 1 }}
          animate={{ opacity: exiting ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#06271d] text-ivory select-none ${
            exiting ? "pointer-events-none" : "pointer-events-auto"
          }`}
          aria-live="polite"
          aria-label="Loading Royal Hajj and Umrah Store"
        >
          {/* Split Emerald Royal Curtains */}
          <motion.div
            initial={{ x: "0%" }}
            animate={{ x: exiting ? "-102%" : "0%" }}
            transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-gold/25 bg-gradient-to-br from-[#06281e] via-[#0B3D2E] to-[#041f17]"
          />
          <motion.div
            initial={{ x: "0%" }}
            animate={{ x: exiting ? "102%" : "0%" }}
            transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-gold/25 bg-gradient-to-bl from-[#06281e] via-[#0B3D2E] to-[#041f17]"
          />

          {/* Subtle Radial Ambient Gold Aura */}
          <motion.div
            initial={{ opacity: 0.2, scale: 0.85 }}
            animate={
              shouldReduceMotion
                ? { opacity: 0.45, scale: 1 }
                : {
                    opacity: exiting ? 0 : [0.25, 0.55, 0.35],
                    scale: exiting ? 1.35 : [0.92, 1.08, 1],
                  }
            }
            transition={{ duration: 2.2, ease: "easeInOut", repeat: exiting ? 0 : Infinity }}
            className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-gold/15 blur-3xl sm:h-[520px] sm:w-[520px]"
          />

          {/* Mihrab Arch Watermark Silhouette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: exiting ? 0 : 0.22, scale: exiting ? 1.06 : 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-4 rounded-t-[200px] border border-gold/25 sm:inset-10 sm:rounded-t-[320px]"
          />

          {/* Floating Golden Light Motes */}
          {!shouldReduceMotion &&
            FLOATING_MOTES.map((mote) => (
              <motion.span
                key={mote.id}
                style={{ left: mote.x, top: mote.y, width: mote.size, height: mote.size }}
                initial={{ opacity: 0, y: 12, scale: 0.6 }}
                animate={{
                  opacity: exiting ? 0 : [0, 0.75, 0.2, 0.8, 0],
                  y: [10, -18, -32],
                  scale: [0.6, 1.25, 0.8],
                }}
                transition={{
                  duration: mote.duration,
                  delay: mote.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute rounded-full bg-gold shadow-[0_0_12px_rgba(198,161,91,0.85)]"
              />
            ))}

          {/* Centerpiece Geometric Khatam Emblem & Calligraphy */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: exiting ? 0 : 1,
              scale: exiting ? 0.94 : 1,
              y: exiting ? -12 : 0,
            }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center px-6 text-center"
          >
            {/* Animated Dual-Layer Islamic Khatam Crest */}
            <div className="relative flex h-32 w-32 items-center justify-center sm:h-40 sm:w-40">
              {/* Outer Orbiting Ring */}
              <motion.div
                animate={shouldReduceMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border border-dashed border-gold/45"
              />

              {/* Counter-Rotating Inner Octagonal Frame */}
              <motion.div
                animate={shouldReduceMotion ? undefined : { rotate: -360 }}
                transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                className="absolute inset-3 rounded-full border border-gold/25"
              />

              {/* Breathing Halo */}
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { scale: [0.95, 1.08, 0.95], opacity: [0.35, 0.7, 0.35] }
                }
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-4 rounded-full bg-gold/10 blur-md"
              />

              {/* Hand-Drawn 8-Pointed Khatam Star SVG */}
              <svg
                viewBox="0 0 120 120"
                className="relative h-24 w-24 text-gold sm:h-28 sm:w-28"
                fill="none"
                aria-hidden="true"
              >
                <motion.rect
                  x="25"
                  y="25"
                  width="70"
                  height="70"
                  rx="4"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.rect
                  x="25"
                  y="25"
                  width="70"
                  height="70"
                  rx="4"
                  transform="rotate(45 60 60)"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.05, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="19"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  initial={{ pathLength: 0, opacity: 0.3 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
                />
                {/* Inner Kaaba / Sanctuary Cube Silhouette */}
                <motion.rect
                  x="51"
                  y="51"
                  width="18"
                  height="18"
                  rx="2.5"
                  fill="currentColor"
                  fillOpacity="0.22"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </div>

            {/* Arabic Calligraphy Reveal */}
            <motion.p
              dir="rtl"
              lang="ar"
              initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="font-arabic mt-6 text-2xl font-normal tracking-wide text-gold sm:text-3xl"
            >
              لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ
            </motion.p>

            {/* Decorative Ornate Flourish Line */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="my-4 flex items-center gap-3"
            >
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold/75 sm:w-16" />
              <motion.span
                animate={shouldReduceMotion ? undefined : { rotate: 180 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="h-2 w-2 rotate-45 border border-gold bg-gold/40"
              />
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold/75 sm:w-16" />
            </motion.div>

            {/* Brand Serif Title */}
            <motion.h1
              initial={{ opacity: 0, y: 10, letterSpacing: "0.26em" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.14em" }}
              transition={{ duration: 0.85, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-lg font-bold uppercase text-white sm:text-2xl"
            >
              Royal Hajj &amp; Umrah
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="mt-2 text-[11px] font-medium uppercase tracking-[0.28em] text-ivory/75 sm:text-xs"
            >
              Sacred Pilgrimage Essentials
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
