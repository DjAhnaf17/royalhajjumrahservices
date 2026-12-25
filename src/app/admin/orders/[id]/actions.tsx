"use client";

import { useState } from "react";
import { Printer, Truck } from "lucide-react";
import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { transitions, paymentActions } from "@/lib/order-policy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  async function save(data: Record<string, unknown>) {
    if (
      !confirm(
        "Confirm " +
          (data.status ?? data.paymentStatus ?? data.action) +
          (data.action === "payment"
            ? " for " + total + "? This records an offline transaction only."
            : "?")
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

  const nextStatuses = transitions[status].filter(
    (s) => admin || !["CANCELLED", "RETURNED"].includes(s)
  );
  const payActions = admin && cod ? paymentActions(status, paymentStatus) : [];

  return (
    <fieldset disabled={busy} className="space-y-5 print:hidden">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900"
        >
          {error}
        </p>
      )}

      <div className="space-y-2">
        <label className="block space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#665848]">
            Internal note or reason
          </span>
          <Input
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note for this order or transition…"
            className="h-10 rounded-xl bg-[#FBF8F3]"
          />
        </label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!note.trim()}
          onClick={() => save({ action: "note" })}
          className="rounded-xl border-[#D8C9B4] text-[#241A13] hover:bg-[#EFE7DA]"
        >
          Add note
        </Button>
      </div>

      {nextStatuses.length > 0 && (
        <div className="space-y-2 border-t border-[#EFE7DA] pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#665848]">
            Update status
          </p>
          <div className="flex flex-wrap gap-2">
            {nextStatuses.map((s) => {
              const destructive = ["CANCELLED", "RETURNED"].includes(s);
              return (
                <Button
                  key={s}
                  type="button"
                  size="sm"
                  variant={destructive ? "outline" : "default"}
                  onClick={() =>
                    save({
                      action: "status",
                      status: s,
                      restock:
                        s === "RETURNED" &&
                        confirm(
                          "Are all returned items suitable for restocking? Cancel keeps them out of inventory."
                        ),
                    })
                  }
                  className={cn(
                    "rounded-xl capitalize",
                    destructive
                      ? "border-red-300 text-red-800 hover:bg-red-50"
                      : "bg-[#241A13] text-[#F3E3B6] ring-1 ring-[#D4AF37]/30 hover:bg-[#0D0B09]"
                  )}
                >
                  {s.replaceAll("_", " ").toLowerCase()}
                </Button>
              );
            })}
          </div>
        </div>
      )}

      {payActions.length > 0 && (
        <div className="space-y-2 border-t border-[#EFE7DA] pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#665848]">
            COD Payment Recording
          </p>
          <div className="flex flex-col gap-2">
            {payActions.map((p) => (
              <Button
                key={p}
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  save({ action: "payment", paymentStatus: p, confirmed: true })
                }
                className={cn(
                  "justify-center rounded-xl font-semibold",
                  p === "CAPTURED"
                    ? "border-emerald-700/35 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                    : p === "FAILED"
                      ? "border-amber-700/35 bg-amber-50 text-amber-900 hover:bg-amber-100"
                      : "border-red-700/35 bg-red-50 text-red-900 hover:bg-red-100"
                )}
              >
                {p === "CAPTURED"
                  ? "Record full payment " + total
                  : p === "FAILED"
                    ? "Record failed collection"
                    : "Record full refund " + total}
              </Button>
            ))}
          </div>
        </div>
      )}

      <form
        className="space-y-3 border-t border-[#EFE7DA] pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          save({
            action: "shipping",
            ...Object.fromEntries(new FormData(e.currentTarget)),
          });
        }}
      >
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#665848]">
          <Truck className="h-3.5 w-3.5 text-[#9E7C22]" />
          Shipping Details
        </p>
        <label className="block space-y-1 text-xs font-medium text-[#241A13]">
          <span>Courier</span>
          <Input
            name="courier"
            defaultValue={courier ?? ""}
            placeholder="Delhivery, Blue Dart, India Post…"
            className="h-10 rounded-xl bg-[#FBF8F3]"
          />
        </label>
        <label className="block space-y-1 text-xs font-medium text-[#241A13]">
          <span>Tracking number</span>
          <Input
            name="trackingNumber"
            defaultValue={trackingNumber ?? ""}
            className="h-10 rounded-xl bg-[#FBF8F3] font-mono text-xs"
          />
        </label>
        <label className="block space-y-1 text-xs font-medium text-[#241A13]">
          <span>Tracking URL (HTTPS)</span>
          <Input
            type="url"
            name="trackingUrl"
            defaultValue={trackingUrl ?? ""}
            placeholder="https://…"
            className="h-10 rounded-xl bg-[#FBF8F3] text-xs"
          />
        </label>
        <Button
          type="submit"
          className="h-10 w-full rounded-xl bg-gradient-to-r from-[#E6C86E] via-[#D4AF37] to-[#C89D28] font-bold text-[#0D0B09] hover:opacity-95"
        >
          Save shipping details
        </Button>
      </form>

      <div className="border-t border-[#EFE7DA] pt-4">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D8C9B4] bg-[#FBF8F3] px-4 py-2.5 text-xs font-semibold text-[#241A13] transition-colors hover:border-[#D4AF37] hover:bg-[#EFE7DA] cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5 text-[#9E7C22]" />
          Print or save order as PDF
        </button>
      </div>
    </fieldset>
  );
}
