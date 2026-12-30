"use client";

import Link from "next/link";
import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  FileText,
  IndianRupee,
  Package,
  ShoppingBag,
  ShoppingCart,
  X,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { StatusPill } from "@/components/admin/status-pill";

interface AdminProps {
  isAdmin: boolean;
  stats: {
    totalOrders: number;
    totalProducts: number;
    totalRevenue: number;
    totalInquiries: number;
  };
  orders: {
    id: string;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    status: string;
  }[];
  products: AdminProduct[];
  categories: { id: string; name: string }[];
  inquiries: {
    id: string;
    referenceCode: string;
    fullName: string;
    email: string;
    pilgrimageType: string;
    departureCity: string;
    travelerCount: number;
    status: string;
  }[];
  packages: {
    id: string;
    name: string;
    pilgrimageType: string;
    pricePerPerson: number;
    seatsAvailable: number;
    isActive: boolean;
  }[];
}

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  price: number;
  compareAtPrice: number | null;
  lowOption?: { name: string; stock: number; threshold: number } | null;
  stock: number;
  lowStockThreshold: number;
  isActive: boolean;
}

function stockBadge(p: AdminProduct) {
  if (p.stock <= 0)
    return (
      <span className="inline-flex items-center rounded-full border border-red-700/25 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-900">
        Out of stock
      </span>
    );
  if (p.stock <= p.lowStockThreshold)
    return (
      <span className="inline-flex items-center rounded-full border border-amber-700/30 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
        Low · {p.stock} left
      </span>
    );
  return <Badge variant="gold">{p.stock} in stock</Badge>;
}

