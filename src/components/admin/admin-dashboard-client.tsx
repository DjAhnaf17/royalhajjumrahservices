"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  CalendarCheck,
  FileText,
  Package,
  Search,
  ShoppingCart,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  stock: number;
  lowStockThreshold: number;
  isActive: boolean;
}

function stockBadge(p: AdminProduct) {
  if (p.stock <= 0) return <Badge variant="destructive">Out of stock</Badge>;
  if (p.stock <= p.lowStockThreshold)
    return <Badge variant="destructive">Low: {p.stock} left</Badge>;
  return <Badge variant="gold">{p.stock} in stock</Badge>;
}

export function AdminDashboardClient({
  stats,
  orders,
  isAdmin,
  products,
  categories,
  inquiries: initialInquiries,
  packages: initialPackages,
}: AdminProps) {
  const [tab, setTab] = useState<
    "overview" | "products" | "orders" | "travel" | "content"
  >("overview");

  const [inquiries, setInquiries] = useState(initialInquiries);
  const [feedback, setFeedback] = useState("");

  const [newProduct, setNewProduct] = useState({
    categoryId: categories[0]?.id || "",
    name: "",
    slug: "",
    description: "",
    price: "",
    imageUrl: "/images/products/ihram-cotton.jpg",
    stockQuantity: "0",
  });

  const [heroForm, setHeroForm] = useState({
    makkahVideoUrl: "/videos/mekkah.mp4",
    madinahVideoUrl: "/videos/medinah.mp4",
    headline: "Your Sacred Journey Begins Here.",
  });

  const router = useRouter();
  const [productQuery, setProductQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<
    "all" | "low" | "out" | "hidden"
  >("all");
  const lowStock = products.filter(
    (p) => p.isActive && p.stock <= p.lowStockThreshold,
  );

  const visibleProducts = products.filter((p) => {
    const q = productQuery.trim().toLowerCase();
    if (q && !`${p.name} ${p.categoryName} ${p.slug}`.toLowerCase().includes(q))
      return false;
    if (stockFilter === "low")
      return p.stock > 0 && p.stock <= p.lowStockThreshold;
    if (stockFilter === "out") return p.stock <= 0;
    if (stockFilter === "hidden") return !p.isActive;
    return true;
  });

  const handleInquiryStatusChange = async (
    inquiryId: string,
    status: string,
  ) => {
    setFeedback("");
    const res = await fetch("/api/admin/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inquiryId, status }),
    });
    if (res.ok) {
      setInquiries((prev) =>
        prev.map((i) => (i.id === inquiryId ? { ...i, status } : i)),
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
      router.refresh();
      setNewProduct({
        categoryId: categories[0]?.id || "",
        name: "",
        slug: "",
        description: "",
        price: "",
        imageUrl: "/images/products/ihram-cotton.jpg",
        stockQuantity: "0",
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
      res.ok ? "Hero media settings saved." : "Unable to update hero settings.",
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
          if (item.id === "orders")
            return (
              <Link
                key={item.id}
                className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm"
                href="/admin/orders"
              >
                <ShoppingCart size={16} />
                Orders
              </Link>
            );
          if (!isAdmin && ["products", "content"].includes(item.id))
            return null;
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
                Collected revenue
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
                  Inventory Alerts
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
                    {stockBadge(item)}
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
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-semibold text-forest">
                Prices &amp; Stock ({products.length})
              </h2>
              <select
                value={stockFilter}
                onChange={(e) =>
                  setStockFilter(e.target.value as typeof stockFilter)
                }
                className="h-9 rounded-lg border border-border bg-ivory px-2.5 text-xs font-medium"
                aria-label="Filter products"
              >
                <option value="all">All products</option>
                <option value="low">Low stock</option>
                <option value="out">Out of stock</option>
                <option value="hidden">Hidden from shop</option>
              </select>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Search products"
                className="pl-9"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Stock goes down automatically when a customer orders and comes
              back on cancellation or approved restocking.
            </p>
            <div className="divide-y divide-border">
              {visibleProducts.length === 0 && (
                <p className="py-4 text-sm text-muted-foreground">
                  No products match.
                </p>
              )}
              {visibleProducts.map((p) => (
                <ProductStockRow
                  key={`${p.id}:${p.price}:${p.compareAtPrice}:${p.stock}:${p.lowStockThreshold}:${p.isActive}`}
                  product={p}
                  onSaved={(message) => {
                    setFeedback(message);
                    router.refresh();
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS */}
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

function ProductStockRow({
  product,
  onSaved,
}: {
  product: AdminProduct;
  onSaved: (message: string) => void;
}) {
  const [price, setPrice] = useState(String(product.price));
  const [compareAt, setCompareAt] = useState(
    product.compareAtPrice ? String(product.compareAtPrice) : "",
  );
  const [stock, setStock] = useState(String(product.stock));
  const [threshold, setThreshold] = useState(String(product.lowStockThreshold));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const dirty =
    Number(price) !== product.price ||
    (compareAt === "" ? null : Number(compareAt)) !== product.compareAtPrice ||
    Number(stock) !== product.stock ||
    Number(threshold) !== product.lowStockThreshold;

  const save = async (changes: Record<string, unknown>, message: string) => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, ...changes }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to save.");
        return;
      }
      onSaved(message);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    save(
      {
        price: Number(price),
        compareAtPrice: compareAt === "" ? null : Number(compareAt),
        ...(Number(stock) !== product.stock
          ? { stockQuantity: Number(stock), expectedStock: product.stock }
          : {}),
        ...(Number(threshold) !== product.lowStockThreshold
          ? { lowStockThreshold: Number(threshold) }
          : {}),
      },
      `Saved ${product.name}.`,
    );
  };

  const fieldClass = "h-9 text-sm";

  return (
    <form onSubmit={handleSave} className="space-y-3 py-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="font-semibold text-forest">{product.name}</div>
          <div className="text-xs text-muted-foreground">
            {product.categoryName}
            {!product.isActive && " · Hidden from shop"}
          </div>
        </div>
        {stockBadge(product)}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="space-y-1">
          <Label className="text-xs">Price (INR)</Label>
          <Input
            type="number"
            min="1"
            step="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Original price</Label>
          <Input
            type="number"
            min="1"
            step="0.01"
            placeholder="None"
            value={compareAt}
            onChange={(e) => setCompareAt(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Stock</Label>
          <Input
            type="number"
            min="0"
            step="1"
            required
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className={fieldClass}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Alert at</Label>
          <Input
            type="number"
            min="0"
            step="1"
            required
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            className={fieldClass}
          />
        </div>
      </div>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={!dirty || saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={saving}
          onClick={() =>
            save(
              { isActive: !product.isActive },
              product.isActive
                ? `${product.name} is now hidden from the shop.`
                : `${product.name} is now visible in the shop.`,
            )
          }
        >
          {product.isActive ? "Hide from shop" : "Show in shop"}
        </Button>
      </div>
    </form>
  );
}
