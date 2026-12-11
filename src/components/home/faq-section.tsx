"use client";

import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { RevealOnScroll } from "@/components/animations/motion-primitives";
import { Badge } from "@/components/ui/badge";

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  return (
    <section id="faq" className="bg-white py-20 lg:py-28 border-t border-border/70">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Guidance &amp; Answers
          </span>
          <h2 className="mt-2 font-serif text-3xl font-bold text-forest sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Clear answers regarding Ihram fabrics, fragrance-free departure kits,
            express shipping, payments, and returns.
          </p>
        </RevealOnScroll>

        <div className="mt-10 sm:mt-12 rounded-3xl border border-border bg-ivory/50 px-4 py-2 sm:px-8">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger>
                  <div className="flex flex-col items-start gap-1.5 pr-4 text-left">
                    <Badge variant="gold" className="text-[10px]">
                      {faq.category}
                    </Badge>
                    <span>{faq.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
