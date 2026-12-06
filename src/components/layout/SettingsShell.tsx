"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User } from "@supabase/supabase-js";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface SettingsShellProps {
  locale: "id" | "en";
  title: string;
  /** Tujuan tautan kembali, tanpa prefix locale (mis. "/account/settings"). */
  backHref: string;
  backLabel: string;
  loadingLabel: string;
  /** Konten baru di-mount setelah sesi terbaca & pengguna login. */
  children: (user: User) => React.ReactNode;
}

/**
 * Kerangka halaman Pengaturan Akun: wajib login (tamu → `/login?next=<halaman ini>`), judul + tautan kembali.
 * Menunggu `loading` agar sesi pemulihan dari tautan email (lupa kata sandi) sempat terbaca.
 *
 * Digunakan oleh: semua halaman di src/app/[locale]/account/settings/, src/app/[locale]/reviews/write/page.tsx
 */
export function SettingsShell({ locale, title, backHref, backLabel, loadingLabel, children }: SettingsShellProps) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading || user) return;
    const here = window.location.pathname + window.location.search;
    router.replace(`/${locale}/login?next=${encodeURIComponent(here)}`);
  }, [user, loading, locale, router]);

  return (
    <div className="pt-[76px]">
      <header className="py-12 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[820px] mx-auto px-5 md:px-12">
          <Link
            href={`/${locale}${backHref}`}
            className="font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#3a3a38] hover:text-[#232322] underline underline-offset-4"
          >
            {backLabel}
          </Link>
          <h1 className="mt-5 text-3xl md:text-5xl font-bold text-[#232322]">{title}</h1>
        </div>
      </header>
      <div className="max-w-[820px] mx-auto px-5 md:px-12 py-12">
        {user ? children(user) : <p className="text-sm text-[#8b8c8e]">{loadingLabel}</p>}
      </div>
    </div>
  );
}

interface SettingsRowProps {
  label: string;
  hint?: string;
  value?: string;
  /** Tautan internal lengkap (dengan locale) atau `mailto:`. */
  href?: string;
  onClick?: () => void;
  /** Fitur belum tersedia: tampil abu-abu + badge, tidak bisa diklik. */
  comingSoon?: string;
}

/**
 * Satu baris menu pengaturan (tautan, tombol, atau "Segera Hadir").
 * Digunakan oleh: src/app/[locale]/account/settings/page.tsx, src/app/[locale]/account/settings/account/page.tsx
 */
export function SettingsRow({ label, hint, value, href, onClick, comingSoon }: SettingsRowProps) {
  const body = (
    <>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#232322]">{label}</span>
        {hint && <span className="block mt-0.5 text-xs text-[#8b8c8e]">{hint}</span>}
      </span>
      <span className="flex items-center gap-3 shrink-0 text-xs text-[#8b8c8e]">
        {comingSoon ? <span className="stamp stamp--ghost text-[10px]">{comingSoon}</span> : value}
        {!comingSoon && <span aria-hidden="true">›</span>}
      </span>
    </>
  );
  const cls = "w-full flex items-center justify-between gap-4 px-5 py-4 text-left";

  if (comingSoon) {
    return (
      <li aria-disabled="true" className={cn(cls, "opacity-55 cursor-not-allowed")}>
        {body}
      </li>
    );
  }
  return (
    <li>
      {href?.startsWith("/") ? (
        <Link href={href} className={cn(cls, "hover:bg-[#f6f5f2] transition-colors")}>
          {body}
        </Link>
      ) : href ? (
        <a href={href} className={cn(cls, "hover:bg-[#f6f5f2] transition-colors")}>
          {body}
        </a>
      ) : (
        <button type="button" onClick={onClick} className={cn(cls, "hover:bg-[#f6f5f2] transition-colors")}>
          {body}
        </button>
      )}
    </li>
  );
}

/** Kelompok baris dengan judul. Digunakan oleh: halaman menu pengaturan (lihat SettingsRow). */
export function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e] mb-3">{title}</h2>
      <ul className="divide-y divide-[#232322]/15 border border-[#232322]/15 bg-white">{children}</ul>
    </section>
  );
}

export type Notice = { type: "error" | "info"; msg: string } | null;

/** Pesan sukses/galat di form pengaturan. Digunakan oleh: halaman form di src/app/[locale]/account/settings/ dan reviews/write. */
export function SettingsNotice({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <p
      role={notice.type === "error" ? "alert" : "status"}
      className={cn(
        "text-sm p-3 border",
        notice.type === "error" ? "border-[#232322] text-[#232322]" : "border-[#d8d6d0] bg-[#f6f5f2] text-[#3a3a38]"
      )}
    >
      {notice.msg}
    </p>
  );
}

export const settingsInputClass =
  "w-full px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm bg-white focus:outline-none focus:border-[#232322] disabled:bg-[#f6f5f2] disabled:text-[#8b8c8e]";

/** Email CS (sama dengan Footer). Digunakan oleh: halaman pengaturan (hub, Keamanan & Akun, Profil). */
export const CS_EMAIL = "hello@bestbatch.co.id";
