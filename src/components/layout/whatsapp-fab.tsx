"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useStoreContact } from "@/components/layout/store-contact";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { cn } from "@/lib/utils";

export function WhatsAppFab() {
  const siteConfig = useStoreContact();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setScrolledPastHero(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const visible = !isHome || scrolledPastHero;

  return (
    <a
      href={siteConfig.getWhatsAppLink(
        "Assalamu Alaikum! I need sizing or product help from the Royal Hajj & Umrah store."
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Royal Hajj & Umrah on WhatsApp"
      title="Chat on WhatsApp"
      className={cn(
        "fixed bottom-5 left-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/45 bg-[#1A120D]/92 text-[#25D366] shadow-[0_12px_30px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#25D366]/70 hover:bg-[#25D366] hover:text-white active:scale-95",
        visible
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "translate-y-4 opacity-0 pointer-events-none"
      )}
    >
      <WhatsAppIcon className="h-6 w-6" />
    </a>
  );
}
