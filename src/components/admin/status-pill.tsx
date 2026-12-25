import React from "react";
import { cn } from "@/lib/utils";

const TONE_MAP: Record<string, string> = {
  // Positive / Completed
  DELIVERED: "border-emerald-700/25 bg-emerald-50 text-emerald-900",
  CAPTURED: "border-emerald-700/25 bg-emerald-50 text-emerald-900",
  CONFIRMED: "border-emerald-700/25 bg-emerald-50 text-emerald-900",
  ACTIVE: "border-emerald-700/25 bg-emerald-50 text-emerald-900",
  PUBLISHED: "border-emerald-700/25 bg-emerald-50 text-emerald-900",

  // In-progress / Royal Gold
  PROCESSING: "border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[#5C440D]",
  PACKED: "border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[#5C440D]",
  SHIPPED: "border-sky-700/25 bg-sky-50 text-sky-900",
  QUOTED: "border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[#5C440D]",
  AUTHORIZED: "border-sky-700/25 bg-sky-50 text-sky-900",

  // Pending / Neutral warm
  PENDING: "border-amber-700/25 bg-amber-50 text-amber-900",
  NEW: "border-amber-700/25 bg-amber-50 text-amber-900",
  CONTACTED: "border-sky-700/25 bg-sky-50 text-sky-900",
  DRAFT: "border-stone-400/40 bg-stone-100 text-stone-700",
  HIDDEN: "border-stone-400/40 bg-stone-100 text-stone-700",
  DISABLED: "border-stone-400/40 bg-stone-100 text-stone-700",

  // Attention / Destructive
  CANCELLED: "border-red-700/25 bg-red-50 text-red-900",
  FAILED: "border-red-700/25 bg-red-50 text-red-900",
  RETURN_REQUESTED: "border-orange-700/30 bg-orange-50 text-orange-900",
  RETURNED: "border-red-700/25 bg-red-50 text-red-900",
  REFUNDED: "border-rose-700/25 bg-rose-50 text-rose-900",

  // Roles
  ADMIN: "border-[#D4AF37]/50 bg-[#D4AF37]/18 text-[#F3E3B6]",
  STAFF: "border-stone-500/40 bg-white/10 text-[#E9DFD0]",
  CUSTOMER: "border-border bg-[#EFE7DA] text-[#241A13]",
};

export function StatusPill({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status.toUpperCase();
  const label = status.replaceAll("_", " ");
  const style =
    TONE_MAP[key] ?? "border-[#E0D3C0] bg-[#EFE7DA] text-[#241A13]";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide capitalize whitespace-nowrap",
        style,
        className
      )}
    >
      {label.toLowerCase()}
    </span>
  );
}
