"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CalendarCheck,
  FileText,
  Package,
  ShoppingCart,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AdminProps {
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
    customerEmail: string;
    totalAmount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }[];
  products: {
    id: string;
    name: string;
    slug: string;
    categoryName: string;
    price: number;
    stock: number;
    isActive: boolean;
  }[];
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

export function AdminDashboardClient({
  stats,
  orders: initialOrders,
  products: initialProducts,
  categories,
  inquiries: initialInquiries,
  packages: initialPackages,
}: AdminProps) {
  const [tab, setTab] = useState<
    "overview" | "products" | "orders" | "travel" | "content"
  >("overview");
  const [orders, setOrders] = useState(initialOrders);
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [feedback, setFeedback] = useState("");

  const [newProduct, setNewProduct] = useState({
    categoryId: categories[0]?.id || "",
    name: "",
    slug: "",
    description: "",
    price: "",
    imageUrl: "/images/products/ihram-cotton.jpg",
    stockQuantity: "25",
  });

  const [heroForm, setHeroForm] = useState({
    makkahVideoUrl: "/videos/mekkah.mp4",
    madinahVideoUrl: "/videos/medinah.mp4",
    headline: "Your Sacred Journey Begins Here.",
  });

  const lowStock = initialProducts.filter((p) => p.stock <= 10);

  const handleOrderStatusChange = async (orderId: string, status: string) => {
    setFeedback("");
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
      setFeedback("Order status updated.");
    }
  };

  const handleInquiryStatusChange = async (
    inquiryId: string,
    status: string
  ) => {
    setFeedback("");
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inquiryId, status }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((i) => (i.id === inquiryId ? { ...i, status } : i))
      );
      setFeedback("Inquiry status updated.");
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback("");
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProduct),
    });
    const data = await res.json();
    if (res.ok) {
      setFeedback(`Created product: ${data.product.name}`);
      setNewProduct({
        categoryId: categories[0]?.id || "",
        name: "",
        slug: "",
        description: "",
        price: "",
        imageUrl: "/images/products/ihram-cotton.jpg",
        stockQuantity: "25",
      });
    } else {
      setFeedback(data.error || "Failed to create product.");
    }
  };

  const handleSaveHeroContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback("");
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "hero_media",
        section: "hero",
        title: heroForm.headline,
        metadata: {
          makkahVideoUrl: heroForm.makkahVideoUrl,
          madinahVideoUrl: heroForm.madinahVideoUrl,
        },
      }),
    });
    setFeedback(
      res.ok ? "Hero media settings saved." : "Unable to update hero settings."
    );
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "travel", label: "Hajj & Umrah", icon: CalendarCheck },
    { id: "content", label: "CMS & Videos", icon: FileText },
  ] as const;

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-emerald-deep text-ivory"
                  : "bg-white text-charcoal border border-border hover:border-gold"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-xl border border-gold/50 bg-white px-4 py-3 text-sm font-medium text-forest">
          {feedback}
        </div>
      )}

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Total Revenue
              </div>
              <div className="mt-2 font-serif text-3xl font-bold text-forest">
                {formatCurrency(stats.totalRevenue)}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Total Orders
              </div>
              <div className="mt-2 font-serif text-3xl font-bold text-forest">
                {stats.totalOrders}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Active Products
              </div>
              <div className="mt-2 font-serif text-3xl font-bold text-forest">
                {stats.totalProducts}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Booking Inquiries
              </div>
              <div className="mt-2 font-serif text-3xl font-bold text-forest">
                {stats.totalInquiries}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
              <h2 className="font-serif text-xl font-semibold text-forest">
                Recent Orders
              </h2>
              {orders.slice(0, 5).map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between border-b border-border/60 pb-3 text-sm"
                >
                  <div>
                    <div className="font-mono font-bold text-forest">
                      {o.orderNumber}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {o.customerName}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="gold">{o.status}</Badge>
                    <span className="font-semibold">
                      {formatCurrency(o.totalAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-gold-dark" />
                <h2 className="font-serif text-xl font-semibold text-forest">
                  Inventory Alerts (≤ 10 Units)
                </h2>
              </div>
              {lowStock.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  All products are sufficiently stocked.
                </p>
              ) : (
                lowStock.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border-b border-border/60 pb-2 text-sm"
                  >
                    <span>{item.name}</span>
                    <Badge variant="destructive">{item.stock} left</Badge>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === "products" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreateProduct}
            className="lg:col-span-5 rounded-2xl border border-border bg-white p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-forest">
              Add New Product
            </h2>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <select
                value={newProduct.categoryId}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, categoryId: e.target.value })
                }
                className="flex h-11 w-full rounded-lg border border-input bg-white px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Product Name</Label>
              <Input
                required
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <Input
                required
                value={newProduct.slug}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, slug: e.target.value })
                }
                placeholder="organic-cotton-ihram"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Price (INR)</Label>
                <Input
                  type="number"
                  required
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, price: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Stock</Label>
                <Input
                  type="number"
                  required
                  value={newProduct.stockQuantity}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      stockQuantity: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Input
                required
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
              />
            </div>
            <Button type="submit" className="w-full">
              Create Product
            </Button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-border bg-white p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-forest">
              Catalog ({initialProducts.length})
            </h2>
            <div className="divide-y divide-border">
              {initialProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <div className="font-semibold text-forest">{p.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {p.categoryName} · Stock: {p.stock}
                    </div>
                  </div>
                  <div className="font-semibold text-forest">
                    {formatCurrency(p.price)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-forest">
            Order Management
          </h2>
          <div className="divide-y divide-border">
            {orders.map((o) => (
              <div
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm"
              >
                <div>
                  <div className="font-mono font-bold text-forest">
                    {o.orderNumber}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {o.customerName} ({o.customerEmail}) · Payment:{" "}
                    {o.paymentStatus}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">
                    {formatCurrency(o.totalAmount)}
                  </span>
                  <select
                    value={o.status}
                    onChange={(e) =>
                      handleOrderStatusChange(o.id, e.target.value)
                    }
                    className="h-9 rounded-lg border border-border bg-ivory px-2.5 text-xs font-medium"
                  >
                    {[
                      "PENDING",
                      "CONFIRMED",
                      "PROCESSING",
                      "SHIPPED",
                      "DELIVERED",
                      "CANCELLED",
                      "REFUNDED",
                    ].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HAJJ & UMRAH INQUIRIES & PACKAGES */}
      {tab === "travel" && (
        <div className="space-y-8">
          <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-forest">
              Booking Inquiries ({inquiries.length})
            </h2>
            <div className="divide-y divide-border">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm"
                >
                  <div>
                    <div className="font-mono font-bold text-forest">
                      {inq.referenceCode}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {inq.fullName} · {inq.email} · {inq.pilgrimageType} ·{" "}
                      {inq.departureCity} ({inq.travelerCount} pax)
                    </div>
                  </div>
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      handleInquiryStatusChange(inq.id, e.target.value)
                    }
                    className="h-9 rounded-lg border border-border bg-ivory px-2.5 text-xs font-medium"
                  >
                    {["NEW", "CONTACTED", "QUOTED", "CONFIRMED", "CANCELLED"].map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      )
                    )}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-forest">
              Active Travel Packages ({initialPackages.length})
            </h2>
            <div className="divide-y divide-border">
              {initialPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <div className="font-semibold text-forest">{pkg.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {pkg.pilgrimageType} · {pkg.seatsAvailable} seats left
                    </div>
                  </div>
                  <span className="font-semibold text-forest">
                    {formatCurrency(pkg.pricePerPerson)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CMS & HERO VIDEOS */}
      {tab === "content" && (
        <form
          onSubmit={handleSaveHeroContent}
          className="max-w-2xl rounded-2xl border border-border bg-white p-6 space-y-4"
        >
          <h2 className="font-serif text-xl font-semibold text-forest">
            Homepage Hero &amp; Video Sources
          </h2>
          <div className="space-y-1.5">
            <Label>Hero Headline</Label>
            <Input
              value={heroForm.headline}
              onChange={(e) =>
                setHeroForm({ ...heroForm, headline: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Makkah Video URL (MP4 / WebM / Supabase Storage)</Label>
            <Input
              value={heroForm.makkahVideoUrl}
              onChange={(e) =>
                setHeroForm({ ...heroForm, makkahVideoUrl: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Madinah Video URL (MP4 / WebM / Supabase Storage)</Label>
            <Input
              value={heroForm.madinahVideoUrl}
              onChange={(e) =>
                setHeroForm({ ...heroForm, madinahVideoUrl: e.target.value })
              }
            />
          </div>
          <Button type="submit">Save Content Settings</Button>
        </form>
      )}
    </div>
  );
}
