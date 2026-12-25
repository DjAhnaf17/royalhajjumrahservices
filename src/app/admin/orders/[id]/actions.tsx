"use client";
import { useState } from "react";
import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { transitions, paymentActions } from "@/lib/order-policy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export function Actions({
  id,
  status,
  paymentStatus,
  cod,
  admin,
  total,
  revision,
  trackingNumber,
  courier,
  trackingUrl,
}: {
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  cod: boolean;
  admin: boolean;
  total: string;
  revision: number;
  trackingNumber: string | null;
  courier: string | null;
  trackingUrl: string | null;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [note, setNote] = useState("");
  async function save(data: Record<string, unknown>) {
    if (
      !confirm(
        "Confirm " +
          (data.status ?? data.paymentStatus ?? data.action) +
          (data.action === "payment"
            ? " for " + total + "? This records an offline transaction only."
            : "?"),
      )
    )
      return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: id, revision, note, ...data }),
      });
      if (!res.ok) {
        setError((await res.json()).error);
        return;
      }
      window.location.reload();
    } catch {
      setError("Refresh to check whether your update was saved.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <fieldset disabled={busy} className="space-y-4 print:hidden">
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
      <label>
        Internal note or reason
        <Input
          maxLength={1000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={!note.trim()}
          onClick={() => save({ action: "note" })}
        >
          Add note
        </Button>
        {transitions[status]
          .filter((s) => admin || !["CANCELLED", "RETURNED"].includes(s))
          .map((s) => (
            <Button
              key={s}
              onClick={() =>
                save({
                  action: "status",
                  status: s,
                  restock:
                    s === "RETURNED" &&
                    confirm(
                      "Are all returned items suitable for restocking? Cancel keeps them out of inventory.",
                    ),
                })
              }
            >
              {s.replaceAll("_", " ")}
            </Button>
          ))}
      </div>
      {admin && cod && (
        <div className="flex gap-2 flex-wrap">
          {paymentActions(status, paymentStatus).map((p) => (
            <Button
              key={p}
              variant="outline"
              onClick={() =>
                save({ action: "payment", paymentStatus: p, confirmed: true })
              }
            >
              {p === "CAPTURED"
                ? "Record full payment " + total
                : p === "FAILED"
                  ? "Record failed collection"
                  : "Record full refund " + total}
            </Button>
          ))}
        </div>
      )}
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          save({
            action: "shipping",
            ...Object.fromEntries(new FormData(e.currentTarget)),
          });
        }}
      >
        <label>
          Courier
          <Input name="courier" defaultValue={courier ?? ""} />
        </label>
        <label>
          Tracking number
          <Input name="trackingNumber" defaultValue={trackingNumber ?? ""} />
        </label>
        <label>
          Tracking URL (HTTPS)
          <Input
            type="url"
            name="trackingUrl"
            defaultValue={trackingUrl ?? ""}
          />
        </label>
        <Button type="submit">Save shipping details</Button>
      </form>
      <button className="underline" onClick={() => window.print()}>
        Print or save order as PDF
      </button>
    </fieldset>
  );
}
