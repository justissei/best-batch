"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Notice, SettingsNotice, SettingsShell, settingsInputClass } from "@/components/layout/SettingsShell";

/**
 * Ajukan Penghapusan Akun (`/account/settings/delete`): mencatat permintaan di `account_deletion_requests`;
 * admin memprosesnya manual (lihat komentar di supabase-schema.sql). Satu permintaan pending per akun.
 */
export default function DeleteAccountPage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const t = getDictionary(locale).settings;
  const userId = useAuth().user?.id;

  const [pendingSince, setPendingSince] = useState<string | null | undefined>(undefined);
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!userId) return;
    getSupabase()
      .from("account_deletion_requests")
      .select("created_at")
      .eq("user_id", userId) // admin bisa membaca semua permintaan lewat RLS
      .eq("status", "pending")
      .maybeSingle()
      .then(({ data }) => setPendingSince(data?.created_at ?? null));
  }, [userId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    const { error } = await getSupabase()
      .from("account_deletion_requests")
      .insert({ reason: reason.trim() || null });
    setBusy(false);
    if (error && error.code !== "23505") {
      setNotice({ type: "error", msg: error.message });
      return;
    }
    setPendingSince(new Date().toISOString());
  };

  return (
    <SettingsShell locale={locale} title={t.deleteAccount} backHref="/account/settings" backLabel={t.back} loadingLabel={t.loading}>
      {() =>
        pendingSince === undefined ? (
          <p className="text-sm text-[#8b8c8e]">{t.loading}</p>
        ) : pendingSince ? (
          <SettingsNotice
            notice={{
              type: "info",
              msg: t.deletePending.replace(
                "{date}",
                new Date(pendingSince).toLocaleDateString(locale === "id" ? "id-ID" : "en-GB", { dateStyle: "long" })
              ),
            }}
          />
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <p className="text-sm text-[#3a3a38] leading-relaxed">{t.deleteIntro}</p>
            <label className="block">
              <span className="block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#8b8c8e] mb-2">
                {t.deleteReason}
              </span>
              <textarea maxLength={500} rows={4} value={reason} onChange={(e) => setReason(e.target.value)} className={settingsInputClass} />
            </label>
            <label className="flex items-start gap-3 text-sm text-[#3a3a38]">
              <input
                type="checkbox"
                required
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-1 accent-[#232322]"
              />
              {t.deleteConfirm}
            </label>
            <SettingsNotice notice={notice} />
            <Button type="submit" disabled={busy || !confirmed}>{t.deleteSubmit}</Button>
          </form>
        )
      }
    </SettingsShell>
  );
}
