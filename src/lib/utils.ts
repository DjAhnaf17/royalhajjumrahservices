import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CurrencyCode } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const INR_CONVERSION_RATES: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 0.012,
  SAR: 0.045,
};

export function convertFromINR(
  amountInInr: number,
  currency: CurrencyCode = "INR",
): number {
  const rate = INR_CONVERSION_RATES[currency] ?? 1;
  return amountInInr * rate;
}

export function formatCurrency(
  amountInInr: number | string,
  currency: CurrencyCode = "INR",
): string {
  const numeric =
    typeof amountInInr === "string" ? parseFloat(amountInInr) : amountInInr;
  if (Number.isNaN(numeric)) return "₹0";

  const converted = convertFromINR(numeric, currency);

  const localeMap: Record<CurrencyCode, string> = {
    INR: "en-IN",
    USD: "en-US",
    SAR: "en-SA",
  };

  return new Intl.NumberFormat(localeMap[currency] ?? "en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(converted);
}

export function generateReferenceCode(prefix: string): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${datePart}-${randomPart}`;
}

export function variantLabel(v: {
  name: string;
  color?: string | null;
  size?: string | null;
}) {
  return [...new Set([v.name, v.color, v.size].filter(Boolean))].join(" · ");
}
