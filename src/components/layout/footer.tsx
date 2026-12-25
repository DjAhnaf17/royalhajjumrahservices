import React from "react";
import Link from "next/link";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { website } from "@/lib/website";
import { BrandEmblem } from "@/components/layout/navbar";

export async function Footer() {
  const siteConfig=await website();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gold/30 bg-forest text-ivory/90">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3" aria-label={siteConfig.name}>
              {siteConfig.logoUrl ? (
                <BrandEmblem className="h-14 sm:h-16" />
              ) : (
                <>
                  <BrandEmblem />
                  <div>
                    <div className="font-serif text-xl font-bold text-ivory">
                      {siteConfig.name}
                    </div>
                    <div className="text-[11px] uppercase tracking-[0.2em] text-gold">
                      Pilgrimage Store &amp; Essentials
                    </div>
                  </div>
                </>
              )}
            </Link>
            <p className="text-sm leading-relaxed text-ivory/75 max-w-sm">
              Your dedicated store for breathable Ihram garments, anti-theft
              travel belts, memory-foam prayer mats, and Hajj &amp; Umrah
              departure kits.
            </p>
            <a
              href={siteConfig.getWhatsAppLink(
                "Assalamu Alaikum! I have a question about Hajj & Umrah store essentials."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-emerald-deep/70 px-4 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-emerald-deep hover:border-gold"
            >
              <WhatsAppIcon className="h-4 w-4 text-gold" />
              Chat on WhatsApp Store Desk
            </a>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-serif text-base font-semibold text-gold">
              Storefront
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li>
                <Link href="/" className="hover:text-gold transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-gold transition-colors">
                  Shop All
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-gold transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-gold transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold transition-colors">
                  Contact &amp; Track Order
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-serif text-base font-semibold text-gold">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ivory/75">
              <li>
                <Link
                  href="/shop?category=ihram-clothing"
                  className="hover:text-gold transition-colors"
                >
                  Ihram Clothing &amp; Belts
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=travel-kits"
                  className="hover:text-gold transition-colors"
                >
                  Hajj &amp; Umrah Travel Kits
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=prayer-mats"
                  className="hover:text-gold transition-colors"
                >
                  Memory-Foam Prayer Mats
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=tasbeeh"
                  className="hover:text-gold transition-colors"
                >
                  Tasbeeh &amp; Prayer Essentials
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=islamic-books"
                  className="hover:text-gold transition-colors"
                >
                  Manasik Books &amp; Gift Boxes
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif text-base font-semibold text-gold">
              Store Concierge
            </h3>
            <ul className="space-y-3 text-sm text-ivory/75">
              {siteConfig.contacts.map((contact) => (
                <li key={contact.rawPhone} className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 text-gold mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs font-medium text-ivory/95">
                      {contact.name}
                    </div>
                    <a
                      href={contact.telHref}
                      className="hover:text-gold transition-colors"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </li>
              ))}
              <li className="flex items-start gap-2.5">
                <Instagram className="h-4 w-4 text-gold mt-0.5 shrink-0" />
                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors break-all"
                >
                  @{siteConfig.instagramHandle}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-gold mt-0.5 shrink-0" />
                <a
                  href={`mailto:${siteConfig.supportEmail}`}
                  className="break-all hover:text-gold transition-colors"
                >
                  {siteConfig.supportEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-gold mt-0.5 shrink-0" />
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(siteConfig.officeAddress)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors"
                >
                  {siteConfig.officeAddress}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-ivory/15 pt-8 text-xs text-ivory/70 md:flex-row">
          <p className="text-center md:text-left">
            © {year} {siteConfig.name}. All rights reserved. Developed by{" "}
            <a
              href="https://anxff-xo.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gold-light underline-offset-4 hover:text-gold hover:underline transition-colors"
            >
              anxff.xo
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            <Link href="/privacy-policy" className="hover:text-gold transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-gold transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/refund-policy" className="hover:text-gold transition-colors">
              Refund Policy
            </Link>
            <Link href="/shipping-policy" className="hover:text-gold transition-colors">
              Shipping Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
