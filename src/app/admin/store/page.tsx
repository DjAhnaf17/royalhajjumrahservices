import { visibleInventoryIds } from "@/lib/store-server";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ist } from "@/lib/order-policy";
import { formatCurrency as money } from "@/lib/utils";
import { emailReady } from "@/lib/restock";
import type { ProductForm } from "@/lib/store";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Stock, ImportSheet } from "./stock";
import { Editor } from "./editor";
import { Command, CouponForm } from "./controls";
import { Analytics } from "./analytics";

export default async function Store({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string;
    id?: string;
    q?: string;
    page?: string;
    period?: string;
  }>;
}) {
  if ((await requireAdminUser())?.role !== "ADMIN") notFound();
  const { view, id, q = "", page, period } = await searchParams;
  const current = Math.min(10000, Math.max(1, Math.floor(Number(page) || 1)));
  const paging = { skip: (current - 1) * 50, take: 51 };
  const term = { contains: q.slice(0, 120), mode: "insensitive" as const };
  const search = (
    <form className="line">
      <input type="hidden" name="view" value={view ?? ""} />
      <input
        type="search"
        className="flex-1"
        aria-label="Search"
        name="q"
        defaultValue={q}
        placeholder="Search by name or SKU"
      />
      <button>Search</button>
    </form>
  );
  function pages(length: number) {
    const url = (n: number) =>
      "/admin/store?" +
      new URLSearchParams({ view: view ?? "", page: String(n), q });
    return (
      <div className="line">
        {current > 1 && <Link href={url(current - 1)}>← Previous</Link>}
        <span className="muted">Page {current}</span>
        {length > 50 && <Link href={url(current + 1)}>Next →</Link>}
      </div>
    );
  }
  if (view === "analytics") return <Analytics period={period} />;
  if (view === "coupons") {
    const coupons = await prisma.storeCoupon.findMany({
      orderBy: { code: "asc" },
    });
    return (
      <>
        <h2>Coupons</h2>
        <CouponForm />
        {coupons.map((c) => (
          <CouponForm
            key={c.code}
            coupon={{
              ...c,
              minimum: Number(c.minimum),
              value: Number(c.value),
              expiresAt: c.expiresAt?.toISOString() ?? null,
            }}
          />
        ))}
      </>
    );
  }
  if (view === "reviews") {
    const rows = await prisma.productReview.findMany({
      ...paging,
      include: { product: { select: { name: true } } },
      orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
    });
    return (
      <>
        <h2>Customer reviews</h2>
        {!rows.length && <p>No reviews yet.</p>}
        {rows.slice(0, 50).map((r) => (
          <article className="sheet stack" key={r.id}>
            <h3>
              {r.product.name} · {r.rating}/5
            </h3>
            <span>
              {r.authorName} · {ist(r.createdAt)} ·{" "}
              {r.isApproved ? "Published" : "Hidden"}
            </span>
            <p className="break-words">{r.comment}</p>
            <Command
              label={r.isApproved ? "Hide review" : "Publish review"}
              body={{ action: "moderate", id: r.id, approved: !r.isApproved }}
            />
          </article>
        ))}
        {pages(rows.length)}
      </>
    );
  }
  if (view === "history") {
    const moves = await prisma.stockMovement.findMany({
      ...paging,
      where: { OR: [{ item: term }, { sku: term }, { reason: term }] },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
    return (
      <section className="sheet stack">
        <h2>Stock history</h2>
        {search}
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "Time (IST)",
                  "Product",
                  "On hand",
                  "Reason",
                  "Changed by",
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {moves.slice(0, 50).map((m) => (
                <tr key={m.id}>
                  <td>{ist(m.createdAt)}</td>
                  <td>
                    {m.item}
                    <p className="muted">{m.sku}</p>
                  </td>
                  <td>
                    {m.before} → {m.after}
                  </td>
                  <td>{m.reason}</td>
                  <td>{m.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!moves.length && "No matching movements."}
        {pages(moves.length)}
      </section>
    );
  }
  if (view === "alerts") {
    const [orders, alerts, waiting, low] = await Promise.all([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 15,
        select: { id: true, orderNumber: true, createdAt: true, status: true },
      }),
      prisma.stockMovement.findMany({
        where: {
          inventoryId: { in: await visibleInventoryIds() },
          alert: { not: null },
        },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.restockRequest.count(),
      prisma.$queryRaw<
        { item: string; sku: string; available: number }[]
      >`SELECT concat_ws(' · ',p.name,v.name) item, v.sku, i.quantity-i.reserved_quantity available FROM inventory i JOIN products p on p.id=i.product_id JOIN product_variants v on v.id=i.variant_id JOIN product_categories c on p.category_id=c.id WHERE c.is_active AND p.is_active AND p.archived_at IS NULL AND v.is_active AND i.quantity-i.reserved_quantity<=i.low_stock_threshold ORDER BY available,p.name`,
    ]);
    return (
      <>
        <section className="sheet stack">
          <h2>Stock alerts</h2>
          <div className="line">
            <Link className="action" href="/admin/store?view=stock">
              Adjust stock
            </Link>
            <span>{waiting} pending customer requests</span>
            {emailReady() ? (
              <Command
                label="Retry available alerts"
                body={{ action: "retry" }}
              />
            ) : (
              <span className="notice">
                Email delivery pending. Set the Resend key, verified sender and
                HTTPS site URL.
              </span>
            )}
          </div>
          {low.length === 0
            ? "No low stock."
            : low.map((r) => (
                <div
                  key={r.sku}
                  className="line justify-between border-b border-stone-100 pb-2"
                >
                  <span>
                    {r.item} · {r.sku}
                  </span>
                  <strong
                    className={
                      r.available > 0 ? "text-amber-800" : "text-red-800"
                    }
                  >
                    {r.available > 0 ? r.available + " left" : "Sold out"}
                  </strong>
                </div>
              ))}
        </section>
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <section className="sheet stack">
            <h2>Recent orders</h2>
            {!orders.length && "No orders yet."}
            {orders.map((o) => (
              <Link key={o.id} href={"/admin/orders/" + o.id}>
                {o.orderNumber} ↗
                <p className="muted">
                  {ist(o.createdAt)} · {o.status}
                </p>
              </Link>
            ))}
          </section>
          <section className="sheet stack">
            <h2>Recent stock events</h2>
            {!alerts.length && "No alerts yet."}
            {alerts.map((m) => (
              <div key={m.id}>
                <strong>
                  {m.alert} · {m.after} on hand
                </strong>
                <p>{m.item}</p>
                <small>{ist(m.createdAt)}</small>
              </div>
            ))}
          </section>
        </div>
      </>
    );
  }
  if (view === "stock") {
    const rows = await prisma.inventory.findMany({
      include: {
        product: {
          include: { category: { select: { name: true, isActive: true } } },
        },
        variant: { include: { cost: { select: { amount: true } } } },
      },
      orderBy: { product: { name: "asc" } },
    });
    return (
      <Stock
        rows={rows.flatMap((r) =>
          r.variant
            ? [
                {
                  sku: r.variant.sku,
                  productId: r.productId,
                  category: r.product.category.name,
                  price: r.product.price.plus(r.variant.priceDelta).toNumber(),
                  mrp: r.product.compareAtPrice?.toNumber() ?? null,
                  cost: r.variant.cost?.amount.toNumber() ?? null,
                  name: r.product.name + " · " + r.variant.name,
                  quantity: r.quantity,
                  reserved: r.reservedQuantity,
                  threshold: r.lowStockThreshold,
                  version: r.updatedAt.toISOString(),
                  active:
                    r.product.category.isActive &&
                    r.product.isActive &&
                    !r.product.archivedAt &&
                    r.variant.isActive,
                },
              ]
            : [],
        )}
      />
    );
  }
  if (view === "edit" || view === "import") {
    const categories = await prisma.productCategory.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
    if (view === "import")
      return (
        <ImportSheet
          categories={categories}
          skus={(
            await prisma.productVariant.findMany({ select: { sku: true } })
          ).map((x) => x.sku)}
        />
      );
    if (!id) return <Editor key="new" categories={categories} />;
    const p = await prisma.product.findUnique({
      where: { id },
      include: {
        variants: {
          orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
          include: { inventory: true, cost: true },
        },
        images: { orderBy: { sortOrder: "asc" } },
      },
    });
    if (!p) notFound();
    const initial: ProductForm = {
      id: p.id,
      updatedAt: p.updatedAt.toISOString(),
      name: p.name,
      slug: p.slug,
      categoryId: p.categoryId,
      description: p.description,
      subtitle: p.subtitle ?? "",
      mrp: p.compareAtPrice?.toNumber() ?? null,
      featured: p.isFeatured,
      bestseller: p.isBestseller,
      status: p.archivedAt ? "Archived" : p.isActive ? "Published" : "Draft",
      gallery: p.images.map((x) => x.url),
      reason: "Product edit",
      variants: p.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        name: v.name,
        color: v.color ?? "",
        size: v.size ?? "",
        active: v.isActive,
        price: p.price.plus(v.priceDelta).toNumber(),
        cost: v.cost?.amount.toNumber() ?? null,
        gallery: v.gallery,
        version: v.inventory?.updatedAt.toISOString(),
        quantity: v.inventory?.quantity ?? 0,
        threshold: v.inventory?.lowStockThreshold ?? 5,
      })),
    };
    return <Editor key={p.id} categories={categories} initial={initial} />;
  }
  const rows = await prisma.product.findMany({
    ...paging,
    where: {
      OR: [
        { name: term },
        { category: { name: term } },
        { variants: { some: { sku: term } } },
      ],
    },
    include: { category: true, variants: { include: { inventory: true } } },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
  return (
    <section className="sheet stack">
      <div className="line justify-between">
        <h2>Products</h2>
        <Link className="action" href="/admin/store?view=edit">
          + New product
        </Link>
      </div>
      {search}
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Product",
                "Visibility",
                "Options",
                "Price",
                "Available",
                "Manage",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 50).map((p) => (
              <tr key={p.id}>
                <td>
                  <strong>{p.name}</strong>
                  <p className="muted">
                    {p.category.name}
                    {p.isFeatured ? " · Featured" : ""}
                    {p.isBestseller ? " · Bestseller" : ""}
                  </p>
                </td>
                <td>
                  {p.archivedAt
                    ? "Archived"
                    : !p.isActive
                      ? "Draft"
                      : !p.category.isActive
                        ? "Hidden category"
                        : "Published"}
                </td>
                <td>{p.variants.length}</td>
                <td>
                  {p.price.gt(0) ? money(Number(p.price)) : "Check price"}
                </td>
                <td>
                  {p.variants.reduce(
                    (n, v) =>
                      n +
                      (v.isActive && v.inventory
                        ? v.inventory.quantity - v.inventory.reservedQuantity
                        : 0),
                    0,
                  )}
                </td>
                <td>
                  <Link
                    className="action secondary"
                    href={"/admin/store?view=edit&id=" + p.id}
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && "No matching products."}
      {pages(rows.length)}
    </section>
  );
}
