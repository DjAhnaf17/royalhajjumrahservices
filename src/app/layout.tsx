import {StoreContact} from "@/components/layout/store-contact";
import { website } from "@/lib/website";
import type { Metadata } from "next";
import { Inter, Playfair_Display, Amiri } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { MotionProvider, ScrollProgressBar } from "@/components/animations/motion-primitives";
import { CartProvider } from "@/components/layout/cart-provider";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Navbar } from "@/components/layout/navbar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { Footer } from "@/components/layout/footer";
import { BackToTopButton } from "@/components/layout/back-to-top";
import { ArabianScrollRail } from "@/components/layout/arabian-scroll-rail";
import { WhatsAppFab } from "@/components/layout/whatsapp-fab";
import { RoyalPreloader } from "@/components/layout/royal-preloader";
import { SmoothScroll } from "@/components/animations/smooth-scroll";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Hajj & Umrah Services & Pilgrimage Essentials`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config=await website();
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${amiri.variable}`}
    >
      <body className="min-h-screen flex flex-col overflow-x-hidden bg-ivory text-charcoal antialiased">
        <MotionProvider>
          <SmoothScroll />
          <RoyalPreloader />
          <StoreContact number={config.whatsappNumber}><CartProvider>
            <ScrollProgressBar />
            {config.announcementMessages.length>0&&<AnnouncementBar key={config.announcements} messages={config.announcementMessages} />}
            <Navbar />
            <CartDrawer />
            <main className="flex-1">{children}</main>
            <Footer />
            <ArabianScrollRail />
            <WhatsAppFab/>
            <BackToTopButton />
          </CartProvider></StoreContact>
        </MotionProvider>
      </body>
    </html>
  );
}
