"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { animate, createScope, stagger, svg } from "animejs";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn, formatCurrency } from "@/lib/utils";
import type { CurrencyCode } from "@/types";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const GOLD_MOTES = [
  { left: "10%", top: "24%", size: 3.5 },
  { left: "22%", top: "70%", size: 3 },
  { left: "34%", top: "18%", size: 2.5 },
  { left: "48%", top: "82%", size: 3 },
  { left: "66%", top: "22%", size: 3.5 },
  { left: "78%", top: "66%", size: 2.5 },
  { left: "88%", top: "30%", size: 3 },
  { left: "92%", top: "76%", size: 2.5 },
];

/**
 * Pure GPU-composited floating gold motes driven by Anime.js v5.
 * Uses only translate/scale/opacity (zero filter blur animations per frame).
 */
export function AnimeGoldMotes({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let anim: ReturnType<typeof animate> | null = null;
    const scope = createScope({ root }).add(() => {
      anim = animate(".anime-gold-mote", {
        translateY: [
          { to: -18, duration: 2800 },
          { to: 10, duration: 3200 },
        ],
        opacity: [
          { to: 0.72, duration: 1600 },
          { to: 0.16, duration: 2400 },
        ],
        scale: [
          { to: 1.25, duration: 2200 },
          { to: 0.85, duration: 2400 },
        ],
        delay: stagger(320),
        loop: true,
        ease: "inOutSine",
      });
    });

    // Pause automatically when scrolled out of view to keep mobile 60fps
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!anim) return;
        if (entry.isIntersecting) {
          anim.play();
        } else {
          anim.pause();
        }
      },
      { threshold: 0 }
    );
    io.observe(root);

    return () => {
      io.disconnect();
      scope.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      {GOLD_MOTES.map((m, i) => (
        <span
          key={i}
          className="anime-gold-mote absolute rounded-full bg-champagne/60 will-change-transform"
          style={{
            left: m.left,
            top: m.top,
            width: m.size,
            height: m.size,
            opacity: 0.25,
            boxShadow: "0 0 8px rgba(243, 227, 182, 0.55)",
          }}
        />
      ))}
    </div>
  );
}

/**
 * Ornate gold-framed SVG border animated smoothly via Anime.js stroke drawing.
 */
export function AnimeBadgeFrame() {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const scope = createScope({ root: el }).add(() => {
      const drawables = svg.createDrawable(".anime-badge-line");
      animate(drawables, {
        draw: ["0 0", "0 1"],
        duration: 1100,
        delay: stagger(140),
        ease: "outExpo",
      });
    });

    return () => scope.revert();
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 360 118"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      fill="none"
    >
      {/* Outer ornate gold frame */}
      <rect
        className="anime-badge-line"
        x="2"
        y="2"
        width="356"
        height="114"
        rx="16"
        stroke="url(#royal-badge-gold)"
        strokeWidth="1.4"
      />
      {/* Delicate inner hairline */}
      <rect
        className="anime-badge-line"
        x="7"
        y="7"
        width="346"
        height="104"
        rx="12"
        stroke="#D4AF37"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />
      <defs>
        <linearGradient
          id="royal-badge-gold"
          x1="0"
          y1="0"
          x2="360"
          y2="118"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9E7C22" />
          <stop offset="35%" stopColor="#F3E3B6" />
          <stop offset="65%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9E7C22" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Small symmetric Islamic rosette motif used in the Announcement Bar.
 */
export function IslamicMotifGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5 shrink-0 text-gold", className)}
    >
      <path
        d="M12 2L14.6 7.4L20.5 6.8L16.6 12L20.5 17.2L14.6 16.6L12 22L9.4 16.6L3.5 17.2L7.4 12L3.5 6.8L9.4 7.4L12 2Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.1" fill="currentColor" />
    </svg>
  );
}

/**
 * GSAP ScrollTrigger + entrance choreography hook for the Hero section.
 * Animates only compositor-friendly transform + opacity (zero lag, zero jitter).
 */
