import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Compass, HeartHandshake, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Royal Hajj & Umrah—dedicated to crafting comfortable, reliable pilgrimage essentials and Islamic gift sets.",
};

export default function AboutPage() {
  return (
    <div className="bg-ivory">
      <section className="bg-forest py-16 text-ivory">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Our Craft &amp; Mission
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">
            Equipping Guests of the Two Holy Sanctuaries
          </h1>
          <p className="mt-4 text-base text-ivory/80 max-w-2xl">
            Royal Hajj &amp; Umrah makes reliable pilgrimage essentials and
            Islamic gift sets so you can travel comfortably without wardrobe or
            packing stress.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-2 items-center">
        <div className="relative aspect-[4/3] overflow-hidden mihrab-arch-top rounded-b-3xl border-2 border-gold/35 shadow-lg">
          <Image
            src="/images/products/ihram-cotton.jpg"
            alt="Folded 100% combed cotton Ihram garment set"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div className="space-y-5">
          <h2 className="font-serif text-3xl font-bold text-forest">
            Designed Around Real Pilgrimage Moments
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-charcoal/85">
            From breathable 650 GSM cotton Ihram weaves that stay comfortable in
            Makkah sun to memory-foam Sajjadahs and hidden-zipper belts, every
            product in our store is chosen for longevity and ease.
          </p>
          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-deep mt-0.5 shrink-0" />
              <p className="text-sm text-charcoal/85">
                <strong>Quality Materials:</strong> Carefully vetted natural
                cottons, cushioned foams, and fragrance-free travel gear.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Compass className="h-5 w-5 text-emerald-deep mt-0.5 shrink-0" />
              <p className="text-sm text-charcoal/85">
                <strong>Complete Kits:</strong> Ready-to-pack departure bundles
                for solo travelers, couples, and elders.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <HeartHandshake className="h-5 w-5 text-emerald-deep mt-0.5 shrink-0" />
              <p className="text-sm text-charcoal/85">
                <strong>Direct Support:</strong> Fast sizing assistance and bulk
                family/community order coordination via WhatsApp.
              </p>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <Button asChild>
              <Link href="/shop">Browse Full Store</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/contact">Contact Store Desk</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
