import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, Heart, Package, Shield, User } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirect=/account");
  }

  const [orders, inquiries] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { items: true },
    }),
    prisma.bookingInquiry.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { travelPackage: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Customer Portal
            </span>
            <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-forest">
              Assalamu Alaikum, {user.fullName || user.email}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
          </div>

          <div className="flex items-center gap-3">
            {(user.role === "ADMIN" || user.role === "STAFF") && (
              <Button asChild variant="gold">
                <Link href="/admin">
                  <Shield className="h-4 w-4" />
                  Admin Dashboard
                </Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href="/shop">Shop Essentials</Link>
            </Button>
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Profile Summary */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-border bg-white p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-deep/10 text-emerald-deep">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-forest">
                    {user.fullName || "Pilgrim Account"}
                  </div>
                  <Badge variant="secondary">{user.role}</Badge>
                </div>
              </div>
              <div className="border-t border-border pt-4 text-xs text-muted-foreground space-y-1.5">
                <div>Email: {user.email}</div>
                <div>Orders Placed: {orders.length}</div>
                <div>Booking Inquiries: {inquiries.length}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-white p-6 space-y-3">
              <div className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
                <Heart className="h-4 w-4 text-gold-dark" />
                Saved Essentials
              </div>
              <p className="text-xs text-muted-foreground">
                Items you heart across the store are saved for quick checkout
                anytime.
              </p>
              <Button asChild variant="outline" size="sm">
                <Link href="/shop">Browse Store</Link>
              </Button>
            </div>
          </div>

          {/* Orders & Booking Inquiries */}
          <div className="lg:col-span-8 space-y-8">
            <section className="rounded-2xl border border-border bg-white p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-emerald-deep" />
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  Order History
                </h2>
              </div>

              {orders.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No orders recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm"
                    >
                      <div>
                        <Link
                          href={`/orders/${order.orderNumber}`}
                          className="font-mono font-bold text-forest hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                        <div className="text-xs text-muted-foreground">
                          {order.items.length} item(s) ·{" "}
                          {order.createdAt.toDateString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="gold">{order.status}</Badge>
                        <span className="font-semibold text-forest">
                          {formatCurrency(Number(order.totalAmount))}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-white p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-gold-dark" />
                <h2 className="font-serif text-2xl font-semibold text-forest">
                  Pilgrimage Booking Inquiries
                </h2>
              </div>

              {inquiries.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No travel inquiries submitted yet.
                </p>
              ) : (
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
                          {inq.pilgrimageType} ·{" "}
                          {inq.travelPackage?.name ?? "Custom Consultation"} ·{" "}
                          {inq.departureCity}
                        </div>
                      </div>
                      <Badge>{inq.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
