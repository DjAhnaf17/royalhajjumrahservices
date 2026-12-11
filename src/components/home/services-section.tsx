import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  RevealOnScroll,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from "@/components/animations/motion-primitives";
import { ArabesqueDivider } from "@/components/animations/royal-effects";

const COLLECTIONS = [
  {
    title: "Ihram Clothing",
    description:
      "650 GSM combed cotton two-piece sets made for breathability during Tawaf and Sa'i.",
    href: "/shop?category=ihram-clothing",
    image: "/images/products/ihram-cotton.jpg",
    tag: "Pure Cotton",
  },
  {
    title: "Ihram Belts & Pouches",
    description:
      "Hidden zippered security waist belts keeping passports, phones, and cards close without slipping.",
    href: "/shop?category=ihram-belts",
    image: "/images/products/ihram-belt.jpg",
    tag: "Anti-Theft",
  },
  {
    title: "Memory-Foam Prayer Mats",
    description:
      "Orthopedic velvet Sajjadahs woven with warm-gold Mihrab motifs for knee comfort on marble floors.",
    href: "/shop?category=prayer-mats",
    image: "/images/products/prayer-mat.jpg",
    tag: "Cushioned",
  },
  {
    title: "Departure Travel Kits",
    description:
      "All-in-one pre-packed Hajj & Umrah departure bundles with Ihram, belt, Dua guide, and fragrance-free care.",
    href: "/shop?category=travel-kits",
    image: "/images/products/travel-kit.jpg",
    tag: "Bestseller",
  },
  {
    title: "Tawaf Shoe & Sling Bags",
    description:
      "Dual-chamber breathable crossbody bags made for carrying sandals inside Masjid al-Haram.",
    href: "/shop?category=travel-bags",
    image: "/images/products/travel-bag.jpg",
    tag: "Mosque Carry",
  },
  {
    title: "Handcrafted Tasbeeh",
    description:
      "Smooth natural olive-wood 99-bead and digital tally counters for quiet Dhikr between prayers.",
    href: "/shop?category=tasbeeh",
    image: "/images/products/tasbeeh.jpg",
    tag: "Artisan",
  },
  {
    title: "Manasik Books & Guides",
    description:
      "Laminated waterproof pocket Dua booklets featuring clear Arabic script, transliteration, and English translation.",
    href: "/shop?category=islamic-books",
    image: "/images/products/dua-book.jpg",
    tag: "Waterproof",
  },
  {
    title: "Hydration & Gift Boxes",
    description:
      "Double-wall insulated flasks with luggage sleeves and heirloom velvet gift packaging for returning pilgrims.",
    href: "/shop?category=zamzam-accessories",
    image: "/images/products/zamzam-flask.jpg",
    tag: "Gift Ready",
  },
];

export function ServicesSection() {
  return (
    <section
      id="collections"
      className="bg-white py-20 lg:py-28 border-y border-border/70"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll className="flex flex-col items-center text-center justify-between gap-4 md:flex-row md:items-end md:text-left">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Store Categories
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-forest sm:text-4xl">
              Pilgrimage Collections &amp; Gear
            </h2>
            <ArabesqueDivider className="mx-auto md:mx-0 justify-center md:justify-start max-w-xs mt-2" />
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Every essential from Miqat preparation to daily worship in Makkah
              and Madinah, organized by category.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-deep hover:text-gold-dark transition-colors shrink-0"
          >
            Shop all categories <ArrowUpRight className="h-4 w-4" />
          </Link>
        </RevealOnScroll>

        <StaggerGrid className="mt-8 sm:mt-12 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {COLLECTIONS.map((item) => (
            <StaggerItem key={item.title}>
              <TiltCard maxTilt={3.5} className="h-full">
                <Link
                  href={item.href}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-ivory/60 transition-all duration-300 hover:border-gold/60 hover:bg-white hover:shadow-xl active:scale-[0.98]"
                >
                  <div className="relative h-32 sm:h-48 w-full overflow-hidden bg-beige-soft">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-transparent" />
                    <span className="absolute left-2.5 top-2.5 sm:left-3.5 sm:top-3.5 rounded-full border border-gold/45 bg-forest/80 px-2 py-0.5 sm:px-2.5 text-[10px] sm:text-[11px] font-medium text-gold-light backdrop-blur-xs">
                      {item.tag}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-5">
                    <div>
                      <h3 className="font-serif text-base sm:text-xl font-semibold leading-snug text-forest group-hover:text-emerald-deep">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground line-clamp-2 sm:line-clamp-none">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-3 sm:mt-5 inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-deep group-hover:text-gold-dark">
                      <span>Explore</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </Link>
              </TiltCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
