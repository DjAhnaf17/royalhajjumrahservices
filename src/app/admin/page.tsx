import React from "react";
import { redirect } from "next/navigation";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";

export default async function AdminPage() {
  const admin = await requireAdminUser();
  if (!admin) {
    redirect("/login?redirect=/admin");
  }

  const [orders, products, categories, inquiries, packages] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.product.findMany({
      include: { category: true, inventory: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.productCategory.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.bookingInquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.travelPackage.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const totalRevenue = orders
    .filter((o) => o.status !== "CANCELLED" && o.status !== "REFUNDED")
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  return (
    <div className="bg-ivory py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="border-b border-border pb-6">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
            Administration
          </span>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-forest">
            Royal Hajj &amp; Umrah Operations Console
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as {admin.email} ({admin.role})
          </p>
        </header>

        <AdminDashboardClient
          stats={{
            totalOrders: orders.length,
            totalProducts: products.length,
            totalRevenue,
            totalInquiries: inquiries.length,
          }}
          orders={orders.map((o) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            customerName: o.customerName,
            customerEmail: o.customerEmail,
            totalAmount: Number(o.totalAmount),
            status: o.status,
            paymentStatus: o.paymentStatus,
            createdAt: o.createdAt.toISOString(),
          }))}
          products={products.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            categoryName: p.category.name,
            price: Number(p.price),
            stock: p.inventory.reduce((s, inv) => s + inv.quantity, 0),
            isActive: p.isActive,
          }))}
          categories={categories}
          inquiries={inquiries.map((i) => ({
            id: i.id,
            referenceCode: i.referenceCode,
            fullName: i.fullName,
            email: i.email,
            pilgrimageType: i.pilgrimageType,
            departureCity: i.departureCity,
            travelerCount: i.travelerCount,
            status: i.status,
          }))}
          packages={packages.map((pkg) => ({
            id: pkg.id,
            name: pkg.name,
            pilgrimageType: pkg.pilgrimageType,
            pricePerPerson: Number(pkg.pricePerPerson),
            seatsAvailable: pkg.seatsAvailable,
            isActive: pkg.isActive,
          }))}
        />
      </div>
    </div>
  );
}
