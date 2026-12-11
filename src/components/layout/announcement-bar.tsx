"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { siteConfig } from "@/config/site";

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
      className="relative z-40 bg-forest text-ivory/95 border-b border-gold/25"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="region"
      aria-label="Announcements"
    >
      <div className="mx-auto flex min-h-9 max-w-7xl items-center justify-center px-3 py-1.5 text-[11px] leading-tight tracking-wide sm:px-4 sm:text-[13px]">
        <div className="relative flex w-full max-w-2xl items-center justify-center overflow-hidden text-center">
          {prefersReducedMotion ? (
            <span className="font-medium">{messages[index]}</span>
          ) : (
            <AnimatePresence mode="wait">
              <motion.span
                key={index}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="font-medium"
              >
                {messages[index]}
              </motion.span>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
