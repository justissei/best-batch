"use client";

import { createContext, useContext } from "react";
import { Product } from "@/types/product";

const ProductsContext = createContext<Product[]>([]);

/**
 * Menyediakan katalog produk (diambil di server oleh layout) ke seluruh komponen klien.
 * Digunakan oleh: src/app/[locale]/layout.tsx
 */
export function ProductsProvider({
  products,
  children,
}: {
  products: Product[];
  children: React.ReactNode;
}) {
  return <ProductsContext.Provider value={products}>{children}</ProductsContext.Provider>;
}

/**
 * Katalog produk aktif untuk komponen klien.
 * Digunakan oleh: src/hooks/useCart.ts, ProductGrid, CartPage, CheckoutPage, AccountPage
 */
export function useProducts(): Product[] {
  return useContext(ProductsContext);
}
