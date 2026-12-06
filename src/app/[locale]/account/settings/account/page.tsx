"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { Modal } from "@/components/ui/Modal";
import { CS_EMAIL, SettingsGroup, SettingsRow, SettingsShell } from "@/components/layout/SettingsShell";

/**
 * Keamanan & Akun (`/account/settings/account`): daftar menu Akun (profil, username, no. HP, email, password)
 * dan Keamanan. No. HP tidak bisa diubah sendiri → modal berisi arahan email ke CS.
 */
export default function SecurityAccountPage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const t = getDictionary(locale).settings;
  const base = `/${locale}/account/settings`;

  const [profile, setProfile] = useState<{ username: string | null; phone: string | null } | null>(null);
  const [phoneModal, setPhoneModal] = useState(false);

  const userId = useAuth().user?.id;
  useEffect(() => {
    if (!userId) return;
    getSupabase()
      .from("profiles")
      .select("username, phone")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => setProfile(data ?? { username: null, phone: null }));
  }, [userId]);

  const mailto = `mailto:${CS_EMAIL}?subject=${encodeURIComponent(t.phoneMailSubject)}`;

  return (
    <SettingsShell locale={locale} title={t.securityAccount} backHref="/account/settings" backLabel={t.back} loadingLabel={t.loading}>
      {(user) => (
        <>
          <SettingsGroup title={t.accountGroup}>
            <SettingsRow label={t.profile} href={`${base}/profile`} />
            <SettingsRow label={t.username} value={profile?.username || t.notSet} href={`${base}/username`} />
            {/* Belum ada nomor → isi di Profil; sudah ada → hanya bisa diubah lewat CS */}
            {profile?.phone ? (
              <SettingsRow label={t.phone} value={profile.phone} onClick={() => setPhoneModal(true)} />
            ) : (
              <SettingsRow label={t.phone} value={t.notSet} href={`${base}/profile`} />
            )}
            <SettingsRow label={t.email} value={user.email} href={`${base}/email`} />
            <SettingsRow label={t.social} comingSoon={t.comingSoon} />
            <SettingsRow label={t.password} href={`${base}/password`} />
            <SettingsRow label={t.passkey} comingSoon={t.comingSoon} />
            <SettingsRow label={t.quickLogin} comingSoon={t.comingSoon} />
          </SettingsGroup>

          <SettingsGroup title={t.securityGroup}>
            <SettingsRow label={t.verification} hint={t.verificationHint} comingSoon={t.comingSoon} />
            <SettingsRow label={t.activity} hint={t.activityHint} comingSoon={t.comingSoon} />
            <SettingsRow label={t.loginHistory} hint={t.loginHistoryHint} comingSoon={t.comingSoon} />
          </SettingsGroup>

          <Modal isOpen={phoneModal} onClose={() => setPhoneModal(false)} title={t.phone} closeLabel={t.close}>
            <p className="text-sm text-[#3a3a38] leading-relaxed">{t.phoneNote}</p>
            <a
              href={mailto}
              className="mt-6 inline-flex w-full items-center justify-center font-mono-code text-xs tracking-[0.1em] uppercase px-7 py-3.5 border border-[#232322] bg-[#232322] text-white rounded-[3px] hover:bg-white hover:text-[#232322] transition-colors"
            >
              {t.emailCs}
            </a>
          </Modal>
        </>
      )}
    </SettingsShell>
  );
}
