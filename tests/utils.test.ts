import {discount} from "@/lib/store";
import { describe, expect, it } from "vitest";
import {
  convertFromINR,
  formatCurrency,
  generateReferenceCode,
} from "@/lib/utils";
import { siteConfig } from "@/config/site";

describe("Utility & Pricing Helpers", () => {
  it("formats INR currency cleanly without decimals", () => {
    expect(formatCurrency(1899, "INR")).toBe("₹1,899");
  });

  it("converts INR to USD and SAR deterministically", () => {
    expect(convertFromINR(1000, "USD")).toBe(12);
    expect(convertFromINR(1000, "SAR")).toBe(45);
  });

  it("evaluates promo codes UMRAH10 and PILGRIM500 accurately", () => {
    const base={active:true,expiresAt:null}
    const fixed={...base,code:'PILGRIM500',value:500,percent:false,minimum:3000}
    const tenOff = discount({...base,code:'UMRAH10',value:10,percent:true,minimum:0},2000);
    expect(tenOff.valid).toBe(true);
    expect(tenOff.discountAmount).toBe(200);

    const minNotMet = discount(fixed, 2500);
    expect(minNotMet.valid).toBe(false);

    const minMet = discount(fixed, 3500);
    expect(minMet.valid).toBe(true);
    expect(minMet.discountAmount).toBe(500);
  });

  it("generates unique uppercase reference codes with prefix", () => {
    const code1 = generateReferenceCode("INQ");
    const code2 = generateReferenceCode("INQ");
    expect(code1).toMatch(/^INQ-\d{6}-[A-Z0-9]{5}$/);
    expect(code1).not.toBe(code2);
  });

  it("builds valid WhatsApp concierge link", () => {
    const link = siteConfig.getWhatsAppLink("Hello Makkah");
    expect(link).toContain("https://wa.me/");
    expect(link).toContain("Hello%20Makkah");
  });
});
