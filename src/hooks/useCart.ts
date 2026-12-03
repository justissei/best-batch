"use client";

import { useCallback, useEffect, useState } from "react";
import { getCartSubtotal, getCartTotalQuantity } from "@/lib/cart";
import { CartItem } from "@/types/product";

const CART_STORAGE_KEY = "bestbatch_cart_items";
const CART_EVENT_NAME = "bestbatch:cart-updated";

/**
 * Hook pengelolaan keranjang belanja E-Commerce (Coffee Beans & Merchandise).
 * Sinkron otomatis antar komponen (Header badge, ProductCard, Cart page, Checkout page)
 * melalui localStorage dan custom window event.
 *
 * Digunakan oleh: Header, ProductCard, CartPage, CheckoutPage.
 */
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  const readCart = useCallback(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        setItems(JSON.parse(raw));
      }
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    readCart();
    window.addEventListener(CART_EVENT_NAME, readCart);
    return () => window.removeEventListener(CART_EVENT_NAME, readCart);
  }, [readCart]);

  const persist = (nextItems: CartItem[]) => {
    setItems(nextItems);
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
      window.dispatchEvent(new Event(CART_EVENT_NAME));
    } catch {
      // Abaikan error storage
    }
  };

  const addItem = (productId: string, qty = 1) => {
    const existing = items.find((i) => i.productId === productId);
    const next = existing
      ? items.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + qty } : i
        )
      : [...items, { productId, quantity: qty }];
    persist(next);
  };

  const updateQuantity = (productId: string, delta: number) => {
    const next = items
      .map((i) =>
        i.productId === productId ? { ...i, quantity: i.quantity + delta } : i
      )
      .filter((i) => i.quantity > 0);
    persist(next);
  };

  const removeItem = (productId: string) => {
    persist(items.filter((i) => i.productId !== productId));
  };

  const clearCart = () => {
    persist([]);
  };

  return {
    items,
    totalQuantity: getCartTotalQuantity(items),
    subtotal: getCartSubtotal(items),
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}