import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  Search,
} from "lucide-react";
import { InquiryStatus, type TravelPackage } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";
import { ist } from "@/lib/order-policy";
import { formatCurrency } from "@/lib/utils";
import { StatusPill } from "@/components/admin/status-pill";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { save } from "./save";

const SECTION_META: Record<string, { title: string; subtitle: string }> = {
  inquiries: {
    title: "Booking Inquiries",
    subtitle: "Follow up on Hajj & Umrah travel requests and update lead notes.",
  },
  reports: {
    title: "Reports",
    subtitle: "Order value breakdown and top-selling essentials by IST range.",
  },
  activity: {
    title: "Order Activity",
    subtitle: "Chronological audit trail across all order updates.",
  },
  customers: {
    title: "Customers",
    subtitle: "Browse customer accounts, addresses, and paid order totals.",
  },
  inventory: {
    title: "Inventory",
    subtitle: "Adjust on-hand quantities and low-stock alert thresholds.",
  },
  categories: {
    title: "Categories",
    subtitle: "Organize storefront collections, slugs, and visibility.",
  },
  hajj: {
    title: "Hajj Packages",
    subtitle: "Create, edit, and publish Hajj departure packages.",
  },
  umrah: {
    title: "Umrah Packages",
    subtitle: "Create, edit, and publish Umrah departure packages.",
  },
  team: {
    title: "Admin Users",
    subtitle: "Review authorized staff and administrator accounts.",
  },
};

const card =
  "group rounded-2xl bg-white p-5 border border-[#E0D3C0] shadow-xs space-y-3 break-words transition-colors hover:border-[#D4AF37]/50";
const summaryClass =
  "flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[#0D0B09]";
const fields =
  "grid sm:grid-cols-2 gap-4 border-t border-[#EFE7DA] pt-4 [&_label]:space-y-1.5 [&_label]:block [&_label]:text-xs [&_label]:font-semibold [&_label]:text-[#241A13] [&_input:not([type=checkbox])]:h-10 [&_input:not([type=checkbox])]:w-full [&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:border-[#D8C9B4] [&_input:not([type=checkbox])]:bg-[#FBF8F3] [&_input:not([type=checkbox])]:rounded-xl [&_input:not([type=checkbox])]:px-3 [&_input:not([type=checkbox])]:text-sm [&_input:not([type=checkbox])]:font-normal [&_textarea]:w-full [&_textarea]:border [&_textarea]:border-[#D8C9B4] [&_textarea]:bg-[#FBF8F3] [&_textarea]:rounded-xl [&_textarea]:p-3 [&_textarea]:text-sm [&_textarea]:font-normal [&_select]:h-10 [&_select]:w-full [&_select]:border [&_select]:border-[#D8C9B4] [&_select]:bg-[#FBF8F3] [&_select]:rounded-xl [&_select]:px-3 [&_select]:text-sm [&_select]:font-normal [&_button]:inline-flex [&_button]:items-center [&_button]:justify-center [&_button]:h-10 [&_button]:bg-[#241A13] [&_button]:text-[#F3E3B6] [&_button]:rounded-xl [&_button]:px-5 [&_button]:text-xs [&_button]:font-semibold [&_button]:cursor-pointer [&_button]:hover:bg-[#0D0B09]";

function Identity({
  section,
  row,
}: {
  section: string;
  row?: { id: string; updatedAt: Date };
}) {
  return (
    <>
      <input type="hidden" name="section" value={section} />
      {row && (
        <>
          <input type="hidden" name="id" value={row.id} />
          <input
            type="hidden"
            name="updatedAt"
            value={row.updatedAt.toISOString()}
          />
        </>
      )}
    </>
  );
}

