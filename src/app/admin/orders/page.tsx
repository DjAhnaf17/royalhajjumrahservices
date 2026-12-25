import { Bulk } from "./bulk";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  Search,
} from "lucide-react";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { searchOrders } from "@/lib/order-search";
import { ist } from "@/lib/order-policy";
import { formatCurrency } from "@/lib/utils";
import { StatusPill } from "@/components/admin/status-pill";

export default async function Orders({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await requireAdminUser();
  if (!admin) redirect("/login?redirect=/admin");

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams))
    if (typeof value === "string") params.set(key, value);

  const query = searchOrders(params);
  const requested = Math.min(1000000,Math.max(1,parseInt(params.get("page")||"1",10)||1));
  const loadPage=(page:number)=>prisma.order.findMany({
    ...query,skip:(page-1)*20,take:20,
    select:{
      id:true,revision:true,status:true,orderNumber:true,createdAt:true,
      customerName:true,customerPhone:true,paymentStatus:true,totalAmount:true,
      items:{select:{quantity:true}},
      payments:{select:{provider:true},take:1},
      events:{where:{action:"Cancellation requested"},select:{id:true},take:1},
    }
  });
  const [total,rows]=await Promise.all([prisma.order.count({where:query.where}),loadPage(requested)]);
  const pages=Math.max(1,Math.ceil(total/20));
  const page=Math.min(requested,pages);
  const orders=page===requested?rows:await loadPage(page);
  params.delete("page");

  const field =
    "h-10 rounded-xl border border-[#D8C9B4] bg-[#FBF8F3] px-3 text-sm text-[#14100C] min-w-0 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/25";

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10 space-y-6">
      <div className="space-y-4">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9E7C22] transition-colors hover:text-[#241A13]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Dashboard
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E0D3C0] pb-5">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D0B09]">
                Orders
              </h1>
              <span className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3 py-0.5 font-mono text-xs font-bold text-[#5C440D]">
                {total}
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#665848]">
              Filter, process, export, and inspect customer fulfilment.
            </p>
          </div>

          {admin.role === "ADMIN" && (
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={"/admin/orders/export?" + params}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#D8C9B4] bg-white px-4 text-xs font-semibold text-[#241A13] shadow-xs transition-colors hover:border-[#D4AF37] hover:bg-[#F5EFE6]"
              >
                <Download className="h-3.5 w-3.5 text-[#9E7C22]" />
                Export CSV
              </a>
              <Link
                href="/admin/orders/new"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#241A13] to-[#0D0B09] px-4 text-xs font-semibold text-[#F3E3B6] ring-1 ring-[#D4AF37]/35 shadow-sm transition-transform hover:scale-[1.01]"
              >
                <Plus className="h-3.5 w-3.5 text-[#D4AF37]" />
                New order
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Filter Bar Card */}
      <form className="rounded-2xl border border-[#E0D3C0] bg-white p-4 sm:p-5 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12 items-end">
          <label className="md:col-span-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#665848]">
              Search
            </span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#665848]" />
              <input
                className={field + " w-full pl-9"}
                name="q"
                defaultValue={params.get("q") ?? ""}
                aria-label="Search orders"
                placeholder="Reference, name, email or phone"
              />
            </div>
          </label>

          {Object.entries({
            status: OrderStatus,
            payment: PaymentStatus,
            sort: { desc: "Newest", oldest: "Oldest", amount: "Highest total" },
          }).map(([name, opts]) => (
            <label key={name} className="md:col-span-2 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#665848]">
                {name}
              </span>
              <select
                className={field + " w-full"}
                name={name}
                aria-label={name}
                defaultValue={params.get(name) ?? ""}
              >
                {name !== "sort" && <option value="">All {name} states</option>}
                {Object.entries(opts).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>
          ))}

          {["from", "to"].map((n) => (
            <label key={n} className="md:col-span-2 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#665848]">
                {n} (IST)
              </span>
              <input
                className={field + " w-full"}
                type="date"
                name={n}
                defaultValue={params.get(n) ?? ""}
              />
            </label>
          ))}

          <div className="md:col-span-8 flex flex-wrap items-center justify-end gap-2 pt-1">
            <Link
              href="/admin/orders"
              className="inline-flex h-10 items-center rounded-xl border border-[#D8C9B4] bg-white px-4 text-xs font-semibold text-[#665848] transition-colors hover:bg-[#EFE7DA] hover:text-[#0D0B09]"
            >
              Reset
            </Link>
            <button className="inline-flex h-10 items-center rounded-xl bg-gradient-to-r from-[#E6C86E] via-[#D4AF37] to-[#C89D28] px-5 text-xs font-bold text-[#0D0B09] shadow-xs transition-opacity hover:opacity-95 cursor-pointer">
              Apply filters
            </button>
          </div>
        </div>
      </form>

      {/* Orders List with Bulk Action */}
      <Bulk>
        <section className="overflow-hidden rounded-2xl border border-[#E0D3C0] bg-white shadow-xs">
          <div className="hidden md:grid md:grid-cols-[2.5rem_1.2fr_1.1fr_1.1fr_0.9fr] items-center gap-3 border-b border-[#E0D3C0] bg-[#F5EFE6]/70 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#665848]">
            <span />
            <span>Order</span>
            <span>Customer</span>
            <span>Fulfilment &amp; Payment</span>
            <span className="text-right">Total</span>
          </div>

          {!orders.length ? (
            <div className="px-6 py-14 text-center space-y-1">
              <p className="font-serif text-xl font-semibold text-[#0D0B09]">
                No matching orders
              </p>
              <p className="text-xs text-[#665848]">
                Try broadening your search or resetting active filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EFE7DA]">
              {orders.map((o) => {
                const units = o.items.reduce((a, b) => a + b.quantity, 0);
                const cancelRequested =
                  o.events.length > 0 &&
                  ["CONFIRMED", "PROCESSING", "PACKED", "PENDING"].includes(
                    o.status
                  );
                const selectable = o.status === "CONFIRMED" && !o.events.length;
                return (
                  <div
                    key={o.id}
                    className="flex items-center px-3 transition-colors hover:bg-[#FBF8F3] md:px-4"
                  >
                    <div className="flex w-8 shrink-0 items-center justify-center md:w-10">
                      {selectable && (
                        <input
                          aria-label={"Select " + o.orderNumber}
                          name="row"
                          type="checkbox"
                          className="h-4 w-4 rounded border-[#D8C9B4] accent-[#241A13] cursor-pointer"
                          value={JSON.stringify({
                            orderId: o.id,
                            revision: o.revision,
                          })}
                        />
                      )}
                    </div>

                    <Link
                      href={"/admin/orders/" + o.id}
                      className="group grid flex-1 min-w-0 gap-3 py-4 text-sm md:grid-cols-[1.2fr_1.1fr_1.1fr_0.9fr] md:items-center"
                    >
                      <div className="min-w-0">
                        <strong className="font-mono text-xs sm:text-sm font-bold text-[#0D0B09] break-all group-hover:text-[#9E7C22] transition-colors">
                          {o.orderNumber}
                        </strong>
                        <p className="text-xs text-[#665848]">
                          {ist(o.createdAt)} IST
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#14100C]">
                          {o.customerName}
                        </p>
                        <p className="truncate text-xs text-[#665848]">
                          {o.customerPhone}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusPill status={o.status} />
                          <StatusPill status={o.paymentStatus} />
                        </div>
                        {cancelRequested ? (
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-800">
                            <AlertTriangle className="h-3 w-3" />
                            Cancellation requested
                          </p>
                        ) : (
                          <p className="text-[11px] text-[#665848]">
                            {o.payments[0]?.provider ?? "COD"}
                          </p>
                        )}
                      </div>

                      <div className="md:text-right">
                        <strong className="font-serif text-base font-bold tabular-nums text-[#0D0B09]">
                          {formatCurrency(Number(o.totalAmount))}
                        </strong>
                        <p className="inline-flex md:justify-end items-center gap-1 text-xs text-[#665848] group-hover:text-[#9E7C22] transition-colors w-full">
                          {units} {units === 1 ? "unit" : "units"}
                          <ArrowRight className="h-3 w-3" />
                        </p>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </Bulk>

      {/* Pagination */}
      <nav
        aria-label="Pagination"
        className="flex items-center justify-center gap-3 pt-2"
      >
        {page > 1 ? (
          <Link
            href={"?" + params + "&page=" + (page - 1)}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-[#D8C9B4] bg-white px-4 text-xs font-semibold text-[#241A13] transition-colors hover:border-[#D4AF37] hover:bg-[#F5EFE6]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </Link>
        ) : (
          <span className="inline-flex h-9 items-center gap-1 rounded-full border border-[#EFE7DA] bg-[#F5EFE6]/50 px-4 text-xs font-medium text-[#665848]/50">
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </span>
        )}
        <span className="px-3 text-xs font-semibold text-[#665848] tabular-nums">
          Page {page} of {pages}
        </span>
        {page < pages ? (
          <Link
            href={"?" + params + "&page=" + (page + 1)}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-[#D8C9B4] bg-white px-4 text-xs font-semibold text-[#241A13] transition-colors hover:border-[#D4AF37] hover:bg-[#F5EFE6]"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <span className="inline-flex h-9 items-center gap-1 rounded-full border border-[#EFE7DA] bg-[#F5EFE6]/50 px-4 text-xs font-medium text-[#665848]/50">
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </span>
        )}
      </nav>
    </main>
  );
}
