import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  Truck,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";
import { ist } from "@/lib/order-policy";
import { formatCurrency } from "@/lib/utils";
import { StatusPill } from "@/components/admin/status-pill";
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
  const card =
    "rounded-2xl bg-white p-6 border border-[#E0D3C0] shadow-xs space-y-5 break-words print:shadow-none print:border-stone-300";

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10 space-y-6">
      <div className="space-y-3">
        <Link
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9E7C22] transition-colors hover:text-[#241A13] print:hidden"
          href="/admin/orders"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Orders
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E0D3C0] pb-5">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D0B09] break-all">
              {o.orderNumber}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={o.status} />
              <StatusPill status={o.paymentStatus} />
              <span className="inline-flex items-center gap-1 text-xs text-[#665848]">
                <Clock className="h-3.5 w-3.5" />
                {ist(o.createdAt)} IST
              </span>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#665848]">
              Order Total
            </p>
            <p className="font-serif text-3xl font-bold text-[#0D0B09]">
              {money(o.totalAmount)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 print:block print:space-y-6">
        {/* Left: Invoice & Customer Summary */}
        <section className={card + " lg:col-span-7"}>
          <div className="space-y-3 border-b border-[#EFE7DA] pb-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#9E7C22]" />
              <h2 className="font-serif text-xl font-bold text-[#0D0B09]">
                {o.customerName}
              </h2>
            </div>

            <div className="grid gap-2 text-xs sm:text-sm text-[#665848] sm:grid-cols-2">
              <span className="inline-flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#9E7C22]" />
                <span className="truncate">{o.customerEmail}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#9E7C22]" />
                {o.customerPhone}
              </span>
            </div>

            <p className="flex items-start gap-2 text-xs sm:text-sm text-[#14100C]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E7C22]" />
              <span>
                {Object.values(o.shippingAddress ?? {})
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </p>

            {o.notes && (
              <div className="rounded-xl border border-[#D4AF37]/30 bg-[#FBF8F3] px-3.5 py-2.5 text-xs text-[#241A13]">
                <strong className="uppercase tracking-wider text-[#9E7C22]">
                  Customer note:
                </strong>{" "}
                {o.notes}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#665848]">
              Order Items
            </h3>
            <div className="divide-y divide-[#EFE7DA]">
              {o.items.map((i) => (
                <div
                  key={i.id}
                  className="flex items-start justify-between gap-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#0D0B09]">
                      {i.productName}
                      {i.variantName ? (
                        <span className="font-normal text-[#665848]">
                          {" "}
                          · {i.variantName}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-[#665848]">
                      {i.quantity} × {money(i.unitPrice)}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-[#0D0B09]">
                    {money(i.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-[#E0D3C0] pt-4 text-sm">
            <div className="flex justify-between text-[#665848]">
              <span>Subtotal</span>
              <span className="tabular-nums">{money(o.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#665848]">
              <span>Discount {o.promoCode}</span>
              <span className="tabular-nums">{money(o.discountAmount)}</span>
            </div>
            <div className="flex justify-between text-[#665848]">
              <span>Shipping</span>
              <span className="tabular-nums">{money(o.shippingFee)}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#EFE7DA] pt-3">
              <span className="font-serif text-lg font-bold text-[#0D0B09]">
                Total
              </span>
              <span className="font-serif text-2xl font-bold tabular-nums text-[#0D0B09]">
                {money(o.totalAmount)}
              </span>
            </div>
          </div>

          <div className="grid gap-3 border-t border-[#EFE7DA] pt-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#EFE7DA] bg-[#FBF8F3] p-3 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#665848]">
                <CreditCard className="h-3.5 w-3.5 text-[#9E7C22]" />
                Payments
              </p>
              {o.payments.map((p, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="font-semibold text-[#0D0B09]">
                    {p.provider} · {money(p.amount)}
                  </span>
                  <StatusPill status={p.status} />
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#EFE7DA] bg-[#FBF8F3] p-3 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#665848]">
                <Truck className="h-3.5 w-3.5 text-[#9E7C22]" />
                Courier &amp; Tracking
              </p>
              {o.courier || o.trackingNumber ? (
                <p className="text-xs font-medium text-[#0D0B09]">
                  {[o.courier, o.trackingNumber].filter(Boolean).join(" · ")}
                </p>
              ) : (
                <p className="text-xs text-[#665848]">Not dispatched yet</p>
              )}
            </div>
          </div>
        </section>

        {/* Right: Actions Panel */}
        <section className={card + " h-fit lg:col-span-5 print:hidden"}>
          <h2 className="font-serif text-xl font-bold text-[#0D0B09] border-b border-[#EFE7DA] pb-3">
            Manage Order
          </h2>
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

      {/* Activity Timeline */}
      <section className={card + " print:hidden"}>
        <h2 className="font-serif text-2xl font-bold text-[#0D0B09] border-b border-[#EFE7DA] pb-3">
          Activity Timeline
        </h2>
        {!o.events.length ? (
          <p className="py-4 text-sm text-[#665848]">
            No changes recorded yet.
          </p>
        ) : (
          <ol className="relative ml-2 border-l border-[#D4AF37]/40 space-y-5 pl-6 pt-1">
            {o.events.map((e) => {
              const before = e.before as Record<string, string>;
              const after = e.after as Record<string, string>;
              const diffs = Object.keys(after)
                .filter(
                  (k) =>
                    after[k] !== before[k] &&
                    after[k] &&
                    !["amount", "currency"].includes(k)
                )
                .map((k) =>
                  [k, before[k], after[k]].filter(Boolean).join(" → ")
                );
              return (
                <li key={e.id} className="relative space-y-1.5 text-sm">
                  <span className="absolute -left-[30px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-[#D4AF37] shadow-xs" />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#F5EFE6] px-2 py-0.5 text-[11px] font-semibold text-[#241A13]">
                      {e.actor}
                    </span>
                    <span className="font-semibold capitalize text-[#0D0B09]">
                      {e.action}
                    </span>
                    <span className="text-xs text-[#665848]">
                      {ist(e.createdAt)} IST
                    </span>
                  </div>
                  {(diffs.length > 0 || e.action === "payment") && (
                    <div className="flex flex-wrap gap-1.5">
                      {diffs.map((d) => (
                        <span
                          key={d}
                          className="rounded-lg border border-[#E0D3C0] bg-[#FBF8F3] px-2 py-0.5 font-mono text-[11px] text-[#241A13]"
                        >
                          {d}
                        </span>
                      ))}
                      {e.action === "payment" && (
                        <span className="rounded-lg border border-emerald-700/25 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-900">
                          {money(after.amount)}
                        </span>
                      )}
                    </div>
                  )}
                  {e.note && (
                    <p className="text-xs leading-relaxed text-[#665848]">
                      {e.note}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </main>
  );
}
