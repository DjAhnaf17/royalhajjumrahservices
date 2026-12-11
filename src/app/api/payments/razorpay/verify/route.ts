import { NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const verifySchema = z.object({
  orderNumber: z.string().min(4),
  razorpay_order_id: z.string().min(4),
  razorpay_payment_id: z.string().min(4),
  razorpay_signature: z.string().min(4),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = verifySchema.safeParse(json);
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

    const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    const isAuthentic = crypto.timingSafeEqual(
      Buffer.from(expectedSignature, "utf8"),
      Buffer.from(razorpay_signature, "utf8")
    );

    if (!isAuthentic) {
      return NextResponse.json(
        { verified: false, error: "Invalid Razorpay payment signature." },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.payment.updateMany({
        where: { providerOrderId: razorpay_order_id },
        data: {
          providerPaymentId: razorpay_payment_id,
          providerSignature: razorpay_signature,
          status: "CAPTURED",
        },
      }),
      prisma.order.update({
        where: { orderNumber },
        data: {
          status: "CONFIRMED",
          paymentStatus: "CAPTURED",
        },
      }),
    ]);

    return NextResponse.json({ verified: true, orderNumber });
  } catch (error) {
    console.error("Razorpay verify error:", error);
    return NextResponse.json(
      { verified: false, error: "Internal payment verification error." },
      { status: 500 }
    );
  }
}
