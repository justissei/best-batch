"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { branches } from "@/data/branches";
import { AdminShell } from "@/components/layout/AdminShell";

interface ReviewRow {
  id: string;
  branch_id: string;
  rating: number;
  comment: string;
  customer_name: string;
  created_at: string;
}

/**
 * Admin → Ulasan (`/admin/reviews`): 100 ulasan pelanggan terbaru + hapus (RLS: hanya admin yang boleh delete).
 */
export default function AdminReviewsPage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale).admin;

  const [reviews, setReviews] = useState<ReviewRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await getSupabase()
      .from("reviews")
      .select("id, branch_id, rating, comment, customer_name, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    setFailed(Boolean(error));
    setReviews((data as ReviewRow[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string) => {
    if (!window.confirm(dict.confirmDeleteReview)) return;
    const { error } = await getSupabase().from("reviews").delete().eq("id", id);
    if (error) setFailed(true);
    await load();
  };

  return (
    <AdminShell locale={locale} active="reviews">
      <h2 className="text-lg font-bold mb-4">{dict.reviewsTitle}</h2>
      {failed && <p role="alert" className="mb-4 text-sm text-[#232322]">{dict.reviewsFailed}</p>}
      {reviews === null ? (
        <p className="text-sm text-[#8b8c8e]">{dict.checking}</p>
      ) : reviews.length === 0 ? (
        <div className="p-10 border border-[#232322]/15 text-center text-sm text-[#3a3a38]">{dict.noReviews}</div>
      ) : (
        <ul className="divide-y divide-[#232322]/15 border border-[#232322]/15">
          {reviews.map((r) => (
            <li key={r.id} className="p-5 flex flex-wrap justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-3 font-mono-code text-xs">
                  <span aria-label={`${r.rating}/5`}>{"★".repeat(r.rating)}</span>
                  <span className="stamp stamp--ghost text-[10px]">
                    {branches.find((b) => b.id === r.branch_id)?.name ?? r.branch_id}
                  </span>
                  <span className="text-[#8b8c8e]">
                    {new Date(r.created_at).toLocaleString(locale === "id" ? "id-ID" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                </div>
                <p className="mt-2 text-sm text-[#3a3a38]">“{r.comment}”</p>
                <p className="mt-1 text-xs font-semibold">{r.customer_name}</p>
              </div>
              <button
                type="button"
                onClick={() => remove(r.id)}
                className="self-start font-mono-code text-[11px] tracking-[0.08em] uppercase underline underline-offset-4 hover:text-[#8b8c8e]"
              >
                {dict.deleteReview}
              </button>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
