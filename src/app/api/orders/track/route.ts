import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(
    url && !url.includes("[PROJECT_REF]") && !url.includes("[PASSWORD]"),
  );
}

export async function POST(req: Request) {
  const data = await req.json().catch(() => null);
  const orderNumber =
    typeof data?.orderNumber === "string" ? data.orderNumber.trim() : "";
  const email =
    typeof data?.email === "string" ? data.email.trim().toLowerCase() : "";
  if (!orderNumber || !email) {
    return NextResponse.json(
      { error: "Order number and email address are required." },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Order tracking requires an active PostgreSQL connection." },
      { status: 503 },
    );
  }

  const user = await getCurrentUser();
  const order = await prisma.order.findFirst({
    where: {
      orderNumber,
      customerEmail: email,
      OR: [
        ...(user ? [{ userId: user.id }] : []),
        ...(/^RHU-[A-F0-9]{20}$/.test(orderNumber) ? [{ userId: null }] : []),
      ],
    },
    include: {
      items: { select: { productName: true, quantity: true, lineTotal: true } },
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "No matching order found for that order number and email." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    trackingNumber: order.trackingNumber,
    courier:order.courier,trackingUrl:order.trackingUrl,
    totalAmount: Number(order.totalAmount),
    items: order.items.map((i) => ({
      productName: i.productName,
      quantity: i.quantity,
      lineTotal: Number(i.lineTotal),
    })),
    createdAt: order.createdAt,
  });
}
