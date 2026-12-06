"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Notice, SettingsNotice, SettingsShell, settingsInputClass } from "@/components/layout/SettingsShell";

/**
 * Username (`/account/settings/username`): unik, 3–30 karakter `[a-z0-9_.]` (dijaga juga oleh constraint database).
 */
export default function UsernamePage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const t = getDictionary(locale).settings;
  const userId = useAuth().user?.id;

  const [username, setUsername] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!userId) return;
    getSupabase()
      .from("profiles")
      .select("username")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => setUsername(data?.username ?? ""));
  }, [userId]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setBusy(true);
    setNotice(null);
    const { error } = await getSupabase()
      .from("profiles")
      .upsert({ id: userId, username, updated_at: new Date().toISOString() });
    setBusy(false);
    setNotice(
      !error
        ? { type: "info", msg: t.usernameSaved }
        : { type: "error", msg: error.code === "23505" ? t.usernameTaken : error.message }
    );
  };

  return (
    <SettingsShell locale={locale} title={t.username} backHref="/account/settings/account" backLabel={t.back} loadingLabel={t.loading}>
      {() => (
        <form onSubmit={save} className="space-y-4">
          <label className="block">
            <span className="sr-only">{t.username}</span>
            <input
              required
              pattern="[a-z0-9_.]{3,30}"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              aria-describedby="username-hint"
              className={settingsInputClass}
            />
          </label>
          <p id="username-hint" className="text-xs text-[#8b8c8e]">{t.usernameHint}</p>
          <SettingsNotice notice={notice} />
          <Button type="submit" disabled={busy}>{t.save}</Button>
        </form>
      )}
    </SettingsShell>
  );
}
