import { cache } from "react";
import { z } from "zod";
import { unstable_cache } from "next/cache";
import { siteConfig } from "@/config/site";
import { prisma } from "@/lib/prisma";

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]+$/)
  .refine((p) => /^\d{8,15}$/.test(p.replace(/\D/g, "")));
const name = z.string().trim().min(2).max(100);
export const websiteSchema = z.object({
  headline: z.string().trim().max(125),
  announcements: z
    .string()
    .trim()
    .max(800)
    .refine((v) => v.split("\n").every((l) => l.trim().length <= 100)),
  supportEmail: z.email(),
  officeAddress: name.max(300),
  instagramHandle: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_.]{1,30}$/),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[1-9]\d{7,14}$/),
  firstName: name,
  firstPhone: phone,
  secondName: name,
  secondPhone: phone,
});
export const defaults = {
  headline: "",
  announcements: siteConfig.announcementMessages.join("\n"),
  supportEmail: siteConfig.supportEmail,
  officeAddress: siteConfig.officeAddress,
  instagramHandle: siteConfig.instagramHandle,
  whatsappNumber: siteConfig.whatsappNumber,
  firstName: siteConfig.contacts[0].name,
  firstPhone: siteConfig.contacts[0].phone,
  secondName: siteConfig.contacts[1].name,
  secondPhone: siteConfig.contacts[1].phone,
};
export const policies = [
  "privacy-policy",
  "shipping-policy",
  "refund-policy",
  "terms",
] as const;
export function readSettings(value: unknown) {
  const parsed = websiteSchema.safeParse(value);
  return parsed.success ? parsed.data : defaults;
}
const load = unstable_cache(
  async () => {
    const rows = await prisma.siteContent.findMany({
      where: {
        key: { in: ["website", "hero_media", ...policies] },
        isActive: true,
      },
      select: { key: true, metadata: true, title: true, body: true },
    });
    const web = rows.find((r) => r.key === "website");
    const settings = web
      ? readSettings(web.metadata)
      : {
          ...defaults,
          headline: rows.find((r) => r.key === "hero_media")?.title ?? "",
        };
    return {
      settings,
      policies: Object.fromEntries(
        rows.filter((r) => r.body).map((r) => [r.key, r.body]),
      ),
    };
  },
  ["public-website-v1"],
  { tags: ["website"], revalidate: 300 },
);
export const website = cache(async function website() {
  const { settings, policies } = await load().catch(() => ({
    settings: defaults,
    policies: {} as Record<string, string>,
  }));
  const contacts = siteConfig.contacts.map((c, i) => {
    const phone = i ? settings.secondPhone : settings.firstPhone;
    const digits = phone.replace(/\D/g, "");
    const number = digits.length === 10 ? "91" + digits : digits;
    return {
      ...c,
      name: i ? settings.secondName : settings.firstName,
      phone,
      telHref: "tel:+" + number,
      rawPhone: digits.slice(-10),
      whatsappNumber: number,
    };
  });
  return {
    ...siteConfig,
    ...settings,
    policies,
    contacts,
    contactPerson: contacts.map((c) => c.name).join(" & "),
    instagramUrl: "https://www.instagram.com/" + settings.instagramHandle + "/",
    announcementMessages: settings.announcements
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
  };
});
