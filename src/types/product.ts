/**
 * Definisi tipe data produk, keranjang, pengiriman, dan pembayaran.
 * Digunakan oleh: src/data/products.ts, src/lib/cart.ts, src/hooks/useCart.ts,
 * src/components/products/*, src/app/[locale]/shop/*
 */
export type ProductCategory = "coffee-menu" | "coffee-beans" | "pastry" | "merch";

export type PurchaseType = "ecommerce" | "whatsapp" | "in-store";

export type ProductIconType = "cup" | "pastry" | "tool" | "bag";

export interface LocalizedText {
  id: string;
  en: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: LocalizedText;
  unit: LocalizedText;
  price: number;
  /** Sisa stok; 0 = habis (tombol beli dinonaktifkan). */
  stock: number;
  stamp: LocalizedText;
  icon: ProductIconType;
  /** URL foto (Supabase Storage) atau null = tampilkan ikon kategori. */
  image: string | null;
  purchaseType: PurchaseType;
  availableBranches: string[];
  isActive: boolean;
  isBestSeller?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface ShippingOption {
  id: string;
  label: {
    id: string;
    en: string;
  };
  cost: number;
}

export interface PaymentOption {
  id: string;
  name: {
    id: string;
    en: string;
  };
  desc: string;
  type: "percent" | "flat";
  rate?: number;
  flat: number;
}