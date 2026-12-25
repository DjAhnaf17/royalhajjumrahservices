import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  MapPin,
  Users,
} from "lucide-react";
import type { TravelPackageData } from "@/types";
import { RevealOnScroll } from "@/components/animations/motion-primitives";
import { CurtainReveal } from "@/components/animations/royal-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PriceDisplay } from "@/components/ui/price-display";

interface FeaturedPackagesSectionProps {
  packages: TravelPackageData[];
}

export function FeaturedPackagesSection({
  packages,
}: FeaturedPackagesSectionProps) {
  return (
    <section className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Departures &amp; Itineraries
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-forest sm:text-4xl">
              Featured Hajj &amp; Umrah Packages
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Explore live itineraries loaded directly from our travel registry,
              with transparent hotel distances and seat availability.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/packages">
              Compare All Packages <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </RevealOnScroll>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {packages.map((pkg, idx) => (
            <RevealOnScroll key={pkg.id} delay={idx * 0.08}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-ivory/60 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:bg-white hover:shadow-xl">
                <CurtainReveal delay={idx * 0.06} className="relative h-56 w-full overflow-hidden bg-forest">
                  <Image
                    src={pkg.imageUrl || "/images/hero/makkah-poster.jpg"}
                    alt={pkg.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/25 to-transparent" />
                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <Badge variant="gold" className="bg-gold text-charcoal">
                      {pkg.pilgrimageType}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="bg-forest/80 text-ivory border-ivory/20"
                    >
                      {pkg.tier}
                    </Badge>
                  </div>
                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-ivory/90">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <CalendarDays className="h-3.5 w-3.5 text-gold" />
                      {pkg.durationDays} Days / {pkg.durationNights} Nights
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Users className="h-3.5 w-3.5 text-gold" />
                      {pkg.seatsAvailable} Seats Open
                    </span>
                  </div>
                </CurtainReveal>

                <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                  <div className="space-y-3">
                    <h3 className="font-serif text-2xl font-bold text-forest">
                      {pkg.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {pkg.shortDescription}
                    </p>

                    <div className="space-y-2 rounded-xl border border-border bg-white p-3.5 text-xs">
                      <div className="flex items-start gap-2">
                        <Building2 className="h-4 w-4 text-emerald-deep shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-forest">
                            Makkah: {pkg.makkahHotel}
                          </div>
                          <div className="text-muted-foreground">
                            {pkg.makkahDistance}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 border-t border-border/60 pt-2">
                        <Building2 className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-forest">
                            Madinah: {pkg.madinahHotel}
                          </div>
                          <div className="text-muted-foreground">
                            {pkg.madinahDistance}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                      <span>
                        Departures: {pkg.departureCities.join(", ")} ·{" "}
                        {pkg.accommodationBasis}
                      </span>
                    </div>

                    <ul className="space-y-1.5 pt-1">
                      {pkg.features.slice(0, 4).map((feature) => (
                        <li
                          key={feature.id}
                          className="flex items-center gap-2 text-xs text-charcoal/85"
                        >
                          <Check className="h-3.5 w-3.5 text-emerald-deep shrink-0" />
                          <span>{feature.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-border pt-4 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs uppercase tracking-wider text-muted-foreground">
                        Starting From
                      </span>
                      <div className="text-right">
                        <PriceDisplay
                          amountInInr={pkg.pricePerPerson}
                          className="font-serif text-2xl font-bold text-forest"
                        />
                        <span className="ml-1 text-xs text-muted-foreground">
                          / person
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/packages/${pkg.slug}`}>View Details</Link>
                      </Button>
                      <Button asChild size="sm">
                        <Link href={`/packages?selected=${pkg.slug}#inquiry`}>
                          Request Booking
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
