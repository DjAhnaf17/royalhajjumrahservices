import { prisma } from "@/lib/prisma";
import { formatCurrency as money } from "@/lib/utils";
import Link from "next/link";
export function periodStart(period: string, now = new Date()) {
  const day = new Date(now.getTime() + 19800000);
  day.setUTCHours(0, 0, 0, 0);
  if (period === "week")
    day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  if (period === "month") day.setUTCDate(1);
  return new Date(day.getTime() - 19800000);
}
export async function Analytics({ period }: { period?: string }) {
  const range = period === "day" || period === "week" ? period : "month";
  const [orders, stock] = await Promise.all([
    prisma.order.findMany({
      where: {
        createdAt: { gte: periodStart(range) },
        status: { notIn: ["RETURNED", "REFUNDED", "CANCELLED"] },
        paymentStatus: { not: "REFUNDED" },
      },
      select: {
        id: true,
        userId: true,
        customerEmail: true,
        subtotal: true,
        discountAmount: true,
        totalAmount: true,
        paymentStatus: true,
        saleCost: true,
        items: {
          select: {
            productName: true,
            variantName: true,
            quantity: true,
            sku: true,
          },
        },
      },
    }),
    prisma.inventory.findMany({
      include: { variant: { include: { cost: true } }, product: true },
    }),
  ]);
  const sellers = new Map<string, number>(),
    customers = new Map<string, { count: number; amount: number }>();
  let paid = 0,
    sales = 0,
    profit = 0,
    unknown = 0,
    valuation = 0,
    missing = 0,
    retail = 0;
  for (const o of orders) {
    const value = Number(o.subtotal) - Number(o.discountAmount);
    sales += value;
    const customer = customers.get(o.customerEmail) ?? { count: 0, amount: 0 };
    customer.count++;
    customer.amount += value;
    customers.set(o.customerEmail, customer);
    for (const item of o.items) {
      const name = [item.productName, item.variantName, item.sku]
        .filter(Boolean)
        .join(" · ");
      sellers.set(name, (sellers.get(name) ?? 0) + item.quantity);
    }
    if (o.paymentStatus === "CAPTURED") {
      paid += Number(o.totalAmount);
      if (o.saleCost) profit += value - Number(o.saleCost.amount);
      else unknown++;
    }
  }
  for (const row of stock) {
    retail +=
      row.quantity *
      (Number(row.product.price) + Number(row.variant?.priceDelta ?? 0));
    if (row.variant?.cost)
      valuation += row.quantity * Number(row.variant.cost.amount);
    else if (row.quantity) missing++;
  }
  return (
    <>
      <div className="line justify-between">
        <h2>Sales & inventory</h2>
        <div className="line">
          {[
            ["day", "Today"],
            ["week", "This week"],
            ["month", "This month"],
          ].map(([key, label]) => (
            <Link
              key={key}
              className={"action " + (key === range ? "" : "secondary")}
              href={"/admin/store?view=analytics&period=" + key}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
      <p className="muted">
        Order creation dates in India, weeks from Monday. Excludes
        cancellations, completed returns and refunds. Sales are after discounts
        and exclude shipping.
      </p>
      <div className="fields">
        {[
          ["Orders", orders.length],
          ["Product sales", money(sales)],
          ["Collected incl. shipping", money(paid)],
          ["Gross profit on paid orders", money(profit)],
          ["Stock at cost today", money(valuation)],
          ["Stock at retail today", money(retail)],
        ].map(([k, v]) => (
          <div key={k} className="sheet">
            <p className="muted">{k}</p>
            <strong className="metric">{v}</strong>
          </div>
        ))}
      </div>
      <p className="notice">
        Gross profit excludes {unknown} paid orders with missing historical
        costs. Current stock value includes drafts and archived units. {missing}{" "}
        stocked options lack costs and are excluded from cost valuation.
      </p>
      <section className="sheet stack">
        <h2>Best sellers by units ordered</h2>
        {!sellers.size && "No sales for this period."}
        {[...sellers]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 15)
          .map(([name, count]) => (
            <div key={name} className="line justify-between">
              <span>{name}</span>
              <strong>{count}</strong>
            </div>
          ))}
      </section>
      <section className="sheet stack">
        <h2>Customer purchases</h2>
        <p className="muted">
          Grouped by checkout email. Select a customer to see their orders.
        </p>
        {[...customers]
          .sort((a, b) => b[1].amount - a[1].amount)
          .map(([email, v]) => (
            <Link
              className="line justify-between"
              href={"/admin/orders?q=" + encodeURIComponent(email)}
              key={email}
            >
              <span className="break-all underline">{email}</span>
              <span>
                {v.count} orders · {money(v.amount)}
              </span>
            </Link>
          ))}
      </section>
    </>
  );
}
