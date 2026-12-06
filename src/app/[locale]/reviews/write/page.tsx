"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getDictionary, cn } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { branches } from "@/data/branches";
import { Button } from "@/components/ui/Button";
import { BranchSelector } from "@/components/branches/BranchSelector";
import { Notice, SettingsNotice, SettingsShell, settingsInputClass } from "@/components/layout/SettingsShell";

/**
 * Tulis Ulasan (`/reviews/write`), wajib login.
 * `?branch=<id>` (URL QR code di tiap cabang) mengunci cabang; tanpa param, pengguna memilih lewat BranchSelector.
 * Ulasan langsung tampil di /reviews; admin bisa menghapus dari /admin/reviews.
 */
export default function WriteReviewPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale);
  const t = dict.reviewWrite;

  // undefined = URL belum dibaca; "" = tanpa QR (pilih sendiri)
  const [lockedBranch, setLockedBranch] = useState<string | undefined>(undefined);
  const [branchId, setBranchId] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const fromQr = new URLSearchParams(window.location.search).get("branch") ?? "";
    const valid = branches.some((b) => b.id === fromQr) ? fromQr : "";
    setLockedBranch(valid);
    setBranchId(valid);
  }, []);

  const submit = async (e: React.FormEvent, name: string) => {
    e.preventDefault();
    if (!branchId) return setNotice({ type: "error", msg: t.branchRequired });
    if (rating < 1) return setNotice({ type: "error", msg: t.ratingRequired });
    setBusy(true);
    setNotice(null);
    const { error } = await getSupabase()
      .from("reviews")
      .insert({ branch_id: branchId, rating, comment: comment.trim(), customer_name: name });
    if (error) {
      setBusy(false);
      setNotice({ type: "error", msg: t.error });
      return;
    }
    router.push(`/${locale}/reviews`);
    router.refresh(); // ulasan baru dibaca ulang dari server
  };

  const lockedName = branches.find((b) => b.id === lockedBranch)?.name;

  return (
    <SettingsShell locale={locale} title={t.title} backHref="/reviews" backLabel={dict.settings.back} loadingLabel={dict.settings.loading}>
      {(user) => {
        const name = ((user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "BB").slice(0, 120);
        return (
          <form onSubmit={(e) => submit(e, name)} className="space-y-6">
            <p className="text-sm text-[#3a3a38]">{t.subtitle}</p>

            {lockedName ? (
              <div className="p-4 border border-[#232322]/15 bg-[#f6f5f2]">
                <span className="block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#8b8c8e]">{t.forBranch}</span>
                <span className="block mt-1 font-bold text-[#232322]">{lockedName}</span>
              </div>
            ) : lockedBranch === "" ? (
              <BranchSelector selectedBranchId={branchId} onSelectBranch={setBranchId} label={t.branchLabel} />
            ) : null}

            <fieldset>
              <legend className="block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#8b8c8e] mb-2">{t.rating}</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n} className="cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2">
                    <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
                    <span className="sr-only">{t.stars.replace("{n}", String(n))}</span>
                    <span aria-hidden="true" className={cn("text-3xl leading-none", n <= rating ? "text-[#232322]" : "text-[#d8d6d0]")}>
                      ★
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block">
              <span className="sr-only">{t.comment}</span>
              <textarea
                required
                minLength={10}
                maxLength={1000}
                rows={5}
                placeholder={t.comment}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className={settingsInputClass}
              />
            </label>

            <SettingsNotice notice={notice} />
            <Button type="submit" disabled={busy}>{busy ? t.sending : t.submit}</Button>
          </form>
        );
      }}
    </SettingsShell>
  );
}
