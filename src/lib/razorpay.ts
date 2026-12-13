import crypto from "crypto";
import { prisma } from "@/lib/prisma";

/** True when real Razorpay API keys are configured on the server. */
export function razorpayConfigured(): boolean {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  return Boolean(keyId && secret && !keyId.includes("xxxx"));
}

/** Constant-time comparison of a hex HMAC-SHA256 signature. */
export function isValidSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Records a successful Razorpay payment against the order it was created for.
 * Safe to call more than once (checkout callback and webhook may both arrive).
 * Returns the order number, or null if no matching payment exists.
 */
export async function markRazorpayPaymentCaptured(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature?: string;
}): Promise<string | null> {
  const payment = await prisma.payment.findUnique({
    where: { providerOrderId: input.razorpayOrderId },
    include: { order: { select: { orderNumber: true, status: true } } },
  });
  if (!payment) return null;

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: {
        providerPaymentId: input.razorpayPaymentId,
        ...(input.signature ? { providerSignature: input.signature } : {}),
        status: "CAPTURED",
      },
    }),
    prisma.order.update({
      where: { id: payment.orderId },
      data: {
        paymentStatus: "CAPTURED",
        // Don't move an order backwards if the admin has already progressed it.
        ...(payment.order.status === "PENDING" ? { status: "CONFIRMED" } : {}),
      },
    }),
  ]);

  return payment.order.orderNumber;
}
