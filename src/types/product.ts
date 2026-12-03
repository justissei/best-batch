/**
 * Definisi tipe data produk, keranjang, pengiriman, dan pembayaran.
 * Digunakan oleh: src/data/products.ts, src/lib/cart.ts, src/hooks/useCart.ts,
 * src/components/products/*, src/app/[locale]/shop/*
 */
export type ProductCategory = "coffee-menu" | "coffee-beans" | "pastry" | "merch";

export type PurchaseType = "ecommerce" | "whatsapp" | "in-store";

export type ProductIconType = "cup" | "pastry" | "tool" | "bag";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: {
    id: string;
    en: string;
  };
  unit: string;
  price: number;
  stamp: string;
  icon: ProductIconType;
  image: string;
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