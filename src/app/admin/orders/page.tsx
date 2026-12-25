import { Bulk } from "./bulk";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { searchOrders } from "@/lib/order-search";
import { ist } from "@/lib/order-policy";
import { formatCurrency } from "@/lib/utils";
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
  const total = await prisma.order.count({ where: query.where });
  const pages = Math.max(1, Math.ceil(total / 20));
  const page = Math.min(
    pages,
    Math.max(1, parseInt(params.get("page") || "1") || 1),
  );
  const orders = await prisma.order.findMany({
    ...query,
    skip: (page - 1) * 20,
    take: 20,
    include: {
      items: { select: { quantity: true } },
      payments: { select: { provider: true } },
      events: {
        where: { action: "Cancellation requested" },
        select: { id: true },
        take: 1,
      },
    },
  });
  params.delete("page");
  const field = "border rounded-lg p-2 bg-white min-w-0";
  return (
    <main className="mx-auto max-w-7xl px-5 py-12 space-y-6">
      <Link href="/admin">← Administration</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {admin.role === "ADMIN" && (
          <Link
            href="/admin/orders/new"
            className="bg-forest text-white px-4 py-2 rounded-lg"
          >
            + New order
          </Link>
        )}
        <h1 className="font-serif text-4xl text-forest">Orders · {total}</h1>
        {admin.role === "ADMIN" && (
          <a href={"/admin/orders/export?" + params} className="underline">
            Export filtered CSV (up to 5,000)
          </a>
        )}
      </div>
      <form className="flex flex-wrap gap-3 text-sm items-end">
        <input
          className={field + " grow"}
          name="q"
          defaultValue={params.get("q") ?? ""}
          aria-label="Search orders"
          placeholder="Reference, name, email or phone"
        />
        {Object.entries({
          status: OrderStatus,
          payment: PaymentStatus,
          sort: { desc: "Newest", oldest: "Oldest", amount: "Highest total" },
        }).map(([name, opts]) => (
          <select
            key={name}
            className={field}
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
        ))}
        {["from", "to"].map((n) => (
          <label key={n} className="capitalize">
            {n} (IST)
            <input
              className={field + " block"}
              type="date"
              name={n}
              defaultValue={params.get(n) ?? ""}
            />
          </label>
        ))}
        <button className="bg-forest text-white rounded-lg p-2">
          Apply filters
        </button>
        <Link className="p-2 underline" href="/admin/orders">
          Reset
        </Link>
      </form>
      <Bulk>
        <section className="rounded-2xl border bg-white divide-y">
          {!orders.length && <p className="p-8">No matching orders.</p>}
          {orders.map((o) => (
            <div key={o.id} className="flex items-center px-3">
              {o.status === "CONFIRMED" && !o.events.length && (
                <input
                  aria-label={"Select " + o.orderNumber}
                  name="row"
                  type="checkbox"
                  value={JSON.stringify({
                    orderId: o.id,
                    revision: o.revision,
                  })}
                />
              )}
              <Link
                href={"/admin/orders/" + o.id}
                className="grid flex-1 min-w-0 gap-3 p-5 text-sm md:grid-cols-4 hover:bg-ivory"
              >
                <div>
                  <strong className="text-forest break-all">
                    {o.orderNumber}
                  </strong>
                  <p>{ist(o.createdAt)}</p>
                </div>
                <div>
                  {o.customerName}
                  <p>{o.customerPhone}</p>
                </div>
                <div>
                  {o.status.replaceAll("_", " ")}{" "}
                  {o.events.length > 0 &&
                    ["CONFIRMED", "PROCESSING", "PACKED", "PENDING"].includes(
                      o.status,
                    ) && (
                      <strong className="block text-red-800">
                        Cancellation requested
                      </strong>
                    )}
                  <p>
                    {o.payments[0]?.provider} · {o.paymentStatus}
                  </p>
                </div>
                <div className="md:text-right">
                  <strong>{formatCurrency(Number(o.totalAmount))}</strong>
                  <p>
                    {o.items.reduce((a, b) => a + b.quantity, 0)} units · View →
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </section>
      </Bulk>
      <nav className="flex justify-center gap-5">
        {page > 1 && (
          <Link href={"?" + params + "&page=" + (page - 1)}>← Previous</Link>
        )}{" "}
        Page {page} of {pages}{" "}
        {page < pages && (
          <Link href={"?" + params + "&page=" + (page + 1)}>Next →</Link>
        )}
      </nav>
    </main>
  );
}
