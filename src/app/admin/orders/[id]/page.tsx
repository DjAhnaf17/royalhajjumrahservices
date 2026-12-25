import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";
import { ist } from "@/lib/order-policy";
import { formatCurrency } from "@/lib/utils";
import { Actions } from "./actions";
export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdminUser();
  if (!admin) redirect("/login?redirect=/admin");
  const o = await prisma.order.findUnique({
    where: { id: (await params).id },
    include: {
      items: true,
      payments: { select: { provider: true, status: true, amount: true } },
      events: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!o) notFound();
  const money = (n: unknown) => formatCurrency(Number(n));
  const card = "rounded-2xl bg-white p-6 border space-y-4 break-words";
  return (
    <main className="mx-auto max-w-6xl p-5 py-12 space-y-5">
      <Link className="print:hidden" href="/admin/orders">
        ← Orders
      </Link>
      <h1 className="text-3xl font-serif text-forest break-all">
        {o.orderNumber}
      </h1>
      <p>
        {ist(o.createdAt)} IST · {o.status} · {o.paymentStatus}
      </p>
      <div className="grid gap-6 lg:grid-cols-2 print:block">
        <section className={card}>
          <h2 className="text-xl font-semibold">{o.customerName}</h2>
          <p>
            {o.customerEmail} · {o.customerPhone}
          </p>
          <p>
            {Object.values(o.shippingAddress ?? {})
              .filter(Boolean)
              .join(", ")}
          </p>
          {o.notes && <p>Customer note · {o.notes}</p>}
          {o.items.map((i) => (
            <div
              key={i.id}
              className="flex justify-between gap-3 border-t pt-3"
            >
              <div>
                {i.productName} · {i.variantName}
                <p>
                  {i.quantity} × {money(i.unitPrice)}
                </p>
              </div>
              {money(i.lineTotal)}
            </div>
          ))}
          <p>
            Subtotal {money(o.subtotal)} · Discount {money(o.discountAmount)} ·
            Shipping {money(o.shippingFee)}
          </p>
          <p className="text-xl font-bold">Total {money(o.totalAmount)}</p>
          {o.payments.map((p, i) => (
            <p key={i}>
              {p.provider} · {p.status} · {money(p.amount)}
            </p>
          ))}
          <p>
            {o.courier} {o.trackingNumber}
          </p>
        </section>
        <section className={card + " print:hidden"}>
          <Actions
            id={o.id}
            status={o.status}
            paymentStatus={o.paymentStatus}
            admin={admin.role === "ADMIN"}
            revision={o.revision}
            cod={o.payments.length === 1 && o.payments[0].provider === "COD"}
            total={money(o.totalAmount)}
            trackingNumber={o.trackingNumber}
            courier={o.courier}
            trackingUrl={o.trackingUrl}
          />
        </section>
      </div>
      <section className={card + " print:hidden"}>
        <h2 className="font-serif text-2xl">Activity</h2>
        {!o.events.length && <p>No changes recorded yet.</p>}
        {o.events.map((e) => {
          const before = e.before as Record<string, string>,
            after = e.after as Record<string, string>;
          return (
            <div key={e.id} className="border-t pt-3 text-sm">
              <strong>
                {ist(e.createdAt)} IST · {e.actor}
              </strong>
              <p>
                {e.action} ·{" "}
                {Object.keys(after)
                  .filter(
                    (k) =>
                      after[k] !== before[k] &&
                      after[k] &&
                      !["amount", "currency"].includes(k),
                  )
                  .map((k) =>
                    [k, before[k], after[k]].filter(Boolean).join(" → "),
                  )
                  .join(" · ")}{" "}
                {e.action === "payment" && money(after.amount)}
              </p>
              <p>{e.note}</p>
            </div>
          );
        })}
      </section>
    </main>
  );
}
