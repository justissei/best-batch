import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { initialReviews } from "@/data/branches";
import { ReviewItem } from "@/types/branch";

/**
 * Ulasan pelanggan: ulasan dari tabel `reviews` (terbaru dulu) lalu ulasan awal statis.
 * Komentar pengguna hanya satu bahasa, jadi diisi sama untuk `id` & `en`.
 * Bila env Supabase kosong / query gagal, hanya ulasan statis yang tampil.
 * Digunakan oleh: src/app/[locale]/reviews/page.tsx, src/components/home/Reviews.tsx
 */
export const getReviews = cache(async (): Promise<ReviewItem[]> => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return initialReviews;

  const { data, error } = await createClient(url, key, { auth: { persistSession: false } })
    .from("reviews")
    .select("id, branch_id, rating, comment, customer_name, created_at")
    .order("created_at", { ascending: false })
    .limit(60);
  if (error) {
    console.error("Gagal memuat ulasan dari Supabase:", error.message);
    return initialReviews;
  }
  return [
    ...data.map((r) => ({
      id: r.id,
      customerName: r.customer_name,
      branchId: r.branch_id,
      rating: r.rating,
      comment: { id: r.comment, en: r.comment },
      date: r.created_at,
    })),
    ...initialReviews,
  ];
});