export function useGsapHeroChoreography({
  sectionRef,
  bgLayerRef,
  contentLayerRef,
}: {
  sectionRef: React.RefObject<HTMLElement | null>;
  bgLayerRef: React.RefObject<HTMLDivElement | null>;
  contentLayerRef: React.RefObject<HTMLDivElement | null>;
}) {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Staggered GPU-composited entrance timeline
      gsap.fromTo(
        ".gsap-hero-item",
        { y: 20, opacity: 0, force3D: true },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: "power3.out",
          force3D: true,
          clearProps: "transform",
        }
      );

      // Silky scrubbed scroll parallax on background image layer
      if (bgLayerRef.current) {
        gsap.to(bgLayerRef.current, {
          yPercent: 10,
          scale: 1.08,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: 0.55,
            fastScrollEnd: true,
          },
        });
      }

      // Gentle upward drift & fade on foreground copy wrapper
      if (contentLayerRef.current) {
        gsap.to(contentLayerRef.current, {
          y: -28,
          opacity: 0.65,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: 0.55,
            fastScrollEnd: true,
          },
        });
      }
    }, section);

    return () => ctx.revert();
  }, [sectionRef, bgLayerRef, contentLayerRef]);
}

/**
 * Below-the-fold GSAP ScrollTrigger parallax depth for sanctuary / banner images.
 * Moves only GPU transform yPercent (scrubbed with Lenis).
 */
export function useGsapParallaxImages(
  containerRef: React.RefObject<HTMLElement | null>,
  selector = ".gsap-parallax-img"
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>(selector);
      targets.forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6, scale: 1.12, force3D: true },
          {
            yPercent: 6,
            scale: 1.12,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: el.parentElement ?? container,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      });
    }, container);

    return () => ctx.revert();
  }, [containerRef, selector]);
}

/**
 * Subtle magnetic hover offset for primary CTA buttons (desktop fine pointers only).
 */
export function MagneticHover({
  children,
  className,
  strength = 0.18,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.5 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={prefersReduced ? undefined : { x, y }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn("inline-block will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Editorial GPU-composited clip-path curtain reveal with gentle settle zoom.
 * Gives imagery a luxury magazine unveiling instead of repeated fade-ups.
 */
export function CurtainReveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      initial={{ clipPath: "inset(10% 0% 0% 0%)", opacity: 0.2 }}
      animate={
        isInView
          ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }
          : { clipPath: "inset(10% 0% 0% 0%)", opacity: 0.2 }
      }
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn("will-change-[clip-path,opacity]", className)}
    >
      <motion.div
        initial={{ scale: 1.05 }}
        animate={isInView ? { scale: 1 } : { scale: 1.05 }}
        transition={{ duration: 0.95, delay, ease: [0.22, 1, 0.36, 1] }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * Smoothly rolls a currency amount from its previous value to the new value.
 */
export function AnimatedCurrency({
  value,
  currency = "INR",
  className,
}: {
  value: number;
  currency?: CurrencyCode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const startVal = fromRef.current;
    fromRef.current = value;
    if (prefersReduced || startVal === value) {
      const t = window.setTimeout(() => setDisplay(value), 0);
      return () => window.clearTimeout(t);
    }

    let rafId = 0;
    const duration = 360;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(startVal + (value - startVal) * eased));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, prefersReduced]);

  return (
    <span className={cn("tabular-nums", className)}>
      {formatCurrency(display, currency)}
    </span>
  );
}

/**
 * Smoothly rolls a plain integer counter (e.g. percentage readout).
 */
export function AnimatedNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const startVal = fromRef.current;
    fromRef.current = value;
    if (prefersReduced || startVal === value) {
      const t = window.setTimeout(() => setDisplay(value), 0);
      return () => window.clearTimeout(t);
    }

    let rafId = 0;
    const duration = 320;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(startVal + (value - startVal) * eased));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, prefersReduced]);

  return <span className={cn("tabular-nums", className)}>{display}</span>;
}
