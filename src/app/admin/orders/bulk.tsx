"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
export function Bulk({ children }: { children: React.ReactNode }) {
  const [message, set] = useState(""),
    [busy, pending] = useState(false);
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
              " updates confirmed. Review remaining orders before retrying.",
          );
          router.refresh();
        }
      }}
    >
      <fieldset disabled={busy}>
        {children}
        <Button className="mt-4" type="submit">
          Process selected confirmed orders
        </Button>
        <p role="status">{message}</p>
      </fieldset>
    </form>
  );
}
