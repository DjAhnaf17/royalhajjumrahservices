export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Royal Hajj & Umrah",
  tagline: "Hajj & Umrah Essentials Store",
  description:
    "Pilgrimage essentials store offering 100% combed cotton Ihram sets, anti-theft belts, cushioned prayer mats, travel kits, tasbeeh, and Islamic gifts.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  logoUrl: process.env.NEXT_PUBLIC_LOGO_URL || "",
  currency: "INR" as const,
  freeShippingThreshold: 2499,
  standardShippingFee: 149,
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "concierge@royalhajjumrah.com",
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "+91 98765 43210",
  contactPerson: process.env.NEXT_PUBLIC_CONTACT_PERSON || "",
  // Leave empty until the final business street address is provided
  officeAddress: process.env.NEXT_PUBLIC_OFFICE_ADDRESS || "",
  announcementMessages: [
    "Your Trusted Store for Hajj & Umrah Essentials",
    "Free Shipping Above ₹2,499 | Use Code UMRAH10 for 10% Off",
    "Combed Cotton Ihrams, Velvet Prayer Mats & Departure Kits",
  ],
  navigation: [
    { label: "Home", href: "/" },
    {
      label: "Shop",
      href: "/shop",
      children: [
        {
          label: "All Essentials",
          href: "/shop",
          description: "Complete Hajj & Umrah store catalog",
        },
        {
          label: "Ihram Clothing & Belts",
          href: "/shop?category=ihram-clothing",
          description: "650 GSM combed cotton Ihrams & travel belts",
        },
        {
          label: "Departure Travel Kits",
          href: "/shop?category=travel-kits",
          description: "Ready-to-pack fragrance-free pilgrimage bundles",
        },
        {
          label: "Prayer Mats & Tasbeeh",
          href: "/shop?category=prayer-mats",
          description: "Memory-foam velvet mats & olive wood beads",
        },
        {
          label: "Dua Books & Gift Boxes",
          href: "/shop?category=islamic-books",
          description: "Waterproof pocket guides & velvet gift sets",
        },
      ],
    },
    { label: "Hajj", href: "/hajj" },
    { label: "Umrah", href: "/umrah" },
    { label: "Kit Box", href: "/#custom-box" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  getWhatsAppLink(message: string) {
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${this.whatsappNumber}?text=${encoded}`;
  },
};
