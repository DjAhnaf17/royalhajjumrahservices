import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminUser } from "@/lib/auth";
import "./store.css";
export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if ((await requireAdminUser())?.role !== "ADMIN") notFound();
  return (
    <main className="store-panel mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-7 lg:p-10">
      <header>
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-[.24em] text-[#886325]">
          Royal Hajj & Umrah
        </div>
        <h1 className="font-serif text-4xl font-bold">Online store</h1>
        <nav className="mt-5 flex flex-wrap gap-2" aria-label="Online store">
          {[
            ["", "Products"],
            ["stock", "Stock & prices"],
            ["import", "Excel import"],
            ["history", "History"],
            ["alerts", "Alerts"],
            ["coupons", "Coupons"],
            ["reviews", "Reviews"],
            ["analytics", "Analytics"],
          ].map(([href, label]) => (
            <Link
              key={label}
              className="rounded-full border border-[#d8c9b4] bg-white px-4 py-2 text-sm font-semibold hover:bg-amber-50"
              href={"/admin/store" + (href ? "?view=" + href : "")}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </main>
  );
}
