import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { isValidSignature, markRazorpayPaymentCaptured } from "@/lib/razorpay";

const verifySchema = z.object({
  orderNumber: z.string().min(4),
  razorpay_order_id: z.string().min(4),
  razorpay_payment_id: z.string().min(4),
  razorpay_signature: z.string().min(4),
});

export async function POST(req: Request) {
  try {
    const parsed = verifySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { verified: false, error: "Invalid payment signature payload." },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { verified: false, error: "Payment secret is not configured." },
        { status: 500 }
      );
    }

    const {
      orderNumber,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = parsed.data;

    if (
      !isValidSignature(
        `${razorpay_order_id}|${razorpay_payment_id}`,
        razorpay_signature,
        secret
      )
    ) {
      return NextResponse.json(
        { verified: false, error: "Invalid Razorpay payment signature." },
        { status: 400 }
      );
    }

    // The signature proves this Razorpay order was paid. Make sure it is the
    // payment for *this* order, so one payment can't confirm another order.
    const payment = await prisma.payment.findUnique({
      where: { providerOrderId: razorpay_order_id },
      select: { order: { select: { orderNumber: true } } },
    });
    if (!payment || payment.order.orderNumber !== orderNumber) {
      return NextResponse.json(
        { verified: false, error: "This payment does not match the order." },
        { status: 400 }
      );
    }

    await markRazorpayPaymentCaptured({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    return NextResponse.json({ verified: true, orderNumber });
  } catch (error) {
    console.error("Razorpay verify error:", error);
    return NextResponse.json(
      { verified: false, error: "Internal payment verification error." },
      { status: 500 }
    );
  }
}
