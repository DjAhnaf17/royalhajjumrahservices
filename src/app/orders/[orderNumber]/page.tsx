import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import {website} from "@/lib/website";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const siteConfig=await website();
  const { orderNumber } = await params;

  async function loadOwnedOrder() {
    const user = await getCurrentUser();
    const token = (await cookies()).get("guestOrder")?.value;
    if (!user && !token) notFound();
    return prisma.order.findFirst({
      where: {
        orderNumber,
        ...(user ? { userId: user.id } : { userId: null, checkoutKey: token }),
      },
      include: {
        items: true,
        events: {
          where: {
            action: { in: ["Cancellation requested", "Return requested"] },
          },
          select: { action: true },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });
  }
  const order = await loadOwnedOrder();
  if (!order) notFound();
  const request =
    order.status === "DELIVERED"
      ? "Return requested"
      : ["PENDING", "CONFIRMED", "PROCESSING", "PACKED"].includes(order.status)
        ? "Cancellation requested"
        : null;
  const requested = order.events[0]?.action === request;
  async function requestReview(form: FormData) {
    "use server";
    const current = await loadOwnedOrder();
    const reason = String(form.get("reason") ?? "").trim();
    if (
      !current ||
      !request ||
      current.revision !== order!.revision ||
      current.events[0]?.action === request ||
      !reason ||
      reason.length > 500
    )
      return;
    await prisma.order.update({
      where: { id: current.id, revision: current.revision },
      data: {
        revision: { increment: 1 },
        ...(request === "Return requested"
          ? { status: "RETURN_REQUESTED" as const }
          : {}),
        events: {
          create: {
            action: request,
            actor: "Customer",
            before: { status: current.status },
            after: {
              status:
                request === "Return requested"
                  ? "RETURN_REQUESTED"
                  : current.status,
            },
            note: reason,
          },
        },
      },
    });
    revalidatePath("/orders/" + orderNumber);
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

          <div className="rounded-2xl border border-border bg-ivory/60 p-5 text-left space-y-3 text-sm">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="font-semibold text-forest">Status</span>
              <Badge>{order.status}</Badge>
            </div>
            <p>Payment · {order.paymentStatus}</p>
            <div>
              {order.courier} {order.trackingNumber}{" "}
              {order.trackingUrl?.startsWith("https://") && (
                <a className="underline" href={order.trackingUrl}>
                  Track parcel
                </a>
              )}
            </div>
            <div className="space-y-1.5">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>
                    {item.productName} {item.variantName} × {item.quantity}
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
          {request &&
            (requested ? (
              <p>{request} · Awaiting review</p>
            ) : (
              <details>
                <summary>
                  Request{" "}
                  {request === "Return requested" ? "return" : "cancellation"}
                </summary>
                <form className="grid gap-3" action={requestReview}>
                  <textarea
                    placeholder="Reason"
                    aria-label="Reason"
                    name="reason"
                    maxLength={500}
                    required
                  />
                  <Button type="submit">Submit for review</Button>
                </form>
              </details>
            ))}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild>
              <Link href="/shop">Continue Shopping</Link>
            </Button>
            <Button asChild variant="outline">
              <a
                href={siteConfig.getWhatsAppLink(
                  `Assalamu Alaikum! Checking status for order ${orderNumber}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Track via WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
