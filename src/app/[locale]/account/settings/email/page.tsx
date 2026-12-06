"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { Notice, SettingsNotice, SettingsShell, settingsInputClass } from "@/components/layout/SettingsShell";

/**
 * Email (`/account/settings/email`): ganti email lewat Supabase Auth; perubahan baru berlaku
 * setelah dikonfirmasi dari tautan yang dikirim ke email (sesuai setelan "Secure email change").
 */
export default function EmailPage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const t = getDictionary(locale).settings;

  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    const { error } = await getSupabase().auth.updateUser(
      { email: email.trim() },
      { emailRedirectTo: `${window.location.origin}/${locale}/account/settings/account` }
    );
    setBusy(false);
    setNotice(error ? { type: "error", msg: error.message } : { type: "info", msg: t.emailChangeSent });
    if (!error) setEmail("");
  };

  const labelCls = "block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#8b8c8e] mb-2";

  return (
    <SettingsShell locale={locale} title={t.email} backHref="/account/settings/account" backLabel={t.back} loadingLabel={t.loading}>
      {(user) => (
        <form onSubmit={save} className="space-y-4">
          <label className="block">
            <span className={labelCls}>{t.currentEmail}</span>
            <input type="email" disabled value={user.email ?? ""} className={settingsInputClass} />
          </label>
          <label className="block">
            <span className={labelCls}>{t.newEmail}</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={settingsInputClass}
            />
          </label>
          <SettingsNotice notice={notice} />
          <Button type="submit" disabled={busy || email.trim() === user.email}>{t.sendEmailChange}</Button>
        </form>
      )}
    </SettingsShell>
  );
}