export function AdminDashboardClient({
  stats,
  orders,
  isAdmin,
  products,
  inquiries: initialInquiries,
  packages: initialPackages,
}: AdminProps) {
  const [tab, setTab] = useState<"overview" | "travel">("overview");

  const [inquiries, setInquiries] = useState(initialInquiries);
  const [feedback, setFeedback] = useState<{
    message: string;
    tone: "ok" | "error";
  } | null>(null);

  const lowStock = products
    .filter((p) => p.isActive && p.lowOption)
    .map((p) => ({
      ...p,
      name: p.name + " · " + p.lowOption!.name,
      stock: p.lowOption!.stock,
      lowStockThreshold: p.lowOption!.threshold,
    }));

  const notify = (message: string, tone: "ok" | "error" = "ok") =>
    setFeedback({ message, tone });

  const handleInquiryStatusChange = async (
    inquiryId: string,
    status: string,
  ) => {
    setFeedback(null);
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inquiryId, status }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((i) => (i.id === inquiryId ? { ...i, status } : i)),
      );
      notify("Inquiry status updated.");
    } else {
      notify("Unable to update inquiry status.", "error");
    }
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "travel", label: "Hajj & Umrah", icon: CalendarCheck },
    { id: "content", label: "CMS & Media", icon: FileText },
  ] as const;

  const kpis = [
    {
      label: "Collected revenue",
      value: formatCurrency(stats.totalRevenue),
      icon: IndianRupee,
      hint: "Captured payments",
    },
    {
      label: "Total orders",
      value: String(stats.totalOrders),
      icon: ShoppingBag,
      hint: "All-time orders",
    },
    {
      label: "Active products",
      value: String(stats.totalProducts),
      icon: Package,
      hint: `${lowStock.length} needing restock`,
    },
    {
      label: "Booking inquiries",
      value: String(stats.totalInquiries),
      icon: CalendarCheck,
      hint: "Hajj & Umrah leads",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Segmented Tab Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E0D3C0] bg-white/80 p-1.5 shadow-sm backdrop-blur-sm">
        {navItems.map((item) => {
          if (item.id === "content")
            return isAdmin ? (
              <Link
                key={item.id}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium hover:bg-[#EFE7DA]"
                href="/admin/website"
              >
                <FileText className="h-4 w-4 text-[#9E7C22]" />
                Website settings
              </Link>
            ) : null;
          if (item.id === "products")
            return isAdmin ? (
              <Link
                key={item.id}
                href="/admin/store"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium hover:bg-[#EFE7DA]"
              >
                <Package className="size-4" />
                Products
              </Link>
            ) : null;
          if (item.id === "orders") {
            return (
              <Link
                key={item.id}
                href="/admin/orders"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-medium text-[#241A13] transition-colors hover:bg-[#EFE7DA]"
              >
                <ShoppingCart className="h-4 w-4 text-[#9E7C22]" />
                Orders
              </Link>
            );
          }

          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                active
                  ? "bg-gradient-to-r from-[#241A13] to-[#0D0B09] text-[#F3E3B6] shadow-[0_6px_16px_-6px_rgba(13,11,9,0.55)] ring-1 ring-[#D4AF37]/35"
                  : "text-[#665848] hover:bg-[#EFE7DA] hover:text-[#0D0B09]",
              )}
            >
              <Icon className={cn("h-4 w-4", active ? "text-[#D4AF37]" : "")} />
              {item.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          role="status"
          className={cn(
            "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-sm",
            feedback.tone === "error"
              ? "border-red-300 bg-red-50 text-red-900"
              : "border-emerald-700/25 bg-emerald-50 text-emerald-950",
          )}
        >
          <span className="flex items-center gap-2">
            {feedback.tone === "error" ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            )}
            {feedback.message}
          </span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setFeedback(null)}
            className="rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="group relative overflow-hidden rounded-2xl border border-[#E0D3C0] bg-white p-5 shadow-xs transition-all hover:border-[#D4AF37]/60 hover:shadow-md"
                >
                  <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#665848]">
                      {kpi.label}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#9E7C22] ring-1 ring-[#E0D3C0]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#0D0B09]">
                    {kpi.value}
                  </div>
                  <p className="mt-1 text-xs text-[#665848]/85">{kpi.hint}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E0D3C0] bg-white p-6 shadow-xs">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#EFE7DA] pb-3">
                <h2 className="font-serif text-xl font-bold text-[#0D0B09]">
                  Recent Orders
                </h2>
                <Link
                  href="/admin/orders"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7C22] transition-colors hover:text-[#241A13]"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {orders.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#665848]">
                  No orders yet.
                </p>
              ) : (
                <div className="divide-y divide-[#EFE7DA]">
                  {orders.slice(0, 6).map((o) => (
                    <Link
                      key={o.id}
                      href={"/admin/orders/" + o.id}
                      className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3 text-sm transition-colors hover:bg-[#F7F2EA]"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-bold text-[#0D0B09]">
                          {o.orderNumber}
                        </div>
                        <div className="truncate text-xs text-[#665848]">
                          {o.customerName}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <StatusPill status={o.status} />
                        <span className="font-semibold tabular-nums text-[#0D0B09]">
                          {formatCurrency(o.totalAmount)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E0D3C0] bg-white p-6 shadow-xs">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#EFE7DA] pb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-[#9E7C22]" />
                  <h2 className="font-serif text-xl font-bold text-[#0D0B09]">
                    Inventory Alerts
                  </h2>
                </div>
                {isAdmin && (
                  <Link
                    href="/admin/store?view=alerts"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7C22] transition-colors hover:text-[#241A13]"
                  >
                    Manage stock
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
              {lowStock.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-medium text-[#0D0B09]">
                    All products are well stocked
                  </p>
                  <p className="text-xs text-[#665848]">
                    Low-stock items will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#EFE7DA]">
                  {lowStock.slice(0, 8).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#0D0B09]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#665848]">
                          {item.categoryName} · Alert at{" "}
                          {item.lowStockThreshold}
                        </p>
                      </div>
                      {stockBadge(item)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* HAJJ & UMRAH INQUIRIES & PACKAGES */}
      {tab === "travel" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E0D3C0] bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE7DA] pb-3">
              <h2 className="font-serif text-xl font-bold text-[#0D0B09]">
                Booking Inquiries ({inquiries.length})
              </h2>
              <Link
                href="/admin/inquiries"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E7C22] hover:text-[#241A13]"
              >
                Full manager
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-[#EFE7DA]">
              {inquiries.length === 0 && (
                <p className="py-6 text-center text-sm text-[#665848]">
                  No booking inquiries yet.
                </p>
              )}
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0D0B09]">
                        {inq.referenceCode}
                      </span>
                      <StatusPill status={inq.status} />
                    </div>
                    <div className="text-xs text-[#665848]">
                      {inq.fullName} · {inq.email} · {inq.pilgrimageType} ·{" "}
                      {inq.departureCity} ({inq.travelerCount} pax)
                    </div>
                  </div>
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      handleInquiryStatusChange(inq.id, e.target.value)
                    }
                    aria-label={`Status for ${inq.referenceCode}`}
                    className="h-9 rounded-xl border border-[#D8C9B4] bg-[#FBF8F3] px-3 text-xs font-semibold text-[#241A13] focus:border-[#D4AF37] focus:outline-none"
                  >
                    {[
                      "NEW",
                      "CONTACTED",
                      "QUOTED",
                      "CONFIRMED",
                      "CANCELLED",
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E0D3C0] bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE7DA] pb-3">
              <h2 className="font-serif text-xl font-bold text-[#0D0B09]">
                Active Travel Packages ({initialPackages.length})
              </h2>
              {isAdmin && (
                <div className="flex gap-3 text-xs font-semibold text-[#9E7C22]">
                  <Link href="/admin/hajj" className="hover:text-[#241A13]">
                    Edit Hajj →
                  </Link>
                  <Link href="/admin/umrah" className="hover:text-[#241A13]">
                    Edit Umrah →
                  </Link>
                </div>
              )}
            </div>
            <div className="divide-y divide-[#EFE7DA]">
              {initialPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#0D0B09]">
                        {pkg.name}
                      </span>
                      <StatusPill
                        status={pkg.isActive ? "PUBLISHED" : "DRAFT"}
                      />
                    </div>
                    <div className="text-xs text-[#665848]">
                      {pkg.pilgrimageType} · {pkg.seatsAvailable} seats left
                    </div>
                  </div>
                  <span className="font-serif text-base font-bold tabular-nums text-[#0D0B09]">
                    {formatCurrency(pkg.pricePerPerson)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
