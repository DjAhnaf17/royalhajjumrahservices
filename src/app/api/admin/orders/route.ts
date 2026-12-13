import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import {
  deductStock,
  holdsStock,
  InsufficientStockError,
  restoreStock,
} from "@/lib/inventory";

const updateOrderSchema = z.object({
  orderId: z.string(),
  status: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
      "REFUNDED",
    ])
    .optional(),
  paymentStatus: z
    .enum(["PENDING", "AUTHORIZED", "CAPTURED", "FAILED", "REFUNDED"])
    .optional(),
  trackingNumber: z.string().max(100).optional(),
});

export async function PATCH(req: Request) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = updateOrderSchema.safeParse(
    await req.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order update" },
      { status: 400 }
    );
  }

  const { orderId, status, paymentStatus, trackingNumber } = parsed.data;

  try {
    const updated = await prisma.$transaction(
      async (tx) => {
        const current = await tx.order.findUnique({
          where: { id: orderId },
          include: { items: true },
        });
        if (!current) return null;

        // Keep inventory in step with the order: cancelling or refunding puts
        // the items back on the shelf; reopening a cancelled order takes them again.
        if (status && holdsStock(current.status) !== holdsStock(status)) {
          const lines = current.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            productName: item.productName,
            quantity: item.quantity,
          }));
          if (holdsStock(status)) await deductStock(tx, lines);
          else await restoreStock(tx, lines);
        }

        return tx.order.update({
          where: { id: orderId },
          data: {
            ...(status ? { status } : {}),
            ...(paymentStatus ? { paymentStatus } : {}),
            ...(trackingNumber !== undefined ? { trackingNumber } : {}),
          },
        });
      },
      { maxWait: 10_000, timeout: 20_000 }
    );

    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    revalidateCatalog();
    return NextResponse.json({ order: updated });
  } catch (error) {
    if (error instanceof InsufficientStockError) {
      return NextResponse.json(
        { error: `Can't reopen this order: ${error.message}` },
        { status: 409 }
      );
    }
    console.error("Order update error:", error);
    return NextResponse.json(
      { error: "Unable to update the order." },
      { status: 500 }
    );
  }
}
