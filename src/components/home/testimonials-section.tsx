"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { RevealOnScroll } from "@/components/animations/motion-primitives";
import { Badge } from "@/components/ui/badge";

interface TestimonialItem {
  id: string;
  customerName: string;
  location?: string | null;
  packageLabel?: string | null;
  review: string;
  rating: number;
  isSample?: boolean;
}

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
}

export function TestimonialsSection({
  testimonials,
}: TestimonialsSectionProps) {
  const [active, setActive] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  if (testimonials.length === 0) return null;

  const current = testimonials[active];
  const goPrev = () =>
    setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  const goNext = () =>
    setActive((prev) => (prev + 1) % testimonials.length);

  return (
    <section className="bg-ivory py-20 lg:py-28 border-t border-border/70">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Pilgrim Reflections
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest sm:text-4xl">
            Trusted by Departing Pilgrims
          </h2>
        </RevealOnScroll>

        <div className="mt-12 rounded-3xl border border-gold/30 bg-white p-8 sm:p-12 shadow-lg relative overflow-hidden">
          <Quote
            className="absolute right-8 top-8 h-16 w-16 text-gold/15"
            aria-hidden="true"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1" aria-label={`${current.rating} out of 5 stars`}>
                  {Array.from({ length: current.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-gold text-gold"
                    />
                  ))}
                </div>

                {current.isSample && (
                  <Badge variant="secondary" className="text-[11px]">
                    Sample Preview Content
                  </Badge>
                )}
              </div>

              <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-forest">
                &ldquo;{current.review}&rdquo;
              </blockquote>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
                <div>
                  <div className="font-semibold text-forest">
                    {current.customerName}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {[current.location, current.packageLabel]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-forest transition-colors hover:border-gold hover:bg-ivory cursor-pointer"
                    aria-label="Previous testimonial"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-forest transition-colors hover:border-gold hover:bg-ivory cursor-pointer"
                    aria-label="Next testimonial"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
