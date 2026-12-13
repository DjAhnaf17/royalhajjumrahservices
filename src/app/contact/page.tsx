import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Download, Instagram, Mail, MapPin, MessageCircle, Phone, User } from "lucide-react";
import { siteConfig } from "@/config/site";
import { InquiryTracker } from "@/components/booking/inquiry-tracker";
import { BulkOrderForm } from "@/components/shop/bulk-order-form";

export const metadata: Metadata = {
  title: "Contact & Track Order",
  description:
    "Track your Royal Hajj & Umrah store order, request bulk family/mosque departure kits, or chat on WhatsApp.",
};

export default function ContactPage() {
  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <header className="max-w-2xl space-y-3">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Store Concierge
          </span>
          <h1 className="font-serif text-4xl font-bold text-forest sm:text-5xl">
            Contact &amp; Order Tracking
          </h1>
          <p className="text-base text-muted-foreground">
            Track a store order, request custom family or community gift kits,
            or message our sizing and dispatch team on WhatsApp.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-border bg-white p-7 shadow-sm space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Direct Store Channels
              </h2>
              <div className="space-y-4 text-sm">
                {siteConfig.contactPerson && (
                  <div className="flex items-start gap-3">
                    <User className="h-4 w-4 text-emerald-deep mt-1 shrink-0" />
                    <div>
                      <div className="font-semibold text-forest">Contact Person</div>
                      <div className="text-muted-foreground">
                        {siteConfig.contactPerson}
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-emerald-deep mt-1 shrink-0" />
                  <div className="space-y-1.5">
                    <div className="font-semibold text-forest">Direct Mobile Numbers</div>
                    {siteConfig.contacts.map((contact) => (
                      <div key={contact.rawPhone} className="text-muted-foreground">
                        <span className="font-medium text-charcoal">
                          {contact.name}:
                        </span>{" "}
                        <a
                          href={contact.telHref}
                          className="hover:text-emerald-deep transition-colors"
                        >
                          {contact.phone}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Instagram className="h-4 w-4 text-emerald-deep mt-1 shrink-0" />
                  <div>
                    <div className="font-semibold text-forest">Instagram</div>
                    <a
                      href={siteConfig.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-emerald-deep transition-colors"
                    >
                      @{siteConfig.instagramHandle}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-emerald-deep mt-1 shrink-0" />
                  <div>
                    <div className="font-semibold text-forest">Email</div>
                    <a
                      href={`mailto:${siteConfig.supportEmail}`}
                      className="text-muted-foreground hover:text-emerald-deep transition-colors break-all"
                    >
                      {siteConfig.supportEmail}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-emerald-deep mt-1 shrink-0" />
                  <div>
                    <div className="font-semibold text-forest">Store Address</div>
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(siteConfig.officeAddress)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-emerald-deep transition-colors"
                    >
                      {siteConfig.officeAddress}
                    </a>
                  </div>
                </div>
              </div>

              <a
                href={siteConfig.getWhatsAppLink(
                  "Assalamu Alaikum! I need assistance with Hajj & Umrah store items or my order."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-deep px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest"
              >
                <MessageCircle className="h-4 w-4 text-gold" />
                Chat on WhatsApp Business
              </a>
            </div>

            <InquiryTracker />
          </div>

          <div className="lg:col-span-7">
            <BulkOrderForm />
          </div>
        </div>

        {/* Official Royal Visiting Card Showcase */}
        <section className="rounded-3xl border border-gold/30 bg-forest p-6 sm:p-10 text-ivory shadow-lg">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
                Official Business Card
              </span>
              <h2 className="font-serif text-2xl font-bold sm:text-3xl">
                Royal Visiting Card
              </h2>
              <p className="text-sm text-ivory/80 max-w-xl">
                Save or print our official Royal Hajj &amp; Umrah Collections visiting card
                for pilgrimage kit inquiries, family orders, and store concierge support.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a
                href="/images/brand/visiting-card-front.png"
                download="Royal-Hajj-Umrah-Visiting-Card-Front.png"
                className="inline-flex items-center gap-1.5 rounded-xl border border-gold/45 bg-white/10 px-4 py-2 text-xs font-semibold text-gold-light transition-colors hover:bg-gold hover:text-charcoal"
              >
                <Download className="h-3.5 w-3.5" />
                Front PNG
              </a>
              <a
                href="/images/brand/visiting-card-back.png"
                download="Royal-Hajj-Umrah-Visiting-Card-Back.png"
                className="inline-flex items-center gap-1.5 rounded-xl border border-gold/45 bg-white/10 px-4 py-2 text-xs font-semibold text-gold-light transition-colors hover:bg-gold hover:text-charcoal"
              >
                <Download className="h-3.5 w-3.5" />
                Back PNG
              </a>
              <a
                href="/images/brand/royal-hajj-umrah-visiting-card.pdf"
                download="Royal-Hajj-Umrah-Visiting-Card.pdf"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-gold-light via-gold to-gold-light px-4 py-2 text-xs font-bold text-charcoal shadow-md transition-transform hover:scale-[1.02]"
              >
                <Download className="h-3.5 w-3.5" />
                Print PDF
              </a>
            </div>
          </div>

          <div className="mt-7 grid gap-6 md:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-gold/35 bg-black/25 shadow-xl">
              <Image
                src="/images/brand/visiting-card-front.png"
                alt="Royal Hajj & Umrah Collections Visiting Card — Front"
                width={2100}
                height={1200}
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-gold/35 bg-black/25 shadow-xl">
              <Image
                src="/images/brand/visiting-card-back.png"
                alt="Royal Hajj & Umrah Collections Visiting Card — Back"
                width={2100}
                height={1200}
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
