"use client";

import { useEffect, useState } from "react";
import { getCartSubtotal, getCartTotalQuantity } from "@/lib/cart";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { useProducts } from "@/components/products/ProductsProvider";
import { CartItem } from "@/types/product";

const CART_STORAGE_KEY = "bestbatch_cart_items";
const CART_EVENT_NAME = "bestbatch:cart-updated";

// Tamu memakai key lama; tiap akun punya cache lokal sendiri agar keranjang tidak bocor antar akun.
const storageKeyFor = (userId: string | null) =>
  userId ? `${CART_STORAGE_KEY}:${userId}` : CART_STORAGE_KEY;

// Dibagi oleh semua instance useCart: sinkronisasi ke database cukup sekali per login per page load.
let syncedUserId: string | null = null;

function readLocal(key: string): CartItem[] {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocal(key: string, items: CartItem[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new Event(CART_EVENT_NAME));
  } catch {
    // Abaikan error storage
  }
}

function saveRemote(userId: string, items: CartItem[]) {
  return getSupabase()
    .from("carts")
    .upsert({ user_id: userId, items, updated_at: new Date().toISOString() })
    .then(({ error }) => {
      if (error) console.error("Gagal menyimpan keranjang akun:", error.message);
    });
}

/** Menggabungkan dua keranjang; kuantitas produk yang sama dijumlahkan. */
export function mergeCartItems(base: CartItem[], extra: CartItem[]): CartItem[] {
  const merged = base.map((i) => ({ ...i }));
  for (const item of extra) {
    const found = merged.find((m) => m.productId === item.productId);
    if (found) found.quantity += item.quantity;
    else merged.push({ ...item });
  }
  return merged;
}

// Saat login: keranjang akun di database + keranjang tamu digabung, lalu keranjang tamu dikosongkan.
async function syncAccountCart(userId: string) {
  const { data, error } = await getSupabase()
    .from("carts")
    .select("items")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.error("Gagal memuat keranjang akun:", error.message);
    syncedUserId = null; // coba lagi saat komponen berikutnya mount
    return;
  }
  const guestItems = readLocal(CART_STORAGE_KEY);
  const merged = mergeCartItems((data?.items as CartItem[]) ?? [], guestItems);
  writeLocal(storageKeyFor(userId), merged);
  if (guestItems.length > 0) {
    window.localStorage.removeItem(CART_STORAGE_KEY);
    await saveRemote(userId, merged);
  }
}

/**
 * Hook pengelolaan keranjang belanja E-Commerce (Coffee Beans & Merchandise).
 * Tamu: localStorage. Login: localStorage per akun + tabel `carts` Supabase (ikut akun lintas perangkat).
 * Sinkron otomatis antar komponen melalui custom window event; semua penulisan lewat `persist()`.
 *
 * Digunakan oleh: Header, ProductCard, CartPage, CheckoutPage.
 */
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const { user, loading } = useAuth();
  const products = useProducts();
  const userId = user?.id ?? null;

  useEffect(() => {
    if (loading) return;
    const key = storageKeyFor(userId);
    const readCart = () => setItems(readLocal(key));
    readCart();
    window.addEventListener(CART_EVENT_NAME, readCart);

    if (userId && syncedUserId !== userId) {
      syncedUserId = userId;
      syncAccountCart(userId);
    } else if (!userId) {
      syncedUserId = null;
    }

    return () => window.removeEventListener(CART_EVENT_NAME, readCart);
  }, [userId, loading]);

  const persist = (nextItems: CartItem[]) => {
    setItems(nextItems);
    writeLocal(storageKeyFor(userId), nextItems);
    if (userId) saveRemote(userId, nextItems);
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
    subtotal: getCartSubtotal(items, products),
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}