function PackageForm({
  section,
  row,
}: {
  section: string;
  row?: TravelPackage;
}) {
  return (
    <details className={card}>
      <summary className={summaryClass}>
        <div className="flex flex-wrap items-center gap-2">
          <span>{row ? row.name : "+ Add new package"}</span>
          {row && <StatusPill status={row.isActive ? "PUBLISHED" : "DRAFT"} />}
          {row && (
            <span className="text-xs font-normal text-[#665848]">
              {formatCurrency(Number(row.pricePerPerson))} · {row.seatsAvailable}{" "}
              seats
            </span>
          )}
        </div>
        <ChevronDown className="h-4 w-4 text-[#9E7C22] transition-transform group-open:rotate-180" />
      </summary>
      <form action={save} className={fields}>
        <Identity section={section} row={row} />
        {(
          [
            "name",
            "slug",
            "durationDays",
            "durationNights",
            "departureCities",
            "departureDate",
            "makkahHotel",
            "makkahDistance",
            "madinahHotel",
            "madinahDistance",
            "accommodationBasis",
            "pricePerPerson",
            "seatsTotal",
            "seatsAvailable",
            "imageUrl",
          ] as const
        ).map((k) => (
          <label key={k}>
            <span>{k.replace(/[A-Z]/g, (m) => " " + m).toUpperCase()}</span>
            <input
              required={k !== "departureDate"}
              name={k}
              type={k === "departureDate" ? "date" : "text"}
              defaultValue={
                k === "departureDate"
                  ? row?.departureDate?.toISOString().slice(0, 10)
                  : String(row?.[k] ?? "")
              }
            />
          </label>
        ))}
        <label>
          <span>Tier</span>
          <select name="tier" defaultValue={row?.tier}>
            {["ESSENTIAL", "EXECUTIVE", "ROYAL"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">
          <span>Summary</span>
          <textarea
            name="shortDescription"
            required
            rows={2}
            defaultValue={row?.shortDescription}
          />
        </label>
        <label className="sm:col-span-2">
          <span>Description and itinerary</span>
          <textarea
            name="fullDescription"
            required
            rows={6}
            defaultValue={row?.fullDescription}
          />
        </label>
        <label className="!flex items-center gap-2 !space-y-0">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={row?.isActive}
            className="h-4 w-4 accent-[#241A13]"
          />
          <span>Published &amp; visible on storefront</span>
        </label>
        <div className="sm:flex sm:justify-end">
          <button>Save package</button>
        </div>
      </form>
    </details>
  );
}

export default async function Section({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{
    q?: string;
    result?: string;
    page?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const actor = await requireAdminUser();
  if (!actor) redirect("/admin-login");

  const { section } = await params;
  if (
    actor.role !== "ADMIN" &&
    !["activity", "reports", "inquiries"].includes(section)
  )
    notFound();

  const meta = SECTION_META[section];
  if (!meta) notFound();

  const { q = "", result, page = "1", from, to } = await searchParams;
  const current = Math.min(100000, Math.max(1, parseInt(page) || 1));
  const limit = 30;
  const paging = { skip: (current - 1) * limit, take: limit + 1 };
  const term = {
    contains: String(q).slice(0, 100),
    mode: "insensitive" as const,
  };

  let body;
  let more = false;

  switch (section) {
    case "team":
    case "customers": {
      const rows = await prisma.user.findMany({
        ...paging,
        where: {
          role: section === "team" ? { in: ["STAFF", "ADMIN"] } : "CUSTOMER",
          OR: [
            { email: term },
            { profile: { fullName: term } },
            { profile: { phone: term } },
          ],
        },
        orderBy: { createdAt: "desc" },
        include: {
          profile: true,
          addresses: true,
          _count: { select: { orders: true, bookingInquiries: true } },
          orders: { take: 10, orderBy: { createdAt: "desc" } },
        },
      });
      more = rows.length > limit;
      const totals = await prisma.order.groupBy({
        by: ["userId"],
        where: {
          userId: { in: rows.map((r) => r.id) },
          paymentStatus: "CAPTURED",
        },
        _sum: { totalAmount: true },
      });
      body = rows.slice(0, limit).map((r) => (
        <details key={r.id} className={card}>
          <summary className={summaryClass}>
            <div className="flex flex-wrap items-center gap-2">
              <span>{r.profile?.fullName || r.email}</span>
              <span className="text-xs font-normal text-[#665848]">
                {r.email}
              </span>
              <StatusPill status={r.role} className="text-[#0D0B09]" />
              <StatusPill status={r.isActive ? "ACTIVE" : "DISABLED"} />
            </div>
            <ChevronDown className="h-4 w-4 text-[#9E7C22] transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-3 border-t border-[#EFE7DA] pt-3 text-xs sm:text-sm text-[#665848]">
            <p>
              {r.profile?.phone || "No phone"} · Joined {ist(r.createdAt)} IST
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#0D0B09]">
              <span className="rounded-lg bg-[#F5EFE6] px-2.5 py-1">
                {r._count.orders} orders
              </span>
              <span className="rounded-lg bg-[#F5EFE6] px-2.5 py-1">
                {r._count.bookingInquiries} inquiries
              </span>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-900">
                Paid{" "}
                {formatCurrency(
                  Number(
                    totals.find((t) => t.userId === r.id)?._sum.totalAmount ?? 0
                  )
                )}
              </span>
            </div>
            {r.addresses.length > 0 && (
              <div className="space-y-1">
                {r.addresses.map((a) => (
                  <p key={a.id} className="text-xs text-[#14100C]">
                    {[a.addressLine1, a.city, a.state, a.postalCode]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                ))}
              </div>
            )}
            {r.orders.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {r.orders.map((o) => (
                  <Link
                    key={o.id}
                    href={"/admin/orders/" + o.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E0D3C0] bg-[#FBF8F3] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#241A13] hover:border-[#D4AF37]"
                  >
                    {o.orderNumber}
                    <StatusPill status={o.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </details>
      ));
      break;
    }

    case "activity": {
      const rows = await prisma.orderEvent.findMany({
        ...paging,
        orderBy: { createdAt: "desc" },
        where: { order: { orderNumber: term } },
        include: { order: { select: { orderNumber: true } } },
      });
      more = rows.length > limit;
      body = rows.slice(0, limit).map((r) => (
        <Link
          key={r.id}
          href={"/admin/orders/" + r.orderId}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E0D3C0] bg-white px-5 py-4 text-sm shadow-xs transition-colors hover:border-[#D4AF37]/60 hover:bg-[#FBF8F3]"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#241A13]">
              {r.actor}
            </span>
            <span className="font-semibold capitalize text-[#0D0B09]">
              {r.action}
            </span>
            <span className="font-mono text-xs font-bold text-[#9E7C22]">
              {r.order.orderNumber}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#665848]">
            {ist(r.createdAt)} IST
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      ));
      break;
    }

    case "reports": {
      const date = (s?: string) =>
        s && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) ? s : null;
      const where = {
        createdAt: {
          gte: date(from) ? new Date(from + "T00:00:00+05:30") : undefined,
          lte: date(to) ? new Date(to + "T23:59:59.999+05:30") : undefined,
        },
      };
      const groups = await prisma.order.groupBy({
        where,
        by: ["status", "paymentStatus"],
        _count: true,
        _sum: { totalAmount: true },
      });
      const top = await prisma.orderItem.groupBy({
        where: { order: { ...where, paymentStatus: "CAPTURED" } },
        by: ["productName"],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 10,
      });
      const maxQty = top[0]?._sum.quantity ?? 1;
      body = (
        <>
          <form className="rounded-2xl border border-[#E0D3C0] bg-white p-5 shadow-xs grid gap-4 sm:grid-cols-3 items-end">
            <label className="block space-y-1.5 text-xs font-semibold text-[#241A13]">
              <span>Orders from (IST)</span>
              <input
                type="date"
                name="from"
                defaultValue={from}
                className="h-10 w-full rounded-xl border border-[#D8C9B4] bg-[#FBF8F3] px-3 text-sm font-normal"
              />
            </label>
            <label className="block space-y-1.5 text-xs font-semibold text-[#241A13]">
              <span>Through</span>
              <input
                type="date"
                name="to"
                defaultValue={to}
                className="h-10 w-full rounded-xl border border-[#D8C9B4] bg-[#FBF8F3] px-3 text-sm font-normal"
              />
            </label>
            <button className="h-10 rounded-xl bg-gradient-to-r from-[#E6C86E] via-[#D4AF37] to-[#C89D28] px-5 text-xs font-bold text-[#0D0B09] cursor-pointer hover:opacity-95">
              Update report
            </button>
          </form>

          <section className={card}>
            <h2 className="font-serif text-xl font-bold text-[#0D0B09] border-b border-[#EFE7DA] pb-3">
              Order value by payment and fulfilment status
            </h2>
            {!groups.length ? (
              <p className="py-4 text-sm text-[#665848]">
                No orders in this date range.
              </p>
            ) : (
              <div className="divide-y divide-[#EFE7DA]">
                {groups.map((g) => (
                  <div
                    key={g.status + g.paymentStatus}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={g.status} />
                      <StatusPill status={g.paymentStatus} />
                      <span className="text-xs text-[#665848]">
                        {g._count} {g._count === 1 ? "order" : "orders"}
                      </span>
                    </div>
                    <strong className="font-serif text-base font-bold tabular-nums text-[#0D0B09]">
                      {formatCurrency(Number(g._sum.totalAmount))}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={card}>
            <h2 className="font-serif text-xl font-bold text-[#0D0B09] border-b border-[#EFE7DA] pb-3">
              Top products by paid units
            </h2>
            {!top.length ? (
              <p className="py-4 text-sm text-[#665848]">
                No paid product sales in this date range.
              </p>
            ) : (
              <div className="space-y-4">
                {top.map((t) => {
                  const qty = t._sum.quantity ?? 0;
                  const pct = Math.max(4, Math.round((qty / maxQty) * 100));
                  return (
                    <div key={t.productName} className="space-y-1.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-[#0D0B09]">
                          {t.productName}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#9E7C22]">
                          {qty} units
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE7DA]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#241A13] via-[#9E7C22] to-[#D4AF37]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      );
      break;
    }

    case "inventory": {
      const rows = await prisma.inventory.findMany({
        ...paging,
        where: {
          OR: [{ product: { name: term } }, { variant: { sku: term } }],
        },
        include: { product: true, variant: true },
        orderBy: { id: "asc" },
      });
      more = rows.length > limit;
      body = rows.slice(0, limit).map((r) => {
        const available = r.quantity - r.reservedQuantity;
        const low = available <= r.lowStockThreshold;
        return (
          <details key={r.id} className={card}>
            <summary className={summaryClass}>
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  {r.product.name}
                  {r.variant?.name ? ` · ${r.variant.name}` : ""}
                </span>
                {r.variant?.sku && (
                  <span className="font-mono text-xs font-normal text-[#665848]">
                    {r.variant.sku}
                  </span>
                )}
                <span
                  className={
                    low
                      ? "rounded-full border border-amber-700/30 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900"
                      : "rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#5C440D]"
                  }
                >
                  {available} available{low ? " · Low" : ""}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-[#9E7C22] transition-transform group-open:rotate-180" />
            </summary>
            <form action={save} className={fields}>
              <Identity section={section} row={r} />
              <label>
                <span>On hand ({r.reservedQuantity} reserved)</span>
                <input
                  required
                  type="number"
                  min={r.reservedQuantity}
                  defaultValue={r.quantity}
                  name="quantity"
                />
              </label>
              <label>
                <span>Alert threshold</span>
                <input
                  required
                  type="number"
                  min="0"
                  defaultValue={r.lowStockThreshold}
                  name="lowStockThreshold"
                />
              </label>
              <div className="sm:col-span-2 sm:flex sm:justify-end">
                <button>Save stock</button>
              </div>
            </form>
          </details>
        );
      });
      break;
    }

    case "categories": {
      const rows = await prisma.productCategory.findMany({
        where: { name: term },
        orderBy: { name: "asc" },
      });
      body = [undefined, ...rows].map((r) => (
        <details key={r?.id ?? "new"} className={card}>
          <summary className={summaryClass}>
            <div className="flex flex-wrap items-center gap-2">
              <span>{r ? r.name : "+ Add category"}</span>
              {r && <StatusPill status={r.isActive ? "ACTIVE" : "HIDDEN"} />}
            </div>
            <ChevronDown className="h-4 w-4 text-[#9E7C22] transition-transform group-open:rotate-180" />
          </summary>
          <form action={save} className={fields}>
            <Identity section={section} row={r} />
            <label>
              <span>Name</span>
              <input required name="name" defaultValue={r?.name} />
            </label>
            <label>
              <span>Slug</span>
              <input
                required
                name="slug"
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                defaultValue={r?.slug}
              />
            </label>
            <label className="sm:col-span-2">
              <span>Description</span>
              <textarea
                name="description"
                rows={3}
                defaultValue={r?.description ?? ""}
              />
            </label>
            <label className="!flex items-center gap-2 !space-y-0">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={r?.isActive ?? true}
                className="h-4 w-4 accent-[#241A13]"
              />
              <span>Active &amp; visible in storefront</span>
            </label>
            <div className="sm:flex sm:justify-end">
              <button>Save category</button>
            </div>
          </form>
        </details>
      ));
      break;
    }

    case "hajj":
    case "umrah": {
      const rows = await prisma.travelPackage.findMany({
        where: {
          name: term,
          pilgrimageType: section === "hajj" ? "HAJJ" : "UMRAH",
        },
        orderBy: { createdAt: "desc" },
      });
      body = [undefined, ...rows].map((row) => (
        <PackageForm section={section} row={row} key={row?.id ?? "new"} />
      ));
      break;
    }

    case "inquiries": {
      const rows = await prisma.bookingInquiry.findMany({
        ...paging,
        where: {
          OR: [
            { fullName: term },
            { email: term },
            { phone: term },
            { referenceCode: term },
          ],
        },
        include: { travelPackage: true },
        orderBy: { createdAt: "desc" },
      });
      more = rows.length > limit;
      body = rows.slice(0, limit).map((r) => (
        <details className={card} key={r.id}>
          <summary className={summaryClass}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#9E7C22]">
                {r.referenceCode}
              </span>
              <span>{r.fullName}</span>
              <StatusPill status={r.status} />
            </div>
            <ChevronDown className="h-4 w-4 text-[#9E7C22] transition-transform group-open:rotate-180" />
          </summary>

          <div className="space-y-3 border-t border-[#EFE7DA] pt-3 text-xs sm:text-sm text-[#665848]">
            <p className="text-[#14100C]">
              {r.travelPackage?.name ?? r.pilgrimageType} · {r.departureCity} ·{" "}
              {ist(r.preferredTravelDate)} · {r.travelerCount} travellers
            </p>
            {r.additionalNotes && (
              <p className="rounded-xl bg-[#FBF8F3] p-3 text-xs text-[#241A13]">
                {r.additionalNotes}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <a
                href={"tel:" + r.phone}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E0D3C0] bg-[#FBF8F3] px-3 py-1.5 text-[#241A13] hover:border-[#D4AF37]"
              >
                <Phone className="h-3.5 w-3.5 text-[#9E7C22]" />
                {r.phone}
              </a>
              <a
                href={"mailto:" + r.email}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E0D3C0] bg-[#FBF8F3] px-3 py-1.5 text-[#241A13] hover:border-[#D4AF37]"
              >
                <Mail className="h-3.5 w-3.5 text-[#9E7C22]" />
                {r.email}
              </a>
              <a
                href={"https://wa.me/" + r.whatsapp.replace(/\D/g, "")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/25 bg-emerald-50 px-3 py-1.5 text-emerald-900 hover:bg-emerald-100"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          <form className={fields} action={save}>
            <Identity section={section} row={r} />
            <label>
              <span>Status</span>
              <select aria-label="Status" name="status" defaultValue={r.status}>
                {Object.keys(InquiryStatus).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="sm:col-span-2">
              <span>Internal notes</span>
              <textarea
                name="adminNotes"
                rows={3}
                defaultValue={r.adminNotes ?? ""}
              />
            </label>
            <div className="sm:col-span-2 sm:flex sm:justify-end">
              <button>Save inquiry</button>
            </div>
          </form>
        </details>
      ));
      break;
    }

    default:
      notFound();
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10 space-y-6">
      <div className="space-y-3 border-b border-[#E0D3C0] pb-5">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9E7C22] transition-colors hover:text-[#241A13]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Dashboard
        </Link>
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D0B09]">
            {meta.title}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#665848]">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {result && (
        <p
          role="status"
          className={
            result === "saved"
              ? "flex items-center gap-2 rounded-2xl border border-emerald-700/25 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
              : "flex items-center gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
          }
        >
          {result === "saved" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
          )}
          {result === "saved"
            ? "Changes saved successfully."
            : "Could not save. Refresh and check for duplicate or invalid values."}
        </p>
      )}

      {section !== "reports" && (
        <form className="flex flex-wrap gap-2.5 rounded-2xl border border-[#E0D3C0] bg-white p-3 shadow-xs">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#665848]" />
            <input
              name="q"
              placeholder={"Search " + meta.title.toLowerCase()}
              aria-label="Search"
              defaultValue={q}
              className="h-10 w-full rounded-xl border border-[#D8C9B4] bg-[#FBF8F3] pl-9 pr-3 text-sm focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
          <button className="h-10 rounded-xl bg-[#241A13] px-5 text-xs font-semibold text-[#F3E3B6] cursor-pointer hover:bg-[#0D0B09]">
            Search
          </button>
        </form>
      )}

      <div className="space-y-3">
        {Array.isArray(body) && !body.length ? (
          <div className="rounded-2xl border border-[#E0D3C0] bg-white px-6 py-12 text-center text-sm text-[#665848]">
            No matching records found.
          </div>
        ) : (
          body
        )}
      </div>

      {(current > 1 || more) && (
        <div className="flex items-center justify-center gap-3 pt-2">
          {current > 1 && (
            <Link
              href={"?q=" + encodeURIComponent(q) + "&page=" + (current - 1)}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[#D8C9B4] bg-white px-4 text-xs font-semibold text-[#241A13] hover:border-[#D4AF37]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </Link>
          )}
          {more && (
            <Link
              href={"?q=" + encodeURIComponent(q) + "&page=" + (current + 1)}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-[#D8C9B4] bg-white px-4 text-xs font-semibold text-[#241A13] hover:border-[#D4AF37]"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
