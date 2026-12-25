"use client";
import { useState, useRef } from "react";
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
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const token = useRef("");
  const subtotal = items.reduce(
    (s, i) => s + options[i.index].price * i.quantity,
    0,
  );
  const total =
    subtotal +
    (subtotal >= siteConfig.freeShippingThreshold
      ? 0
      : siteConfig.standardShippingFee);
  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          !confirm(
            "Create a guest COD order for " + formatCurrency(total) + "?",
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
              "/admin/orders?q=" + encodeURIComponent(data.orderNumber),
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
      {[
        "customerName",
        "customerEmail",
        "customerPhone",
        "addressLine1",
        "addressLine2",
        "city",
        "state",
        "postalCode",
        "notes",
      ].map((k) => (
        <label key={k}>
          {k.replace(/[A-Z]/g, (m) => " " + m).toUpperCase()}
          <Input
            required={!["notes", "addressLine2"].includes(k)}
            type={k === "customerEmail" ? "email" : "text"}
            name={k}
          />
        </label>
      ))}
      {items.map((item, i) => (
        <div className="flex gap-2" key={i}>
          <select
            className="min-w-0 flex-1"
            aria-label="Product"
            value={item.index}
            onChange={(e) =>
              setItems(
                items.map((r, j) =>
                  i === j ? { ...r, index: Number(e.target.value) } : r,
                ),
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
            className="w-20"
            type="number"
            min={1}
            max={50}
            required
            value={item.quantity}
            onChange={(e) =>
              setItems(
                items.map((r, j) =>
                  i === j ? { ...r, quantity: Number(e.target.value) } : r,
                ),
              )
            }
          />
          {items.length > 1 && (
            <button
              type="button"
              onClick={() => setItems(items.filter((_, j) => i !== j))}
            >
              Remove
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={() => setItems([...items, { index: 0, quantity: 1 }])}
      >
        + Add item
      </button>
      <p role="alert">{error}</p>
      <Button type="submit" disabled={busy}>
        Place COD order · {formatCurrency(total)}
      </Button>
    </form>
  );
}
