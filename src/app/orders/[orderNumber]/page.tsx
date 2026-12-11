import React from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  let order: Awaited<ReturnType<typeof prisma.order.findUnique<{
    where: { orderNumber: string };
    include: { items: true };
  }>>> = null;

  const url = process.env.DATABASE_URL;
  if (url && !url.includes("[PROJECT_REF]")) {
    try {
      order = await prisma.order.findUnique({
        where: { orderNumber },
        include: { items: true },
      });
    } catch {
      order = null;
    }
  }

  return (
    <div className="bg-ivory py-16 lg:py-24">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="rounded-3xl border border-gold/40 bg-white p-8 sm:p-10 shadow-lg space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-deep/10 text-emerald-deep">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="space-y-2">
            <Badge variant="gold">Order Recorded</Badge>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-forest">
              Thank You for Your Order
            </h1>
            <p className="text-sm text-muted-foreground">
              Order Reference:{" "}
              <strong className="font-mono text-forest">{orderNumber}</strong>
            </p>
          </div>

          {order ? (
            <div className="rounded-2xl border border-border bg-ivory/60 p-5 text-left space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="font-semibold text-forest">Status</span>
                <Badge>{order.status}</Badge>
              </div>
              <div className="space-y-1.5">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.productName} × {item.quantity}
                    </span>
                    <span className="font-medium">
                      {formatCurrency(Number(item.lineTotal))}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-bold text-forest">
                <span>Total</span>
                <span>{formatCurrency(Number(order.totalAmount))}</span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-ivory/60 p-5 text-sm text-muted-foreground flex items-center justify-center gap-2">
              <Package className="h-4 w-4 text-emerald-deep" />
              <span>
                Your order reference has been generated. Connect PostgreSQL to
                persist live tracking history.
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild>
              <Link href="/shop">Continue Shopping</Link>
            </Button>
            <Button asChild variant="outline">
              <a
                href={siteConfig.getWhatsAppLink(
                  `Assalamu Alaikum! Checking status for order ${orderNumber}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                Track via WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
