import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { products as staticProducts } from "@/data/products";
import { Product } from "@/types/product";

/**
 * Baris tabel `products` di Supabase (snake_case).
 * Digunakan oleh: rowToProduct (file ini), src/app/[locale]/admin/products/page.tsx
 */
export interface ProductRow {
  id: string;
  name: string;
  category: Product["category"];
  description: Product["description"];
  unit: Product["unit"];
  price: number;
  stock: number;
  stamp: Product["stamp"];
  icon: Product["icon"];
  image: string | null;
  purchase_type: Product["purchaseType"];
  available_branches: string[];
  is_active: boolean;
  is_best_seller: boolean;
  sort_order: number;
}

/**
 * Konversi baris database → tipe `Product` yang dipakai komponen.
 * Digunakan oleh: getProducts (file ini)
 */
export function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    unit: row.unit,
    price: row.price,
    stock: row.stock,
    stamp: row.stamp,
    icon: row.icon,
    image: row.image,
    purchaseType: row.purchase_type,
    availableBranches: row.available_branches,
    isActive: row.is_active,
    isBestSeller: row.is_best_seller,
  };
}

/**
 * Mengambil katalog produk aktif dari Supabase (sisi server, di-cache per request).
 * Bila env Supabase belum diisi, memakai data statis `src/data/products.ts` agar situs & build tetap jalan.
 * Digunakan oleh: src/app/[locale]/layout.tsx, src/components/home/Reviews.tsx,
 * src/app/[locale]/space/page.tsx
 */
export const getProducts = cache(async (): Promise<Product[]> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return staticProducts.filter((p) => p.isActive);

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("created_at");

  if (error) {
    console.error("Gagal memuat produk dari Supabase:", error.message);
    return staticProducts.filter((p) => p.isActive);
  }
  return (data as ProductRow[]).map(rowToProduct);
});
