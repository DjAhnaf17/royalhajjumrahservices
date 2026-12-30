"use client";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
export function AlertLink() {
  const open = useSearchParams().get("view") === "alerts";
  const router = useRouter();
  const [label, show] = useState("");
  useEffect(() => {
    let active = true;
    let since = 0;
    try {
      since = Number(localStorage.getItem("royal.store.read")) || 0;
    } catch {}
    async function poll() {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/admin/store/alerts?since=" + since);
        if (!r.ok || !active) return;
        const { orders, events, until } = await r.json();
        if (!active) return;
        if (open) {
          if (since && (orders || events)) router.refresh();
          since = until;
          try {
            localStorage.setItem("royal.store.read", String(until));
          } catch {}
          show("");
        } else
          show(
            orders + events
              ? orders + " orders · " + events + " stock changes"
              : "",
          );
      } catch {
        if (active) show("Refresh unavailable");
      }
    }
    void poll();
    const timer = setInterval(poll, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, router]);
  return (
    <Link
      href="/admin/store?view=alerts"
      className="flex items-center gap-3 rounded-xl border border-[#D4AF37]/35 p-3 text-sm text-[#f3e3b6]"
    >
      <Bell className="size-4" />
      <div>
        Store alerts
        <span className="block text-xs" aria-live="polite">
          {label}
        </span>
      </div>
    </Link>
  );
}
