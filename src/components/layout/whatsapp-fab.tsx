"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { siteConfig } from "@/config/site";

export function WhatsAppFab() {
  return (
    <a
      href={siteConfig.getWhatsAppLink(
        "Assalamu Alaikum! I need sizing or product help from the Royal Hajj & Umrah store."
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Royal Hajj & Umrah on WhatsApp"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full border border-gold/50 bg-forest/95 px-4 py-2.5 text-xs font-semibold text-ivory shadow-xl backdrop-blur-md transition-all hover:bg-emerald-deep hover:border-gold"
    >
      <MessageCircle className="h-4 w-4 text-gold" />
      <span className="hidden sm:inline">WhatsApp Concierge</span>
    </a>
  );
}
