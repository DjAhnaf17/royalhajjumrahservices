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
  currency: CurrencyCode = "INR"
): number {
  const rate = INR_CONVERSION_RATES[currency] ?? 1;
  return amountInInr * rate;
}

export function formatCurrency(
  amountInInr: number | string,
  currency: CurrencyCode = "INR"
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
    maximumFractionDigits: currency === "INR" ? 0 : 2,
  }).format(converted);
}

export function generateReferenceCode(prefix: string): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${datePart}-${randomPart}`;
}

export interface PromoEvaluation {
  valid: boolean;
  code: string;
  discountAmount: number;
  message: string;
}

export function evaluatePromoCode(
  rawCode: string,
  subtotalInInr: number
): PromoEvaluation {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, code: "", discountAmount: 0, message: "Enter a promo code." };
  }

  if (code === "UMRAH10") {
    const discountAmount = Math.round(subtotalInInr * 0.1);
    return {
      valid: true,
      code,
      discountAmount,
      message: "10% Pilgrim Essentials discount applied.",
    };
  }

  if (code === "PILGRIM500") {
    if (subtotalInInr < 3000) {
      return {
        valid: false,
        code,
        discountAmount: 0,
        message: "PILGRIM500 requires a minimum subtotal of ₹3,000.",
      };
    }
    return {
      valid: true,
      code,
      discountAmount: 500,
      message: "₹500 bundle savings applied.",
    };
  }

  return {
    valid: false,
    code,
    discountAmount: 0,
    message: "Invalid promo code. Try UMRAH10 or PILGRIM500.",
  };
}
