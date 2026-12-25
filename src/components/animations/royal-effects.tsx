"use client";

import React, { useEffect, useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { animate, createScope, stagger, svg } from "animejs";
import { cn } from "@/lib/utils";

/**
 * Refined 8-pointed Islamic Khatam geometric star & warm gold filigree divider.
 * Self-draws cleanly via Anime.js v5 once scrolled into view.
 */
export function ArabesqueDivider({
  dark = false,
  className,
}: {
  dark?: boolean;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const isInView = useInView(rootRef, { once: true, amount: "some" });

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !isInView || prefersReduced) return;

    const scope = createScope({ root }).add(() => {
      const drawables = svg.createDrawable(".arabesque-stroke");
      animate(drawables, {
        draw: ["0 0", "0 1"],
        duration: 850,
        delay: stagger(120),
        ease: "outExpo",
      });
      animate(".arabesque-hairline", {
        scaleX: [0, 1],
        duration: 720,
        delay: 140,
        ease: "outExpo",
      });
    });

    return () => scope.revert();
  }, [isInView, prefersReduced]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn("flex items-center justify-center gap-4 py-2", className)}
    >
      <div
        className={cn(
          "arabesque-hairline h-px flex-1 max-w-28 origin-right bg-gradient-to-r from-transparent will-change-transform",
          dark ? "to-gold/50" : "to-gold/45"
        )}
      />
      <svg
        viewBox="0 0 36 36"
        className="h-6 w-6 text-gold shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          className="arabesque-stroke"
          x="8.5"
          y="8.5"
          width="19"
          height="19"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <rect
          className="arabesque-stroke"
          x="8.5"
          y="8.5"
          width="19"
          height="19"
          transform="rotate(45 18 18)"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle cx="18" cy="18" r="2.2" fill="currentColor" />
      </svg>
      <div
        className={cn(
          "arabesque-hairline h-px flex-1 max-w-28 origin-left bg-gradient-to-l from-transparent will-change-transform",
          dark ? "to-gold/50" : "to-gold/45"
        )}
      />
    </div>
  );
}

/**
 * Ambient floating warm-gold light motes for dark Royal Arabian backdrops.
 * Automatically pauses animations when scrolled out of view.
 */
const MOTES = [
  { left: "12%", top: "24%", size: 4, delay: 0, dur: 9 },
  { left: "26%", top: "68%", size: 3, delay: 1.5, dur: 11 },
  { left: "44%", top: "18%", size: 5, delay: 0.8, dur: 10 },
  { left: "63%", top: "74%", size: 3, delay: 2.2, dur: 12 },
  { left: "78%", top: "30%", size: 4, delay: 1.1, dur: 9.5 },
  { left: "89%", top: "60%", size: 3, delay: 2.8, dur: 11.5 },
];

export function AmbientGoldenMotes({ className }: { className?: string }) {
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(rootRef, { amount: 0 });

  if (prefersReducedMotion) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      {MOTES.map((mote, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-gold-light/55 will-change-transform"
          style={{
            left: mote.left,
            top: mote.top,
            width: mote.size,
            height: mote.size,
            boxShadow: "0 0 8px rgba(243, 227, 182, 0.45)",
          }}
          animate={
            isInView
              ? {
                  y: [-10, 14, -10],
                  opacity: [0.2, 0.72, 0.2],
                  scale: [0.9, 1.22, 0.9],
                }
              : { y: 0, opacity: 0.25, scale: 1 }
          }
          transition={
            isInView
              ? {
                  duration: mote.dur,
                  delay: mote.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </div>
  );
}

/**
 * Frosted glass panel with Arabian corner filigree accents.
 */
export function RoyalGlassCard({
  children,
  dark = false,
  className,
}: {
  children: React.ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative rounded-3xl transition-all duration-300",
        dark ? "royal-glass-dark text-ivory" : "royal-glass text-charcoal",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-gold/55 rounded-tl-md"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-gold/55 rounded-tr-md"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-gold/55 rounded-bl-md"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-gold/55 rounded-br-md"
      />
      {children}
    </div>
  );
}
