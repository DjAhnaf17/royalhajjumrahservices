import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidSignature, markRazorpayPaymentCaptured } from "@/lib/razorpay";

/**
 * Razorpay calls this server-to-server, so payments are recorded even when the
 * customer closes the browser before the checkout callback runs.
 * Dashboard → Account & Settings → Webhooks: point it at
 * /api/payments/razorpay/webhook with events payment.captured, order.paid and
 * payment.failed, and put the same secret in RAZORPAY_WEBHOOK_SECRET.
 */
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Webhook secret is not configured." },
      { status: 503 }
    );
  }

  // The signature covers the exact raw body, so read it as text first.
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  if (!isValidSignature(body, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  let event: {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string } };
    };
  };
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const payment = event.payload?.payment?.entity;
  if (!payment?.id || !payment.order_id) {
    // Events we don't track; acknowledge so Razorpay doesn't retry.
    return NextResponse.json({ received: true });
  }

  try {
    if (event.event === "payment.captured" || event.event === "order.paid") {
      await markRazorpayPaymentCaptured({
        razorpayOrderId: payment.order_id,
        razorpayPaymentId: payment.id,
      });
    } else if (event.event === "payment.failed") {
      const record = await prisma.payment.findUnique({
        where: { providerOrderId: payment.order_id },
        select: { id: true, orderId: true, status: true },
      });
      // A failed attempt can be followed by a successful retry; never undo a capture.
      if (record && record.status !== "CAPTURED") {
        await prisma.$transaction([
          prisma.payment.update({
            where: { id: record.id },
            data: { status: "FAILED", providerPaymentId: payment.id },
          }),
          prisma.order.update({
            where: { id: record.orderId },
            data: { paymentStatus: "FAILED" },
          }),
        ]);
      }
    }
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    // 500 makes Razorpay retry later.
    return NextResponse.json({ error: "Processing failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
