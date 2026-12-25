"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Bulk({ children }: { children: React.ReactNode }) {
  const [message, set] = useState("");
  const [busy, pending] = useState(false);
  const router = useRouter();

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const rows = new FormData(form)
          .getAll("row")
          .map((s) => JSON.parse(String(s)));
        if (!rows.length) {
          set("Select confirmed orders first.");
          return;
        }
        if (
          !confirm("Move " + rows.length + " confirmed orders to processing?")
        )
          return;
        pending(true);
        let saved = 0;
        try {
          for (const row of rows) {
            const r = await fetch("/api/admin/orders", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...row,
                action: "status",
                status: "PROCESSING",
              }),
            });
            if (r.ok) saved++;
          }
        } finally {
          pending(false);
          form.reset();
          set(
            saved +
              " of " +
              rows.length +
              " updates confirmed. Review remaining orders before retrying."
          );
          router.refresh();
        }
      }}
    >
      <fieldset disabled={busy} className="space-y-4">
        {children}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E0D3C0] bg-white px-4 py-3 shadow-xs">
          <p className="text-xs text-[#665848]">
            Select confirmed orders above to move them into processing together.
          </p>
          <Button
            type="submit"
            size="sm"
            className="rounded-xl bg-[#241A13] text-[#F3E3B6] ring-1 ring-[#D4AF37]/30 hover:bg-[#0D0B09]"
          >
            <CheckCheck className="h-4 w-4 text-[#D4AF37]" />
            {busy ? "Processing…" : "Process selected confirmed orders"}
          </Button>
        </div>
        {message && (
          <p
            role="status"
            className="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-4 py-2.5 text-xs font-semibold text-[#5C440D]"
          >
            {message}
          </p>
        )}
      </fieldset>
    </form>
  );
}
