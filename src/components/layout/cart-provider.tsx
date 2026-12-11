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
import { evaluatePromoCode } from "@/lib/utils";

interface CartContextValue {
  items: CartItemData[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  promoCode: string;
  promoDiscount: number;
  promoMessage: string;
  applyPromoCode: (code: string) => { valid: boolean; message: string };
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
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      const savedCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY);
      const savedRecent = localStorage.getItem(RECENT_STORAGE_KEY);
      if (savedCart) setItems(JSON.parse(savedCart));
      if (savedWishlist) setWishlistIds(JSON.parse(savedWishlist));
      if (
        savedCurrency === "INR" ||
        savedCurrency === "USD" ||
        savedCurrency === "SAR"
      ) {
        setCurrencyState(savedCurrency);
      }
      if (savedRecent) setRecentlyViewedIds(JSON.parse(savedRecent));
    } catch {
      // Ignore storage parse failures
    } finally {
      setHydrated(true);
    }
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
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyViewedIds));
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
                quantity: Math.min(
                  item.maxStock || 99,
                  item.quantity + incoming.quantity
                ),
              }
            : item
        );
      }
      return [...prev, { ...incoming, id: lineId }];
    });
    setIsDrawerOpen(true);
  }, []);

  const addManyItems = useCallback((incomingList: Omit<CartItemData, "id">[]) => {
    if (incomingList.length === 0) return;
    setItems((prev) => {
      const next = [...prev];
      for (const incoming of incomingList) {
        const lineId = `${incoming.productId}:${incoming.variantId ?? "default"}`;
        const idx = next.findIndex((item) => item.id === lineId);
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            quantity: Math.min(
              next[idx].maxStock || 99,
              next[idx].quantity + incoming.quantity
            ),
          };
        } else {
          next.push({ ...incoming, id: lineId });
        }
      }
      return next;
    });
    setIsDrawerOpen(true);
  }, []);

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
          ? { ...item, quantity: Math.min(item.maxStock || 99, quantity) }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode("");
    setPromoMessage("");
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const trackViewedProduct = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 6);
    });
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const promoResult = useMemo(
    () =>
      promoCode
        ? evaluatePromoCode(promoCode, subtotal)
        : { valid: false, code: "", discountAmount: 0, message: "" },
    [promoCode, subtotal]
  );

  const promoDiscount = promoResult.valid ? promoResult.discountAmount : 0;

  const applyPromoCode = useCallback(
    (rawCode: string) => {
      const result = evaluatePromoCode(rawCode, subtotal);
      if (result.valid) {
        setPromoCode(result.code);
      }
      setPromoMessage(result.message);
      return { valid: result.valid, message: result.message };
    },
    [subtotal]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode("");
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
    }),
    [
      items,
      wishlistIds,
      recentlyViewedIds,
      currency,
      setCurrency,
      promoCode,
      promoResult.valid,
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
    ]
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
