"use client";

import { useParams, useRouter } from "next/navigation";
import { getDictionary } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Button } from "@/components/ui/Button";
import { CS_EMAIL, SettingsGroup, SettingsRow, SettingsShell } from "@/components/layout/SettingsShell";

/**
 * Menu Pengaturan Akun (`/account/settings`): Akun Saya, Pengaturan, Bantuan, Keluar.
 * Setiap fitur punya halaman sendiri; fitur yang belum tersedia tampil "Segera Hadir".
 */
export default function AccountSettingsPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale);
  const t = dict.settings;
  const base = `/${locale}/account/settings`;

  const logout = async () => {
    await getSupabase().auth.signOut();
    router.push(`/${locale}/login`);
  };

  return (
    <SettingsShell locale={locale} title={t.title} backHref="/account" backLabel={dict.settings.back} loadingLabel={t.loading}>
      {(user) => (
        <>
          <p className="-mt-4 mb-8 text-sm text-[#3a3a38]">{user.email}</p>

          <SettingsGroup title={t.myAccount}>
            <SettingsRow label={t.securityAccount} href={`${base}/account`} />
            <SettingsRow label={t.addressesMenu} href={`${base}/addresses`} />
            <SettingsRow label={t.payments} comingSoon={t.comingSoon} />
          </SettingsGroup>

          <SettingsGroup title={t.preferences}>
            <SettingsRow label={t.chat} comingSoon={t.comingSoon} />
            <SettingsRow label={t.orderSettings} comingSoon={t.comingSoon} />
            <SettingsRow label={t.notifications} comingSoon={t.comingSoon} />
            <SettingsRow label={t.privacy} comingSoon={t.comingSoon} />
            <li className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <span className="text-sm font-semibold text-[#232322]">{t.language}</span>
              <LanguageSwitcher currentLocale={locale} />
            </li>
          </SettingsGroup>

          <SettingsGroup title={t.help}>
            <SettingsRow label={t.contactCs} hint={`${t.contactCsHint} · ${CS_EMAIL}`} href={`mailto:${CS_EMAIL}`} />
            <SettingsRow label={t.rateUs} href={`/${locale}/reviews/write`} />
            <SettingsRow label={t.info} href={`/${locale}/about`} />
            <SettingsRow label={t.deleteAccount} href={`${base}/delete`} />
          </SettingsGroup>

          <Button type="button" variant="ghost" fullWidth onClick={logout}>
            {t.logout}
          </Button>
        </>
      )}
    </SettingsShell>
  );
}
