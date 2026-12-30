"use client";
import Link from "next/link";
import { formatCurrency as money } from "@/lib/utils";
import { useState } from "react";
import { readStock, type Preview } from "@/lib/stock-import";
import { stockStatus } from "@/lib/store";
import { useSave } from "./controls";
export function ImportSheet({
  categories,
  skus,
}: {
  categories: { id: string; name: string }[];
  skus: string[];
}) {
  const [rows, set] = useState<Preview[]>([]),
    [error, report] = useState(""),
    [categoryId, category] = useState(""),
    [query, search] = useState("");
  const { save, busy, feedback } = useSave();
  const existing = new Set(skus.map((s) => s.toUpperCase()));
  const selected = rows.filter((r) => r.selected);
  const invalid =
    selected.some(
      (r) =>
        !r.price ||
        r.quantity === null ||
        r.quantity < 0 ||
        !Number.isInteger(r.quantity) ||
        !r.sku.trim() ||
        r.threshold === null ||
        existing.has(r.sku.toUpperCase()),
    ) ||
    new Set(selected.map((r) => r.sku.toUpperCase())).size !== selected.length;
  const shown = rows.filter((r) =>
    r.name.toLowerCase().includes(query.toLowerCase()),
  );
  function update(row: number, changes: Partial<Preview>) {
    set((old) => old.map((r) => (r.row === row ? { ...r, ...changes } : r)));
  }
  return (
    <section className="sheet stack">
      <h2>Import unpublished products</h2>
      <p>
        Choose the first sheet of a MARG stock statement or a sheet with Name,
        Qty and Rate. Optional columns include SKU, MRP and Cost. The file is
        read in this browser.
      </p>
      <p className="notice">
        Online stock starts at zero. Reported quantities are for reference only.
        Select one category at a time, check selling units and edit generated
        SKUs. Existing stock is never overwritten.
      </p>
      <div className="fields">
        <label>
          Spreadsheet
          <input
            type="file"
            accept=".xls,.xlsx,.csv"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              set([]);
              report("");
              try {
                set(await readStock(file));
              } catch (e) {
                report(e instanceof Error ? e.message : "Could not read file");
              }
            }}
          />
        </label>
        <label>
          Category for selected items
          <select value={categoryId} onChange={(e) => category(e.target.value)}>
            <option value="">Choose category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Filter by name
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      {!!rows.length && (
        <>
          <div className="line">
            <strong>
              {rows.length} rows ·{" "}
              {rows.filter((r) => r.reported === null).length} unconfirmed
              counts
            </strong>
            <button
              className="secondary"
              onClick={() =>
                set(
                  rows.map((r) =>
                    shown.includes(r) &&
                    !r.notes &&
                    !existing.has(r.sku.toUpperCase())
                      ? { ...r, selected: true }
                      : r,
                  ),
                )
              }
            >
              Select shown without warnings
            </button>
            <button
              className="secondary"
              onClick={() => set(rows.map((r) => ({ ...r, selected: false })))}
            >
              Clear selection
            </button>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    "XLS row",
                    "Name & unit",
                    "SKU",
                    "Reported",
                    "Online",
                    "Rate ₹",
                    "MRP ₹",
                    "Cost ₹",
                    "Alert at",
                    "Checks",
                  ].map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.row}>
                    <td>
                      <label className="line">
                        <input
                          type="checkbox"
                          checked={r.selected}
                          onChange={(e) =>
                            update(r.row, { selected: e.target.checked })
                          }
                        />
                        {r.row}
                      </label>
                    </td>
                    <td className="min-w-48!">
                      {r.name} {r.unit && " · " + r.unit}
                    </td>
                    <td className="min-w-52!">
                      <input
                        aria-label={"SKU row " + r.row}
                        value={r.sku}
                        onChange={(e) => update(r.row, { sku: e.target.value })}
                      />
                    </td>
                    <td>{r.reported ?? "—"}</td>
                    {(
                      ["quantity", "price", "mrp", "cost", "threshold"] as const
                    ).map((k) => (
                      <td key={k} className="min-w-28!">
                        <input
                          type="number"
                          aria-label={k + " row " + r.row}
                          min="0"
                          step={
                            ["quantity", "threshold"].includes(k) ? 1 : 0.01
                          }
                          value={r[k] ?? ""}
                          onChange={(e) =>
                            update(r.row, {
                              [k]:
                                e.target.value === ""
                                  ? null
                                  : Number(e.target.value),
                            })
                          }
                        />
                      </td>
                    ))}
                    <td className="min-w-40! text-amber-900">
                      {existing.has(r.sku.toUpperCase())
                        ? "SKU exists"
                        : r.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="line">
            <button
              disabled={busy || !categoryId || !selected.length || invalid}
              onClick={() => {
                if (
                  confirm(
                    "Create " +
                      selected.length +
                      " unpublished products with the entered online quantities?",
                  )
                )
                  save({ action: "import", categoryId, rows: selected }, () =>
                    set(rows.filter((r) => !r.selected)),
                  );
              }}
            >
              Import {selected.length} drafts
            </button>
            <span>
              {invalid
                ? "Check selected rows for missing prices, invalid quantities or duplicate SKUs."
                : selected.length -
                  selected.filter((r) => shown.includes(r)).length +
                  " selected outside this filter"}
            </span>
          </div>
        </>
      )}
      {feedback}
    </section>
  );
}
type Row = {
  productId: string;
  category: string;
  price: number;
  mrp: number | null;
  cost: number | null;
  sku: string;
  name: string;
  quantity: number;
  reserved: number;
  threshold: number;
  version: string;
  active: boolean;
};
export function Stock({ rows }: { rows: Row[] }) {
  const [changes, change] = useState<
      Record<string, Partial<{ quantity: string; threshold: string }>>
    >({}),
    [query, search] = useState(""),
    [reason, setReason] = useState(""),
    [filter, choose] = useState("All");
  const { save, feedback, busy } = useSave();
  const shown = rows.filter(
    (r) =>
      (filter === "All" ||
        filter ===
          (r.active
            ? stockStatus(r.quantity, r.reserved, r.threshold)
            : "Hidden")) &&
      (r.name + " " + r.sku + " " + r.category)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const units = shown.reduce((n, r) => n + r.quantity, 0);
  const valueInPaise = shown.reduce(
    (n, r) => n + r.quantity * Math.round(r.price * 100),
    0,
  );
  const edited = rows.filter((r) => changes[r.sku]);
  const invalid = edited.some(
    (r) =>
      Object.values(changes[r.sku]).includes("") ||
      Number(changes[r.sku].quantity ?? r.quantity) < r.reserved,
  );
  return (
    <section className="sheet stack">
      <h2>Stock &amp; prices</h2>
      <p className="muted">
        Select a product to edit prices. Hidden stock includes drafts. Confirm
        the quantity set aside for online sales before publishing. Available
        stock excludes reservations. All edited rows are saved together.
      </p>
      <div className="fields">
        <label>
          Search product, SKU or category
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Availability
          <select value={filter} onChange={(e) => choose(e.target.value)}>
            {["All", "Available", "Low stock", "Sold out", "Hidden"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
        </label>
      </div>
      <div className="line" aria-live="polite">
        <strong>
          {shown.length} of {rows.length} SKUs
        </strong>
        <span>{units.toLocaleString("en-IN")} units on hand</span>
        <span>{money(valueInPaise / 100)} at selling price</span>
        {!!edited.length && (
          <span className="muted">Totals use saved quantities.</span>
        )}
      </div>
      <div className="scroll">
        <table aria-label="Stock and prices">
          <thead>
            <tr>
              {[
                "Product & SKU",
                "Selling price",
                "MRP",
                "Unit cost",
                "On hand",
                "Reserved",
                "Available",
                "Alert at",
                "Status",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const q = changes[r.sku]?.quantity ?? String(r.quantity),
                t = changes[r.sku]?.threshold ?? String(r.threshold);
              const input = (k: "quantity" | "threshold", value: string) => (
                <input
                  aria-label={k + " " + r.sku}
                  type="number"
                  min={k === "quantity" ? r.reserved : 0}
                  value={value}
                  onChange={(e) =>
                    change({
                      ...changes,
                      [r.sku]: { ...changes[r.sku], [k]: e.target.value },
                    })
                  }
                />
              );
              return (
                <tr key={r.sku} className={changes[r.sku] ? "bg-amber-50" : ""}>
                  <td className="min-w-60!">
                    <Link
                      href={"/admin/store?view=edit&id=" + r.productId}
                      prefetch={false}
                      className="font-semibold underline decoration-[#c9b492] underline-offset-4"
                    >
                      {r.name}
                    </Link>
                    <p className="muted">{r.sku}</p>
                    <p className="muted">{r.category}</p>
                  </td>
                  <td>{r.price > 0 ? money(r.price) : "Check price"}</td>
                  <td>{r.mrp === null ? "—" : money(r.mrp)}</td>
                  <td>{r.cost === null ? "—" : money(r.cost)}</td>
                  <td>{input("quantity", q)}</td>
                  <td>{r.reserved}</td>
                  <td>{Number(q) - r.reserved}</td>
                  <td>{input("threshold", t)}</td>
                  <td>
                    {r.active
                      ? stockStatus(Number(q), r.reserved, Number(t))
                      : "Hidden"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!shown.length && <p className="p-4">No matching stock.</p>}
      </div>
      <label>
        Reason for adjustment
        <input
          value={reason}
          maxLength={200}
          placeholder="Delivery, damage, recount…"
          onChange={(e) => setReason(e.target.value)}
        />
      </label>
      <div className="line">
        <button
          disabled={
            busy || !edited.length || reason.trim().length < 2 || invalid
          }
          onClick={() =>
            save(
              {
                action: "stock",
                reason,
                rows: edited.map((r) => ({
                  sku: r.sku,
                  version: r.version,
                  quantity: Number(changes[r.sku].quantity ?? r.quantity),
                  threshold: Number(changes[r.sku].threshold ?? r.threshold),
                })),
              },
              () => {
                change({});
                setReason("");
              },
            )
          }
        >
          Save {edited.length} changes
        </button>
        <button className="secondary" onClick={() => change({})}>
          Discard edits
        </button>
        {invalid && "Enter a quantity at least as high as reserved."}
        {feedback}
      </div>
    </section>
  );
}
