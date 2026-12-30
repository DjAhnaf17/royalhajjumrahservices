"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItemData, CurrencyCode } from "@/types";
import { siteConfig } from "@/config/site";
import { discount, type Coupon } from "@/lib/store";

interface CartContextValue {
  items: CartItemData[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  promoCode: string;
  promoDiscount: number;
  promoMessage: string;
  applyPromoCode: (code: string) => Promise<void>;
  removePromoCode: () => void;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItemData, "id">) => void;
  addManyItems: (items: Omit<CartItemData, "id">[]) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  trackViewedProduct: (productId: string) => void;
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_STORAGE_KEY = "rhu_cart_v1";
const WISHLIST_STORAGE_KEY = "rhu_wishlist_v1";
const CURRENCY_STORAGE_KEY = "rhu_currency_v1";
const RECENT_STORAGE_KEY = "rhu_recent_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItemData[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>("INR");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const promoCode = coupon?.code ?? "";
  const [promoMessage, setPromoMessage] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
        const savedRecent = localStorage.getItem(RECENT_STORAGE_KEY);
        if (savedCart) setItems(JSON.parse(savedCart));
        if (savedWishlist) setWishlistIds(JSON.parse(savedWishlist));
        if (savedRecent) setRecentlyViewedIds(JSON.parse(savedRecent));
        localStorage.removeItem(CURRENCY_STORAGE_KEY);
      } catch {
        // Ignore storage parse failures
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        RECENT_STORAGE_KEY,
        JSON.stringify(recentlyViewedIds),
      );
    } catch {}
  }, [recentlyViewedIds, hydrated]);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    } catch {}
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((incoming: Omit<CartItemData, "id">) => {
    const lineId = `${incoming.productId}:${incoming.variantId ?? "default"}`;
    setItems((prev) => {
      const existing = prev.find((item) => item.id === lineId);
      if (existing) {
        return prev.map((item) =>
          item.id === lineId
            ? {
                ...item,
                ...incoming,
                quantity: Math.min(
                  incoming.maxStock,
                  50,
                  item.quantity + incoming.quantity,
                ),
              }
            : item,
        );
      }
      return [...prev, { ...incoming, id: lineId }];
    });
    setIsDrawerOpen(true);
  }, []);

  const addManyItems = useCallback(
    (incomingList: Omit<CartItemData, "id">[]) => {
      if (incomingList.length === 0) return;
      setItems((prev) => {
        const next = [...prev];
        for (const incoming of incomingList) {
          const lineId = `${incoming.productId}:${incoming.variantId ?? "default"}`;
          const idx = next.findIndex((item) => item.id === lineId);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              ...incoming,
              quantity: Math.min(
                incoming.maxStock,
                50,
                next[idx].quantity + incoming.quantity,
              ),
            };
          } else {
            next.push({ ...incoming, id: lineId });
          }
        }
        return next;
      });
      setIsDrawerOpen(true);
    },
    [],
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.min(item.maxStock, 50, quantity) }
          : item,
      ),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
    setPromoMessage("");
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  }, []);

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds],
  );

  const trackViewedProduct = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 6);
    });
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + Math.round(item.unitPrice * 100) * item.quantity,
        0,
      ) / 100,
    [items],
  );

  const promoResult = discount(coupon, subtotal);
  const promoDiscount = promoResult.discountAmount;
  const applyPromoCode = useCallback(
    async (rawCode: string) => {
      setPromoMessage("Checking code…");
      setCoupon(null);
      try {
        const res = await fetch("/api/coupons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: rawCode }),
        });
        if (!res.ok) throw Error();
        const rule: Coupon | null = await res.json();
        const result = discount(rule, subtotal);
        if (result.valid) setCoupon(rule);
        setPromoMessage(result.message);
      } catch {
        setPromoMessage("Could not check the code. Try again.");
      }
    },
    [subtotal],
  );
  const removePromoCode = useCallback(() => {
    setCoupon(null);
    setPromoMessage("");
  }, []);

  const shippingFee = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal >= siteConfig.freeShippingThreshold
      ? 0
      : siteConfig.standardShippingFee;
  }, [subtotal]);

  const total = Math.max(0, subtotal - promoDiscount) + shippingFee;

  const value = useMemo(
    () => ({
      items,
      wishlistIds,
      recentlyViewedIds,
      currency,
      setCurrency,
      promoCode: promoResult.valid ? promoCode : "",
      promoDiscount,
      promoMessage: coupon ? promoResult.message : promoMessage,
      applyPromoCode,
      removePromoCode,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      addManyItems,
      removeItem,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      trackViewedProduct,
      itemCount,
      subtotal,
      shippingFee,
      total,
    }),
    [
      items,
      wishlistIds,
      recentlyViewedIds,
      currency,
      setCurrency,
      promoCode,
      promoResult.valid,
      coupon,
      promoResult.message,
      promoDiscount,
      promoMessage,
      applyPromoCode,
      removePromoCode,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      addManyItems,
      removeItem,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      trackViewedProduct,
      itemCount,
      subtotal,
      shippingFee,
      total,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
