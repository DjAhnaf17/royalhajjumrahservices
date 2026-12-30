import { variantLabel } from "./utils";
import { after } from "next/server";
import { Resend } from "resend";
import { siteConfig } from "@/config/site";
import { prisma } from "./prisma";
export function emailReady() {
  return Boolean(
    process.env.RESEND_API_KEY &&
    !process.env.RESEND_API_KEY.includes("xxxx") &&
    process.env.RESEND_FROM_EMAIL &&
    siteConfig.url.startsWith("https://"),
  );
}
export function queueRestockEmails() {
  if (process.env.NODE_ENV !== "test" && emailReady()) after(sendRestocks);
}
// Pending requests remain durable on provider errors. Resend deduplicates concurrent retries.
export async function sendRestocks() {
  if (!emailReady()) return;
  const mail = new Resend(process.env.RESEND_API_KEY);
  const requests = await prisma.restockRequest.findMany({
    where: {
      variant: {
        isActive: true,
        product: {
          isActive: true,
          archivedAt: null,
          category: { isActive: true },
        },
        inventory: {
          quantity: { gt: prisma.inventory.fields.reservedQuantity },
        },
      },
    },
    include: { variant: { include: { product: true } } },
    orderBy: { createdAt: "asc" },
    take: 25,
  });
  for (const r of requests) {
    const { product } = r.variant;
    const name = variantLabel(r.variant);
    const url = new URL("/products/" + product.slug, siteConfig.url);
    url.searchParams.set("option", r.variantId);
    const { error } = await mail.emails.send(
      {
        from: process.env.RESEND_FROM_EMAIL!,
        to: r.email,
        subject: "Back in stock • Royal Hajj and Umrah",
        text:
          "You asked us to let you know when " +
          product.name +
          " (" +
          name +
          ") was back in stock. View this option at " +
          url.href +
          "\nThis is a one-time stock alert.",
      },
      { idempotencyKey: "restock-" + r.id },
    );
    if (!error) await prisma.restockRequest.deleteMany({ where: { id: r.id } });
    await new Promise((resolve) => setTimeout(resolve, 550));
  }
}
