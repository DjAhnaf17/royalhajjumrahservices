import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Award, PackageCheck, ShieldCheck } from "lucide-react";
import {
  RevealOnScroll,
  StaggerGrid,
  StaggerItem,
} from "@/components/animations/motion-primitives";
import {
  ArabesqueDivider,
  RoyalGlassCard,
} from "@/components/animations/royal-effects";
import { CurtainReveal } from "@/components/animations/royal-motion";
import { Button } from "@/components/ui/button";

export function WelcomeSection() {
  return (
    <section
      id="welcome"
      className="relative overflow-hidden bg-ivory py-16 sm:py-24 islamic-lattice-bg"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="mx-auto max-w-lg lg:max-w-none space-y-4">
              <CurtainReveal className="relative aspect-[4/4] overflow-hidden mihrab-arch-top rounded-b-3xl border-2 border-gold/40 shadow-2xl">
                <Image
                  src="/images/products/travel-kit.jpg"
                  alt="Hajj and Umrah travel essentials kit"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest/75 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-gold/35 bg-forest/80 p-4 backdrop-blur-md text-ivory">
                  <p
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-xl sm:text-2xl text-gold-light"
                  >
                    أَهْلًا وَسَهْلًا بِضُيُوفِ الرَّحْمَٰن
                  </p>
                  <p className="mt-1 text-xs text-ivory/85">
                    Breathable fabrics and practical travel gear for the Two
                    Holy Mosques.
                  </p>
                </div>
              </CurtainReveal>
            </div>
          </div>

          <RevealOnScroll
            delay={0.12}
            className="lg:col-span-6 space-y-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center rounded-full border border-gold/45 bg-white/85 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-forest shadow-2xs">
              <span>Our Craft &amp; Materials</span>
            </div>

            <h2 className="font-serif text-3xl font-bold leading-tight text-forest sm:text-4xl lg:text-[42px]">
              Your Trusted Store for Pilgrimage Essentials.
            </h2>

            <ArabesqueDivider className="mx-auto lg:mx-0 justify-center lg:justify-start max-w-xs" />

            <p className="text-sm sm:text-base leading-relaxed text-charcoal/85">
              Preparing for Hajj or Umrah begins with dependable gear. We focus
              exclusively on pilgrimage products: 650 GSM combed cotton Ihram
              sets, secure travel belts, cushioned prayer mats, and complete
              departure kits built for long days of walking and worship.
            </p>

            <StaggerGrid className="grid gap-3 pt-2 sm:grid-cols-3 sm:gap-4 text-left">
              <StaggerItem>
                <RoyalGlassCard className="h-full p-4">
                  <Award className="h-5 w-5 text-gold-dark" />
                  <h3 className="mt-2.5 text-sm font-semibold text-forest">
                    Combed Cotton
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Breathable natural weaves suited for warm weather.
                  </p>
                </RoyalGlassCard>
              </StaggerItem>
              <StaggerItem>
                <RoyalGlassCard className="h-full p-4">
                  <ShieldCheck className="h-5 w-5 text-gold-dark" />
                  <h3 className="mt-2.5 text-sm font-semibold text-forest">
                    Ihram-Safe Gear
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Fragrance-free care and zero-snag travel belts.
                  </p>
                </RoyalGlassCard>
              </StaggerItem>
              <StaggerItem>
                <RoyalGlassCard className="h-full p-4">
                  <PackageCheck className="h-5 w-5 text-gold-dark" />
                  <h3 className="mt-2.5 text-sm font-semibold text-forest">
                    Fast Dispatch
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Cabin-ready kits delivered safely across India.
                  </p>
                </RoyalGlassCard>
              </StaggerItem>
            </StaggerGrid>

            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap justify-center lg:justify-start gap-3">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/shop">
                  Browse Full Catalog
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/contact">Family &amp; Bulk Orders</Link>
              </Button>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
