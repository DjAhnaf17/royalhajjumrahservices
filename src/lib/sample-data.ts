import type { TravelPackageData } from "@/types";

/**
 * Structured sample data used ONLY when PostgreSQL is not yet connected
 * or during initial database seeding (`prisma/seed.ts`).
 * All sample testimonials are explicitly marked `isSample: true`.
 */
export const SAMPLE_CATEGORIES = [
  { name: "Ihram Clothing", slug: "ihram-clothing", description: "100% combed breathable cotton two-piece Ihram sets & women's modest garments." },
  { name: "Ihram Belts", slug: "ihram-belts", description: "Secure zippered travel belts designed for Tawaf & Sa'i comfort." },
  { name: "Prayer Mats", slug: "prayer-mats", description: "Memory-foam & pocket travel sajjadahs inspired by Haram architecture." },
  { name: "Travel Bags", slug: "travel-bags", description: "Lightweight cabin & shoe-carrying bags engineered for pilgrimage." },
  { name: "Islamic Books", slug: "islamic-books", description: "Step-by-step Hajj & Umrah pocket Dua guides with Arabic, transliteration, and translation." },
  { name: "Tasbeeh", slug: "tasbeeh", description: "Handcrafted olive wood, onyx, and digital tally counters." },
  { name: "Zamzam Accessories", slug: "zamzam-accessories", description: "Insulated stainless flasks & protective airline carrier sleeves." },
  { name: "Hajj & Umrah Travel Kits", slug: "travel-kits", description: "Complete departure bundles with fragrance-free essentials." },
  { name: "Prayer Essentials", slug: "prayer-essentials", description: "Fragrance-free soaps, pocket compasses, and soft cotton caps." },
  { name: "Islamic Gifts", slug: "islamic-gifts", description: "Heirloom velvet-lined gift boxes for returning pilgrims." },
];

export const SAMPLE_PACKAGES: TravelPackageData[] = [
  {
    id: "pkg-umrah-royal",
    slug: "royal-14-day-umrah-retreat",
    name: "Royal 14-Night Umrah Retreat",
    pilgrimageType: "UMRAH",
    tier: "ROYAL",
    durationDays: 15,
    durationNights: 14,
    departureCities: ["Mumbai", "New Delhi", "Hyderabad", "Bengaluru"],
    departureDate: "2027-02-15T00:00:00.000Z",
    makkahHotel: "Clock Tower Fairmont / Swissotel (or equivalent 5-Star)",
    makkahDistance: "Direct Haram Plaza Access (~50m)",
    madinahHotel: "Anwar Al Madinah Mövenpick (or equivalent 5-Star)",
    madinahDistance: "Steps from Ladies Gate (~80m)",
    accommodationBasis: "Double / Quad Sharing",
    pricePerPerson: 168000,
    currency: "INR",
    seatsAvailable: 14,
    seatsTotal: 30,
    imageUrl: "/images/hero/makkah-poster.jpg",
    shortDescription:
      "7 nights in Makkah and 7 nights in Madinah with private Haramain high-speed rail transfers, guided Ziyarat, and scholar-led orientation.",
    fullDescription:
      "Designed for families and elders seeking serene proximity to both Holy Mosques. Includes visa processing support, return flights, buffet breakfast, private ground logistics, and bilingual pilgrimage guides.",
    features: [
      { id: "f1", title: "Umrah Visa Processing Assistance", isIncluded: true },
      { id: "f2", title: "Round-trip International Airfare", isIncluded: true },
      { id: "f3", title: "Haramain High-Speed Rail (Makkah ↔ Madinah)", isIncluded: true },
      { id: "f4", title: "Guided Historical Ziyarat in Makkah & Madinah", isIncluded: true },
      { id: "f5", title: "24/7 On-Ground Bilingual Coordinator", isIncluded: true },
      { id: "f6", title: "Complimentary Ihram & Travel Kit", isIncluded: true },
    ],
  },
  {
    id: "pkg-umrah-executive",
    slug: "executive-10-day-umrah-journey",
    name: "Executive 10-Night Umrah Journey",
    pilgrimageType: "UMRAH",
    tier: "EXECUTIVE",
    durationDays: 11,
    durationNights: 10,
    departureCities: ["Mumbai", "New Delhi", "Chennai", "Lucknow"],
    departureDate: "2027-01-20T00:00:00.000Z",
    makkahHotel: "Jabal Omar Hyatt Regency / Conrad (or equivalent)",
    makkahDistance: "3–5 min walk to Masjid al-Haram",
    madinahHotel: "Pullman Zamzam Madinah (or equivalent)",
    madinahDistance: "150m to Al-Masjid an-Nabawi",
    accommodationBasis: "Quad / Triple Sharing",
    pricePerPerson: 124500,
    currency: "INR",
    seatsAvailable: 18,
    seatsTotal: 40,
    imageUrl: "/images/hero/madinah-poster.jpg",
    shortDescription:
      "Balanced 10-night spiritual itinerary ideal for working professionals and couples, with curated hotel stays and guided rituals.",
    fullDescription:
      "A thoughtfully paced pilgrimage featuring vetted hotels near the Haramain, air-conditioned coach transfers, Ziyarat tours, and pre-departure Manasik workshops.",
    features: [
      { id: "f7", title: "Umrah Visa Documentation Support", isIncluded: true },
      { id: "f8", title: "Return Flights & Airport Transfers", isIncluded: true },
      { id: "f9", title: "Daily Breakfast & Dinner Buffet", isIncluded: true },
      { id: "f10", title: "Guided Ziyarat (Uhud, Quba, Arafat, Mina)", isIncluded: true },
      { id: "f11", title: "Pre-Departure Manasik Orientation", isIncluded: true },
    ],
  },
  {
    id: "pkg-hajj-royal",
    slug: "guided-21-day-royal-hajj-expedition",
    name: "Guided 21-Day Royal Hajj Program",
    pilgrimageType: "HAJJ",
    tier: "ROYAL",
    durationDays: 21,
    durationNights: 20,
    departureCities: ["Mumbai", "New Delhi", "Hyderabad"],
    departureDate: "2027-05-10T00:00:00.000Z",
    makkahHotel: "Abraj Al Bait / Jabal Omar 5-Star Residence",
    makkahDistance: "Direct Haram Courtyards",
    madinahHotel: "Central Markazia 5-Star Hotel",
    madinahDistance: "Under 120m to Masjid an-Nabawi",
    accommodationBasis: "Double / Triple Sharing",
    pricePerPerson: 645000,
    currency: "INR",
    seatsAvailable: 9,
    seatsTotal: 25,
    imageUrl: "/images/hero/makkah-poster.jpg",
    shortDescription:
      "Comprehensive scholar-accompanied Hajj program with Mina & Arafat camp coordination, dedicated medical escort, and full logistics.",
    fullDescription:
      "Subject to official Nusuk / Hajj Ministry quota regulations and seasonal schedules. Our team manages documentation, pre-Hajj training seminars, Mashair transport, and attentive ground support.",
    features: [
      { id: "f12", title: "Official Hajj Registration & Visa Guidance", isIncluded: true },
      { id: "f13", title: "Dedicated Islamic Scholar & Group Leader", isIncluded: true },
      { id: "f14", title: "Mina, Arafat & Muzdalifah Camp Logistics", isIncluded: true },
      { id: "f15", title: "Full-Board Indian & Continental Meals", isIncluded: true },
      { id: "f16", title: "Dedicated Medical & Elder Care Support", isIncluded: true },
    ],
  },
];

