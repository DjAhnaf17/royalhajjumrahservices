import { getOverview } from "@/lib/admin-overview";
import Link from "next/link";
import React from "react";
import { redirect } from "next/navigation";
import { ArrowRight, Clock, Plus, Users, Wallet } from "lucide-react";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";
import { StatusPill } from "@/components/admin/status-pill";

export default async function AdminPage() {
  const admin = await requireAdminUser();
  if (!admin) {
    redirect("/login?redirect=/admin");
  }

  const {
    orders,
    products,
    categories,
    inquiries,
    packages,
    orderCount,
    revenue,
    inquiryCount,
    outstanding,
    counts,
    customers,
    today,
  } = await getOverview(prisma);

  const outstandingAmount = outstanding.toLocaleString("en-IN", { style: "currency", currency: "INR" });

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Executive Command Header */}
        <section className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#0D0B09] via-[#1C140E] to-[#241A13] p-6 sm:p-8 text-[#F5EFE6] shadow-[0_24px_60px_-24px_rgba(13,11,9,0.55)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#D4AF37]/12 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent"
          />

          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D4AF37]">
                    Administration
                  </span>
                  <StatusPill status={admin.role} />
                </div>
                <h1 className="font-serif text-2xl font-bold tracking-tight text-[#F3E3B6] sm:text-4xl">
                  Operations Console
                </h1>
                <p className="text-xs sm:text-sm text-[#C9B8A3]">
                  Signed in as {admin.email}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {admin.role === "ADMIN" && (
                  <Link
                    href="/admin/orders/new"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E6C86E] via-[#D4AF37] to-[#C89D28] px-4 text-xs font-bold text-[#0D0B09] shadow-[0_10px_24px_-10px_rgba(212,175,55,0.55)] transition-transform hover:scale-[1.02]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New order
                  </Link>
                )}
                <Link
                  href="/admin/orders"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#0D0B09]/50 px-4 text-xs font-semibold text-[#F5EFE6] transition-colors hover:border-[#D4AF37] hover:bg-[#241A13] hover:text-[#F3E3B6]"
                >
                  Manage orders
                  <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
                </Link>
              </div>
            </div>

            <div className="grid gap-3 border-t border-[#D4AF37]/18 pt-5 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.04] px-4 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
                  <Wallet className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#C9B8A3]/80">
                    Outstanding
                  </p>
                  <p className="truncate font-serif text-lg font-bold text-[#F5EFE6]">
                    {outstandingAmount}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.04] px-4 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#C9B8A3]/80">
                    Today&apos;s orders
                  </p>
                  <p className="font-serif text-lg font-bold text-[#F5EFE6]">
                    {today}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.04] px-4 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#C9B8A3]/80">
                    Customers
                  </p>
                  <p className="font-serif text-lg font-bold text-[#F5EFE6]">
                    {customers}
                  </p>
                </div>
              </div>
            </div>

            {counts.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {counts.map((c) => (
                  <Link
                    key={c.status}
                    href={"/admin/orders?status=" + c.status}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/25 bg-[#0D0B09]/45 px-3 py-1 text-[11px] font-medium text-[#E9DFD0] transition-colors hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/15 hover:text-[#F3E3B6]"
                  >
                    <span className="capitalize">
                      {c.status.replaceAll("_", " ").toLowerCase()}
                    </span>
                    <span className="rounded-full bg-[#D4AF37]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#F3E3B6]">
                      {c._count}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <AdminDashboardClient
          isAdmin={admin.role === "ADMIN"}
          stats={{
            totalOrders: orderCount,
            totalProducts: products.filter((p) => p.isActive).length,
            totalRevenue: revenue,
            totalInquiries: inquiryCount,
          }}
          orders={orders}
          products={products}
          categories={categories}
          inquiries={inquiries}
          packages={packages}
        />
      </div>
    </div>
  );
}
