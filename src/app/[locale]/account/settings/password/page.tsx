"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { Button } from "@/components/ui/Button";
import { Notice, SettingsNotice, SettingsShell, settingsInputClass } from "@/components/layout/SettingsShell";

/**
 * Ganti Password (`/account/settings/password`).
 * `?recovery=1` = dibuka dari tautan email "lupa kata sandi" (sesi pemulihan Supabase; lihat login/page.tsx).
 */
export default function PasswordPage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const t = getDictionary(locale).settings;

  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setRecovery(new URLSearchParams(window.location.search).get("recovery") === "1");
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setNotice({ type: "error", msg: t.passwordMismatch });
      return;
    }
    setBusy(true);
    setNotice(null);
    const { error } = await getSupabase().auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setNotice({ type: "error", msg: error.message });
      return;
    }
    setPassword("");
    setConfirm("");
    setRecovery(false);
    setNotice({ type: "info", msg: t.passwordSaved });
  };

  return (
    <SettingsShell locale={locale} title={t.passwordTitle} backHref="/account/settings/account" backLabel={t.back} loadingLabel={t.loading}>
      {(user) => (
        <form onSubmit={save} className="space-y-4">
          {recovery && <SettingsNotice notice={{ type: "info", msg: t.recoveryNotice }} />}
          <input type="email" hidden readOnly autoComplete="username" value={user.email ?? ""} />
          <label className="block">
            <span className="sr-only">{t.newPassword}</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder={t.newPassword}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={settingsInputClass}
            />
          </label>
          <label className="block">
            <span className="sr-only">{t.confirmPassword}</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder={t.confirmPassword}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={settingsInputClass}
            />
          </label>
          <SettingsNotice notice={notice} />
          <Button type="submit" disabled={busy}>{t.savePassword}</Button>
        </form>
      )}
    </SettingsShell>
  );
}
