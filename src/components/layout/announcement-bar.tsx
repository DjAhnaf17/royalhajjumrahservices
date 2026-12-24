"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { siteConfig } from "@/config/site";
import { IslamicMotifGlyph } from "@/components/animations/royal-motion";

export function AnnouncementBar() {
  const messages = siteConfig.announcementMessages;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (paused || messages.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused, messages.length]);

  return (
    <div
      className="relative z-40 h-9 border-y border-gold/30 bg-[#0D0B09] text-gold"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="region"
      aria-label="Announcements"
    >
      {/* Subtle geometric edge filigree lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-gold/10 via-gold/50 to-gold/10"
      />
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-center gap-3 px-3 text-[11px] font-medium tracking-[0.04em] sm:gap-5 sm:px-6 sm:text-[12.5px]">
        <span
          aria-hidden="true"
          className="hidden h-px w-16 bg-gradient-to-r from-transparent to-gold/55 md:block lg:w-32"
        />
        <IslamicMotifGlyph className="hidden sm:block opacity-90" />

        <div className="relative flex max-w-xl items-center justify-center overflow-hidden text-center">
          {prefersReducedMotion ? (
            <span className="text-champagne">{messages[index]}</span>
          ) : (
            <AnimatePresence mode="wait">
              <motion.span
                key={index}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="text-champagne"
              >
                {messages[index]}
              </motion.span>
            </AnimatePresence>
          )}
        </div>

        <IslamicMotifGlyph className="hidden sm:block opacity-90" />
        <span
          aria-hidden="true"
          className="hidden h-px w-16 bg-gradient-to-l from-transparent to-gold/55 md:block lg:w-32"
        />
      </div>
    </div>
  );
}
