import React from "react";
import type { Metadata } from "next";
import { Instagram, Mail, MapPin, Phone, User } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { website } from "@/lib/website";
import { InquiryTracker } from "@/components/booking/inquiry-tracker";
import { BulkOrderForm } from "@/components/shop/bulk-order-form";

export const metadata: Metadata = {
  title: "Contact & Track Order",
  description:
    "Track your Royal Hajj & Umrah store order, request bulk family/mosque departure kits, or chat on WhatsApp.",
};

export default async function ContactPage() {
  const siteConfig=await website();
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
                <WhatsAppIcon className="h-4 w-4 text-gold" />
                Chat on WhatsApp Business
              </a>
            </div>

            <InquiryTracker />
          </div>

          <div className="lg:col-span-7">
            <BulkOrderForm />
          </div>
        </div>
      </div>
    </div>
  );
}
