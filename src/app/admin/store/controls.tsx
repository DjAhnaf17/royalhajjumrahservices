"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Coupon } from "@/lib/store";
export function useSave() {
  const [busy, pending] = useState(false),
    [message, report] = useState("");
  const router = useRouter();
  async function save(body: object, done?: () => void) {
    if (busy) return;
    pending(true);
    report("");
    try {
      const r = await fetch("/api/admin/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        report((await r.json()).error || "Check your changes.");
        return;
      }
      report("Saved successfully.");
      done?.();
      router.refresh();
    } catch {
      report("Connection lost. Refresh to check the latest changes.");
    } finally {
      pending(false);
    }
  }
  return {
    save,
    busy,
    feedback: message ? (
      <p role="status" className="notice">
        {message}
      </p>
    ) : null,
  };
}
export function Command({ body, label }: { body: object; label: string }) {
  const { save, busy, feedback } = useSave();
  return (
    <div className="line">
      <button disabled={busy} onClick={() => save(body)}>
        {label}
      </button>
      {feedback}
    </div>
  );
}
export function CouponForm({ coupon: c }: { coupon?: Coupon }) {
  const { save, busy, feedback } = useSave();
  return (
    <form
      className="sheet stack"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const d = new FormData(form);
        save(
          {
            action: "coupon",
            code: d.get("code"),
            value: Number(d.get("value")),
            minimum: Number(d.get("minimum")),
            percent: d.get("type") === "percent",
            active: d.has("active"),
            expiresAt: d.get("expiry")
              ? new Date(d.get("expiry") + "T23:59:59.999+05:30").toISOString()
              : null,
          },
          () => {
            if (!c) form.reset();
          },
        );
      }}
    >
      <h3>{c?.code ?? "New coupon"}</h3>
      <div className="fields">
        <label>
          Code
          <input
            required
            pattern="[a-zA-Z0-9_\-]{2,40}"
            name="code"
            readOnly={!!c}
            defaultValue={c?.code}
          />
        </label>
        <label>
          Type
          <select
            name="type"
            defaultValue={c?.percent === false ? "flat" : "percent"}
          >
            <option value="percent">Percentage</option>
            <option value="flat">Fixed ₹</option>
          </select>
        </label>
        <label>
          Discount
          <input
            required
            type="number"
            step=".01"
            min=".01"
            name="value"
            defaultValue={c?.value}
          />
        </label>
        <label>
          Minimum order ₹
          <input
            required
            type="number"
            step=".01"
            min="0"
            name="minimum"
            defaultValue={c?.minimum ?? 0}
          />
        </label>
        <label>
          Valid through (IST)
          <input
            type="date"
            name="expiry"
            defaultValue={
              c?.expiresAt
                ? new Date(Date.parse(c.expiresAt) + 19800000)
                    .toISOString()
                    .slice(0, 10)
                : ""
            }
          />
        </label>
      </div>
      <div className="line">
        <label className="line">
          <input
            type="checkbox"
            name="active"
            defaultChecked={c?.active ?? true}
          />
          Enabled
        </label>
        <button disabled={busy}>{c ? "Update coupon" : "Create coupon"}</button>
        {feedback}
      </div>
    </form>
  );
}
