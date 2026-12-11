"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "hero", label: "Sanctuary" },
  { id: "welcome", label: "Craft" },
  { id: "collections", label: "Collections" },
  { id: "store", label: "Store" },
  { id: "custom-box", label: "Custom Box" },
  { id: "packing-checklist", label: "Checklist" },
  { id: "tasbeeh", label: "Dhikr" },
  { id: "faq", label: "FAQ" },
];

export function ArabianScrollRail() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const [activeId, setActiveId] = useState("hero");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 220);

      let current = "hero";
      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.45) {
          current = sec.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  if (!visible) return null;

  return (
    <aside
      aria-label="Arabian section scroll navigator"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 xl:flex flex-col items-end gap-2.5"
    >
      <div className="royal-glass-dark relative flex flex-col items-center gap-3 rounded-full px-2 py-3.5 shadow-xl">
        {/* Vertical Gold Progress Line */}
        <div className="absolute top-4 bottom-4 left-1/2 w-[1.5px] -translate-x-1/2 bg-ivory/15 overflow-hidden rounded-full">
          <motion.div
            className="w-full h-full origin-top bg-gradient-to-b from-gold-light to-gold"
            style={{ scaleY: scrollYProgress }}
          />
        </div>

        {SECTIONS.map((sec) => {
          const isActive = activeId === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => jumpTo(sec.id)}
              aria-label={`Scroll to ${sec.label}`}
              className="group relative z-10 flex items-center justify-center p-1 cursor-pointer"
            >
              <span className="pointer-events-none absolute right-8 whitespace-nowrap rounded-full border border-gold/40 bg-forest/95 px-2.5 py-1 text-[11px] font-medium text-ivory opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                {sec.label}
              </span>
              <span
                className={cn(
                  "block rotate-45 transition-all duration-200 border",
                  isActive
                    ? "h-3 w-3 bg-gold border-ivory shadow-[0_0_10px_rgba(198,161,91,0.85)]"
                    : "h-2 w-2 bg-forest border-gold/60 group-hover:bg-gold/70"
                )}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
