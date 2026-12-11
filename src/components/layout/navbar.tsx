"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  Heart,
  Menu,
  Plus,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useCart } from "@/components/layout/cart-provider";
import type { ProductCardData } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function BrandEmblem({ className }: { className?: string }) {
  if (siteConfig.logoUrl) {
    return (
      <div
        className={cn(
          "relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-gold/60 bg-forest shadow-md",
          className
        )}
      >
        <Image
          src={siteConfig.logoUrl}
          alt={siteConfig.name}
          fill
          sizes="40px"
          className="object-contain p-1"
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-10 w-10 shrink-0", className)}
      aria-hidden="true"
    >
      <circle
        cx="22"
        cy="22"
        r="20"
        fill="#064E3B"
        stroke="#C6A15B"
        strokeWidth="1.5"
      />
      <rect
        x="12.5"
        y="12.5"
        width="19"
        height="19"
        stroke="#DEC185"
        strokeWidth="1.25"
      />
      <rect
        x="12.5"
        y="12.5"
        width="19"
        height="19"
        transform="rotate(45 22 22)"
        stroke="#C6A15B"
        strokeWidth="1.25"
      />
      <circle cx="22" cy="22" r="3.2" fill="#FAF8F1" />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const { itemCount, wishlistIds, openDrawer, currency, setCurrency, addItem } =
    useCart();

  const [scrolled, setScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [liveResults, setLiveResults] = useState<ProductCardData[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/products/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setLiveResults(data.products || []);
        }
      } catch {
        // Ignore aborted fetches
      } finally {
        setSearching(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/shop?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full px-2.5 pt-2.5 pb-1.5 sm:px-5 sm:pt-3 transition-all duration-300 pointer-events-none">
        <div
          className={cn(
            "pointer-events-auto mx-auto max-w-7xl rounded-2xl lg:rounded-full border transition-all duration-300",
            scrolled
              ? "bg-forest/95 border-gold/45 shadow-[0_18px_45px_-12px_rgba(11,61,46,0.75)] backdrop-blur-2xl"
              : "bg-forest/88 border-gold/30 shadow-[0_12px_32px_-12px_rgba(11,61,46,0.55)] backdrop-blur-xl"
          )}
        >
          <div className="flex h-14 sm:h-[68px] items-center justify-between gap-2 px-2.5 sm:px-5">
            {/* Left: Royal Crest + Unbroken Brand Name */}
            <Link
              href="/"
              className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <BrandEmblem className="h-8 w-8 sm:h-10 sm:w-10" />
              <div className="flex flex-col leading-tight">
                <span className="whitespace-nowrap font-serif text-[14px] font-bold tracking-tight text-ivory sm:text-lg">
                  {siteConfig.name}
                </span>
                <span className="hidden whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.22em] text-gold-light sm:block">
                  Pilgrimage Store
                </span>
              </div>
            </Link>

            {/* Center: Segmented Pill Nav with Sliding Gold Indicator */}
            <nav
              className="hidden items-center gap-0.5 rounded-full border border-gold/25 bg-black/15 p-1 lg:flex"
              aria-label="Main navigation"
              onMouseLeave={() => setHoveredNav(null)}
            >
              {siteConfig.navigation.map((item) => {
                const baseHref = item.href.split("#")[0];
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === baseHref && !item.href.includes("#");
                const isHighlighted =
                  hoveredNav === item.label || (!hoveredNav && isActive);

                if (item.children) {
                  return (
                    <div
                      key={item.label}
                      className="relative"
                      onMouseEnter={() => {
                        setHoveredNav(item.label);
                        setMegaOpen(true);
                      }}
                      onMouseLeave={() => setMegaOpen(false)}
                    >
                      <button
                        type="button"
                        onClick={() => setMegaOpen((v) => !v)}
                        aria-expanded={megaOpen}
                        className={cn(
                          "relative z-10 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer",
                          isHighlighted ? "text-charcoal font-semibold" : "text-ivory/90"
                        )}
                      >
                        {isHighlighted && !prefersReducedMotion && (
                          <motion.span
                            layoutId="arabian-nav-pill"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 32,
                            }}
                            className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-gold-light via-gold to-gold-light shadow-sm"
                          />
                        )}
                        {isHighlighted && prefersReducedMotion && (
                          <span className="absolute inset-0 -z-10 rounded-full bg-gold" />
                        )}
                        <span>{item.label}</span>
                        <ChevronDown
                          className={cn(
                            "h-3.5 w-3.5 transition-transform duration-200",
                            megaOpen && "rotate-180"
                          )}
                        />
                      </button>

                      <AnimatePresence>
                        {megaOpen && (
                          <motion.div
                            initial={
                              prefersReducedMotion ? false : { opacity: 0, y: 10 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                              prefersReducedMotion ? undefined : { opacity: 0, y: 8 }
                            }
                            transition={{ duration: 0.2 }}
                            className="royal-glass-dark absolute left-1/2 top-full mt-3 w-[420px] -translate-x-1/2 rounded-3xl p-4 shadow-2xl"
                          >
                            <div className="mb-3 flex items-center justify-between border-b border-gold/25 px-2 pb-2.5">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light">
                                Store Categories
                              </span>
                              <span
                                lang="ar"
                                dir="rtl"
                                className="font-arabic text-base text-gold"
                              >
                                مَتْجَرُ الْحَرَمَيْن
                              </span>
                            </div>
                            <div className="grid gap-1.5">
                              {item.children.map((sub) => (
                                <Link
                                  key={sub.href}
                                  href={sub.href}
                                  className="group flex items-center justify-between rounded-2xl border border-transparent p-3 transition-all hover:border-gold/30 hover:bg-white/10"
                                >
                                  <div>
                                    <div className="text-sm font-semibold text-ivory group-hover:text-gold-light">
                                      {sub.label}
                                    </div>
                                    <div className="mt-0.5 text-xs text-ivory/70">
                                      {sub.description}
                                    </div>
                                  </div>
                                  <ArrowUpRight className="h-4 w-4 text-gold/70 group-hover:text-gold shrink-0" />
                                </Link>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onMouseEnter={() => setHoveredNav(item.label)}
                    className={cn(
                      "relative z-10 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap",
                      isHighlighted ? "text-charcoal font-semibold" : "text-ivory/90"
                    )}
                  >
                    {isHighlighted && !prefersReducedMotion && (
                      <motion.span
                        layoutId="arabian-nav-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-gold-light via-gold to-gold-light shadow-sm"
                      />
                    )}
                    {isHighlighted && prefersReducedMotion && (
                      <span className="absolute inset-0 -z-10 rounded-full bg-gold" />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Search, Currency, Wishlist, Account & Gold Bag */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-full border border-gold/30 bg-white/8 px-2.5 sm:px-3 text-xs font-medium text-ivory/90 transition-colors hover:border-gold hover:text-gold-light cursor-pointer"
                aria-label="Open store search"
              >
                <Search className="h-3.5 w-3.5 text-gold" />
                <span className="hidden xl:inline">Search</span>
              </button>

              <label htmlFor="nav-currency" className="sr-only">
                Display currency
              </label>
              <select
                id="nav-currency"
                value={currency}
                onChange={(e) =>
                  setCurrency(e.target.value as "INR" | "USD" | "SAR")
                }
                className="hidden md:inline-flex h-9 rounded-full border border-gold/30 bg-white/8 px-2.5 text-xs font-semibold text-gold-light focus:outline-none focus:ring-2 focus:ring-gold cursor-pointer"
                aria-label="Select display currency"
              >
                <option value="INR" className="bg-forest text-ivory">₹ INR</option>
                <option value="USD" className="bg-forest text-ivory">$ USD</option>
                <option value="SAR" className="bg-forest text-ivory">﷼ SAR</option>
              </select>

              <Link
                href="/wishlist"
                className="hidden sm:flex relative h-9 w-9 items-center justify-center rounded-full border border-gold/25 bg-white/5 text-ivory/90 transition-colors hover:border-gold hover:text-gold-light"
                aria-label={`Wishlist (${wishlistIds.length} items)`}
              >
                <Heart className="h-4 w-4" />
                {wishlistIds.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-charcoal">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              <Link
                href="/account"
                className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-gold/25 bg-white/5 text-ivory/90 transition-colors hover:border-gold hover:text-gold-light"
                aria-label="Customer account"
              >
                <User className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={openDrawer}
                className="relative inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-full bg-gradient-to-r from-gold-light via-gold to-gold-light px-2.5 sm:px-3.5 text-xs font-bold text-charcoal shadow-md transition-transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                aria-label={`Shopping bag (${itemCount} items)`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Bag</span>
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-ivory">
                  {itemCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/35 bg-white/8 text-ivory hover:border-gold lg:hidden cursor-pointer"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Arabian Glass Navigation Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.nav
                initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                aria-label="Mobile navigation"
                className="overflow-hidden border-t border-gold/25 lg:hidden max-h-[76vh] overflow-y-auto"
              >
                <div className="space-y-1.5 px-4 py-4">
                  {siteConfig.navigation.map((item) => (
                    <div key={item.label}>
                      <Link
                        href={item.href}
                        className={cn(
                          "block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors",
                          pathname === item.href
                            ? "bg-gold text-charcoal font-semibold"
                            : "text-ivory/90 hover:bg-white/10"
                        )}
                      >
                        {item.label}
                      </Link>
                      {item.children && (
                        <div className="ml-4 mt-1 space-y-1 border-l border-gold/40 pl-3">
                          {item.children.map((sub) => (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              className="block rounded-lg px-3 py-1.5 text-xs text-ivory/75 hover:bg-white/10"
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-gold/25 pt-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-ivory/70">Currency:</span>
                      {(["INR", "USD", "SAR"] as const).map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer",
                            currency === code
                              ? "bg-gold text-charcoal"
                              : "border border-gold/35 text-ivory/85"
                          )}
                        >
                          {code}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href="/wishlist"
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 px-3 py-1 text-xs font-medium text-ivory"
                      >
                        <Heart className="h-3.5 w-3.5 text-gold" />
                        Wishlist ({wishlistIds.length})
                      </Link>
                      <Link
                        href="/account"
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 px-3 py-1 text-xs font-medium text-ivory"
                      >
                        <User className="h-3.5 w-3.5 text-gold" />
                        Account
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Centered Command-Palette Frosted Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
            role="dialog"
            aria-modal="true"
            aria-label="Search store products"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-forest/70 backdrop-blur-sm"
            />

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: -10 }}
              className="relative z-10 w-full max-w-2xl rounded-3xl border border-gold/45 bg-ivory p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-forest">
                  Store Search
                </span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-full p-1.5 text-muted-foreground hover:bg-beige-soft hover:text-forest cursor-pointer"
                  aria-label="Close search"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="flex gap-2.5">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-deep" />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Ihram sets, prayer mats, tasbeeh, travel kits..."
                    className="pl-10 bg-white"
                    autoFocus
                  />
                </div>
                <Button type="submit">View All</Button>
              </form>

              <div className="max-h-80 overflow-y-auto rounded-2xl border border-border bg-white p-3">
                {searching ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    Searching products...
                  </p>
                ) : liveResults.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    No matching items found. Try &ldquo;Ihram&rdquo;, &ldquo;Prayer Mat&rdquo;, or &ldquo;Tasbeeh&rdquo;.
                  </p>
                ) : (
                  <ul className="divide-y divide-border/70">
                    {liveResults.map((prod) => (
                      <li
                        key={prod.id}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <Link
                          href={`/products/${prod.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex min-w-0 flex-1 items-center gap-3 hover:opacity-85"
                        >
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-beige-soft">
                            <Image
                              src={prod.primaryImage}
                              alt={prod.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-forest">
                              {prod.name}
                            </div>
                            <div className="text-xs font-medium text-gold-dark">
                              {formatCurrency(prod.price, currency)} ·{" "}
                              {prod.categoryName}
                            </div>
                          </div>
                        </Link>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            addItem({
                              productId: prod.id,
                              variantId: prod.defaultVariantId ?? null,
                              slug: prod.slug,
                              name: prod.name,
                              variantName: prod.defaultVariantName ?? null,
                              image: prod.primaryImage,
                              unitPrice: prod.price,
                              quantity: 1,
                              maxStock: prod.stockQuantity,
                            });
                            setSearchOpen(false);
                          }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