export const SAMPLE_TESTIMONIALS = [
  {
    id: "test-1",
    customerName: "Tariq & Amina Siddiqui",
    location: "Mumbai, India",
    packageLabel: "Sample Departure Kit Review",
    review:
      "The Complete Umrah Departure Kit arrived neatly boxed within three days. Having the breathable cotton Ihram, hidden-zipper belt, and laminated Dua guide ready in one bundle saved us hours of shopping.",
    rating: 5,
    isSample: true,
  },
  {
    id: "test-2",
    customerName: "Dr. Farhan Qureshi",
    location: "Hyderabad, India",
    packageLabel: "Sample Ihram & Belt Review",
    review:
      "The 650 GSM combed cotton Ihram and anti-theft waist belt held up comfortably throughout Tawaf and Sa'i. Zero skin irritation even in the afternoon sun.",
    rating: 5,
    isSample: true,
  },
  {
    id: "test-3",
    customerName: "Zainab & Yusuf Khan",
    location: "New Delhi, India",
    packageLabel: "Sample Prayer Mat Review",
    review:
      "We ordered two Madinah Memory-Foam Sajjadahs for our elderly parents along with the complimentary gift wrap. The cushioning made a noticeable difference on the marble courtyards.",
    rating: 5,
    isSample: true,
  },
];

export const SAMPLE_FAQS = [
  {
    id: "faq-1",
    category: "Ihram & Sizing",
    question: "What makes 650 GSM combed cotton Ihram suitable for Makkah and Madinah?",
    answer:
      "Combed cotton removes short fibers for a softer, more breathable weave that stays cool under desert sun while providing secure coverage and absorbency throughout Tawaf and Sa'i.",
  },
  {
    id: "faq-2",
    category: "Departure Kits",
    question: "Are the hygiene and care items in your travel kits fragrance-free?",
    answer:
      "Yes. Every soap, moisturizing stick, and personal care item included in our Hajj and Umrah Departure Kits is strictly fragrance-free so you can use them comfortably while in the state of Ihram.",
  },
  {
    id: "faq-3",
    category: "Orders & Shipping",
    question: "How long does delivery take for Hajj and Umrah store essentials?",
    answer:
      "Orders across major Indian cities typically arrive within 3 to 5 business days. Express dispatch is available for urgent departures, and orders above ₹2,499 qualify for complimentary standard shipping.",
  },
  {
    id: "faq-4",
    category: "Payments & Promos",
    question: "What payment methods and promo codes are supported at checkout?",
    answer:
      "Pay in full when your order arrives. Enter your coupon in the shopping bag to check current offers and minimums.",
  },
  {
    id: "faq-5",
    category: "Returns & Bulk Orders",
    question: "Can we return unopened items or order custom kits for a family group?",
    answer:
      "Unused, unopened store products in original packaging may be returned within 7 days of delivery. For family or community bulk gift orders, submit a custom store request on the Contact page for tailored pricing.",
  },
];
