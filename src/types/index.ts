export type CurrencyCode = "INR" | "USD" | "SAR";

export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  subtitle?: string | null;
  categoryName: string;
  categorySlug: string;
  price: number;
  compareAtPrice?: number | null;
  currency: string;
  primaryImage: string;
  primaryImageAlt: string;
  stockQuantity: number;
  averageRating: number | null;
  reviewCount: number;
  isFeatured: boolean;
  isBestseller?:boolean
  description?:string
  highlights?:string[]
  gallery?:string[]
  options?:{id:string; name:string; color:string|null;size:string|null;price:number;stock:number;gallery:string[]}[]
  defaultVariantId?: string | null;
  defaultVariantName?: string | null;
}

export interface CartItemData {
  id: string;
  productId: string;
  variantId?: string | null;
  slug: string;
  name: string;
  variantName?: string | null;
  image: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export interface TravelPackageData {
  id: string;
  slug: string;
  name: string;
  pilgrimageType: "HAJJ" | "UMRAH" | "CUSTOM_PILGRIMAGE" | "VISA_ONLY";
  tier: "ESSENTIAL" | "EXECUTIVE" | "ROYAL";
  durationDays: number;
  durationNights: number;
  departureCities: string[];
  departureDate: string | null;
  makkahHotel: string;
  makkahDistance: string;
  madinahHotel: string;
  madinahDistance: string;
  accommodationBasis: string;
  pricePerPerson: number;
  currency: string;
  seatsAvailable: number;
  seatsTotal: number;
  imageUrl: string | null;
  shortDescription: string;
  fullDescription: string;
  features: {
    id: string;
    title: string;
    detail?: string | null;
    isIncluded: boolean;
  }[];
}
