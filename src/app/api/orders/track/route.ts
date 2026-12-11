import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && !url.includes("[PROJECT_REF]") && !url.includes("[PASSWORD]"));
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get("orderNumber")?.trim();
  const email = searchParams.get("email")?.trim().toLowerCase();

  if (!orderNumber || !email) {
    return NextResponse.json(
      { error: "Order number and email address are required." },
      { status: 400 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Order tracking requires an active PostgreSQL connection." },
      { status: 503 }
    );
  }

  const order = await prisma.order.findFirst({
    where: {
      orderNumber,
      customerEmail: email,
    },
    include: {
      items: { select: { productName: true, quantity: true, lineTotal: true } },
    },
  });

  if (!order) {
    return NextResponse.json(
      { error: "No matching order found for that order number and email." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    trackingNumber: order.trackingNumber,
    totalAmount: Number(order.totalAmount),
    items: order.items.map((i) => ({
      productName: i.productName,
      quantity: i.quantity,
      lineTotal: Number(i.lineTotal),
    })),
    createdAt: order.createdAt,
  });
}
