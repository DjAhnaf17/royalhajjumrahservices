"use client";

import { useState, useRef } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export default function ManualForm({
  options,
}: {
  options: {
    productId: string;
    variantId: string | null;
    slug: string;
    name: string;
    price: number;
  }[];
}) {
  const [items, setItems] = useState([{ index: 0, quantity: 1 }]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const token = useRef("");

  const subtotal = items.reduce(
    (s, i) => s + options[i.index].price * i.quantity,
    0
  );
  const shipping =
    subtotal >= siteConfig.freeShippingThreshold
      ? 0
      : siteConfig.standardShippingFee;
  const total = subtotal + shipping;

  const customerFields = [
    { key: "customerName", label: "Full name", required: true, type: "text" },
    {
      key: "customerEmail",
      label: "Email address",
      required: true,
      type: "email",
    },
    {
      key: "customerPhone",
      label: "Phone number",
      required: true,
      type: "text",
    },
  ];
  const addressFields = [
    {
      key: "addressLine1",
      label: "Address line 1",
      required: true,
      span: "sm:col-span-2",
    },
    {
      key: "addressLine2",
      label: "Address line 2 (optional)",
      required: false,
      span: "sm:col-span-2",
    },
    { key: "city", label: "City", required: true, span: "" },
    { key: "state", label: "State", required: true, span: "" },
    { key: "postalCode", label: "Postal code", required: true, span: "" },
    {
      key: "notes",
      label: "Order notes (optional)",
      required: false,
      span: "",
    },
  ];

  return (
    <form
      className="space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          !confirm(
            "Create a guest COD order for " + formatCurrency(total) + "?"
          )
        )
          return;
        const {
          customerName,
          customerEmail,
          customerPhone,
          notes,
          ...shippingAddress
        } = Object.fromEntries(new FormData(e.currentTarget));
        setBusy(true);
        setError("");
        token.current ||= crypto.randomUUID();
        try {
          const res = await fetch("/api/orders/create", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "idempotency-key": token.current,
            },
            body: JSON.stringify({
              manual: true,
              paymentMethod: "COD",
              customerName,
              customerEmail,
              customerPhone,
              notes,
              shippingAddress,
              items: items.map((i) => ({
                ...options[i.index],
                quantity: i.quantity,
              })),
            }),
          });
          const data = await res.json();
          if (res.ok) {
            location.replace(
              "/admin/orders?q=" + encodeURIComponent(data.orderNumber)
            );
            return;
          }
          setError(data.error);
        } catch {
          setError("Check the orders list before retrying.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <section className="rounded-2xl border border-[#E0D3C0] bg-white p-6 shadow-xs space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#0D0B09] border-b border-[#EFE7DA] pb-3">
          Customer Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {customerFields.map((f) => (
            <label key={f.key} className="block space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#665848]">
                {f.label}
              </span>
              <Input
                required={f.required}
                type={f.type}
                name={f.key}
                className="h-10 rounded-xl bg-[#FBF8F3]"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E0D3C0] bg-white p-6 shadow-xs space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#0D0B09] border-b border-[#EFE7DA] pb-3">
          Shipping Address
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {addressFields.map((f) => (
            <label key={f.key} className={`block space-y-1.5 ${f.span}`}>
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#665848]">
                {f.label}
              </span>
              <Input
                required={f.required}
                type="text"
                name={f.key}
                className="h-10 rounded-xl bg-[#FBF8F3]"
              />
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E0D3C0] bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#EFE7DA] pb-3">
          <h2 className="font-serif text-xl font-bold text-[#0D0B09]">
            Order Items
          </h2>
          <button
            type="button"
            onClick={() => setItems([...items, { index: 0, quantity: 1 }])}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/12 px-3 py-1.5 text-xs font-semibold text-[#5C440D] transition-colors hover:bg-[#D4AF37]/22 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add item
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, i) => (
            <div
              className="flex flex-wrap items-center gap-2 rounded-xl border border-[#EFE7DA] bg-[#FBF8F3] p-2.5 sm:flex-nowrap"
              key={i}
            >
              <select
                className="h-10 min-w-0 flex-1 rounded-lg border border-[#D8C9B4] bg-white px-3 text-sm focus:border-[#D4AF37] focus:outline-none"
                aria-label="Product"
                value={item.index}
                onChange={(e) =>
                  setItems(
                    items.map((r, j) =>
                      i === j ? { ...r, index: Number(e.target.value) } : r
                    )
                  )
                }
              >
                {options.map((o, k) => (
                  <option key={k} value={k}>
                    {o.name} · {formatCurrency(o.price)}
                  </option>
                ))}
              </select>
              <Input
                aria-label="Quantity"
                className="h-10 w-20 rounded-lg bg-white text-center"
                type="number"
                min={1}
                max={50}
                required
                value={item.quantity}
                onChange={(e) =>
                  setItems(
                    items.map((r, j) =>
                      i === j ? { ...r, quantity: Number(e.target.value) } : r
                    )
                  )
                }
              />
              {items.length > 1 && (
                <button
                  type="button"
                  aria-label="Remove item"
                  onClick={() => setItems(items.filter((_, j) => i !== j))}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 transition-colors hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-r from-[#0D0B09] to-[#241A13] p-6 text-[#F5EFE6] shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="space-y-1 text-[#C9B8A3]">
            <p>
              Subtotal:{" "}
              <span className="font-semibold text-[#F5EFE6]">
                {formatCurrency(subtotal)}
              </span>
            </p>
            <p>
              Shipping:{" "}
              <span className="font-semibold text-[#F5EFE6]">
                {shipping === 0 ? "Free" : formatCurrency(shipping)}
              </span>
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#D4AF37]">
              Total (COD)
            </p>
            <p className="font-serif text-3xl font-bold text-[#F3E3B6]">
              {formatCurrency(total)}
            </p>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-400/40 bg-red-950/60 px-4 py-2.5 text-xs font-medium text-red-200"
          >
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={busy}
          className="h-12 w-full rounded-xl bg-gradient-to-r from-[#E6C86E] via-[#D4AF37] to-[#C89D28] text-sm font-bold text-[#0D0B09] shadow-sm hover:opacity-95"
        >
          {busy
            ? "Creating order…"
            : `Place COD order · ${formatCurrency(total)}`}
        </Button>
      </section>
    </form>
  );
}
