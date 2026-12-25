import { notFound, redirect } from "next/navigation";
import { InquiryStatus, type TravelPackage } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";
import { ist } from "@/lib/order-policy";
import { formatCurrency } from "@/lib/utils";
import { save } from "./save";
const card = "rounded-xl bg-white p-5 border space-y-3 break-words";
const fields =
  "grid sm:grid-cols-2 gap-4 py-4 [&_input]:w-full [&_input]:border [&_input]:rounded-lg [&_input]:p-2 [&_textarea]:w-full [&_textarea]:border [&_textarea]:p-2 [&_button]:bg-forest [&_button]:text-white [&_button]:rounded-lg [&_button]:p-3";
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
      <summary className="cursor-pointer font-semibold">
        {row
          ? row.name + " · " + (row.isActive ? "Published" : "Draft")
          : "+ Add package"}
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
            {k.replace(/[A-Z]/g, (m) => " " + m).toUpperCase()}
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
          Tier{" "}
          <select name="tier" defaultValue={row?.tier}>
            {["ESSENTIAL", "EXECUTIVE", "ROYAL"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Summary
          <textarea
            name="shortDescription"
            required
            defaultValue={row?.shortDescription}
          />
        </label>
        <label>
          Description and itinerary
          <textarea
            name="fullDescription"
            required
            rows={6}
            defaultValue={row?.fullDescription}
          />
        </label>
        <label>
          Publish
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={row?.isActive}
          />
        </label>
        <button>Save package</button>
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
  const { q = "", result, page = "1", from, to } = await searchParams;
  const current = Math.min(100000, Math.max(1, parseInt(page) || 1)),
    limit = 30,
    paging = { skip: (current - 1) * limit, take: limit + 1 };
  const term = {
    contains: String(q).slice(0, 100),
    mode: "insensitive" as const,
  };
  let body,
    more = false;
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
          <summary>
            {r.profile?.fullName} · {r.email} · {r.role} ·{" "}
            {r.isActive ? "Active" : "Disabled"}
          </summary>
          <p>
            {r.profile?.phone} · Joined {ist(r.createdAt)}
          </p>
          <p>
            {r._count.orders} orders · {r._count.bookingInquiries} inquiries ·
            Paid{" "}
            {formatCurrency(
              Number(
                totals.find((t) => t.userId === r.id)?._sum.totalAmount ?? 0,
              ),
            )}
          </p>
          {r.addresses.map((a) => (
            <p key={a.id}>
              {a.addressLine1} {a.city} {a.state} {a.postalCode}
            </p>
          ))}
          {r.orders.map((o) => (
            <a
              className="block underline"
              key={o.id}
              href={"/admin/orders/" + o.id}
            >
              {o.orderNumber} · {o.status}
            </a>
          ))}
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
        <a
          className={card + " block"}
          key={r.id}
          href={"/admin/orders/" + r.orderId}
        >
          {ist(r.createdAt)} · {r.actor} · {r.action} · {r.order.orderNumber}
        </a>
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
      body = (
        <>
          <form className={fields}>
            <label>
              Orders from (IST)
              <input type="date" name="from" defaultValue={from} />
            </label>
            <label>
              Through
              <input type="date" name="to" defaultValue={to} />
            </label>
            <button>Update report</button>
          </form>
          <section className={card}>
            <h2>Order value by payment and fulfilment status</h2>
            {groups.map((g) => (
              <p key={g.status + g.paymentStatus}>
                {g.status} · {g.paymentStatus} · {g._count} orders ·{" "}
                {formatCurrency(Number(g._sum.totalAmount))}
              </p>
            ))}
          </section>
          <section className={card}>
            <h2>Top products by paid units</h2>
            {top.map((t) => (
              <div key={t.productName}>
                {t.productName} · {t._sum.quantity}
                <progress
                  className="block w-full accent-emerald-800"
                  max={top[0]._sum.quantity ?? 1}
                  value={t._sum.quantity ?? 0}
                />
              </div>
            ))}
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
      body = rows.slice(0, limit).map((r) => (
        <details key={r.id} className={card}>
          <summary>
            {r.product.name} · {r.variant?.name} {r.variant?.sku} ·{" "}
            {r.quantity - r.reservedQuantity} available{" "}
            {r.quantity - r.reservedQuantity <= r.lowStockThreshold
              ? "· Low stock"
              : ""}
          </summary>
          <form action={save} className={fields}>
            <Identity section={section} row={r} />
            <label>
              On hand ({r.reservedQuantity} reserved)
              <input
                required
                type="number"
                min={r.reservedQuantity}
                defaultValue={r.quantity}
                name="quantity"
              />
            </label>
            <label>
              Alert threshold
              <input
                required
                type="number"
                min="0"
                defaultValue={r.lowStockThreshold}
                name="lowStockThreshold"
              />
            </label>
            <button>Save stock</button>
          </form>
        </details>
      ));
      break;
    }
    case "categories": {
      const rows = await prisma.productCategory.findMany({
        where: { name: term },
        orderBy: { name: "asc" },
      });
      body = [undefined, ...rows].map((r) => (
        <details key={r?.id ?? "new"} className={card}>
          <summary>
            {r
              ? r.name + " · " + (r.isActive ? "Active" : "Hidden")
              : "+ Add category"}
          </summary>
          <form action={save} className={fields}>
            <Identity section={section} row={r} />
            <label>
              Name
              <input required name="name" defaultValue={r?.name} />
            </label>
            <label>
              Slug
              <input
                required
                name="slug"
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                defaultValue={r?.slug}
              />
            </label>
            <label>
              Description
              <textarea
                name="description"
                defaultValue={r?.description ?? ""}
              />
            </label>
            <label>
              Active
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={r?.isActive ?? true}
              />
            </label>
            <button>Save category</button>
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
          <summary>
            {r.referenceCode} · {r.fullName} · {r.status}
          </summary>
          <p>
            {r.travelPackage?.name ?? r.pilgrimageType} · {r.departureCity} ·{" "}
            {ist(r.preferredTravelDate)} · {r.travelerCount} travellers
          </p>
          <p>{r.additionalNotes}</p>
          <p className="underline">
            <a href={"tel:" + r.phone}>{r.phone}</a> ·{" "}
            <a href={"mailto:" + r.email}>{r.email}</a> ·{" "}
            <a href={"https://wa.me/" + r.whatsapp.replace(/\D/g, "")}>
              WhatsApp
            </a>
          </p>
          <form className={fields} action={save}>
            <Identity section={section} row={r} />
            <select aria-label="Status" name="status" defaultValue={r.status}>
              {Object.keys(InquiryStatus).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <label>
              Internal notes
              <textarea name="adminNotes" defaultValue={r.adminNotes ?? ""} />
            </label>
            <button>Save inquiry</button>
          </form>
        </details>
      ));
      break;
    }
    default:
      notFound();
  }
  return (
    <main className="max-w-5xl mx-auto p-6 space-y-5">
      <h1 className="font-serif text-4xl capitalize">{section}</h1>
      {result && (
        <p role="status">
          {result === "saved"
            ? "Saved."
            : "Could not save. Refresh and check for duplicate or invalid values."}
        </p>
      )}
      {section !== "reports" && (
        <form className={fields}>
          <input
            name="q"
            placeholder={"Search " + section}
            aria-label="Search"
            defaultValue={q}
          />
          <button>Search</button>
        </form>
      )}
      {Array.isArray(body) && !body.length ? "No matching records." : body}
      <div className="flex gap-4">
        {current > 1 && (
          <a href={"?q=" + encodeURIComponent(q) + "&page=" + (current - 1)}>
            Previous
          </a>
        )}
        {more && (
          <a href={"?q=" + encodeURIComponent(q) + "&page=" + (current + 1)}>
            Next
          </a>
        )}
      </div>
    </main>
  );
}
