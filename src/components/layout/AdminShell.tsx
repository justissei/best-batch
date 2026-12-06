"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { getSupabase } from "@/lib/supabase";
import { cn, getDictionary } from "@/lib/utils";

interface AdminShellProps {
  locale: "id" | "en";
  active: "sales" | "products" | "reviews";
  children: React.ReactNode;
}

/**
 * Kerangka halaman admin: memastikan pengguna login DAN terdaftar di tabel `admins`
 * (cek lewat RPC `is_admin`), lalu menampilkan judul + tab navigasi admin.
 * Konten (children) baru di-mount setelah lolos cek, sehingga query data admin tidak berjalan untuk tamu.
 * Keamanan sebenarnya tetap di RLS database; cek ini hanya untuk tampilan.
 *
 * Digunakan oleh: src/app/[locale]/admin/page.tsx, src/app/[locale]/admin/products/page.tsx,
 * src/app/[locale]/admin/reviews/page.tsx
 */
export function AdminShell({ locale, active, children }: AdminShellProps) {
  const dict = getDictionary(locale).admin;
  const router = useRouter();
  const { user, loading } = useAuth();
  const [status, setStatus] = useState<"checking" | "denied" | "ok">("checking");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const here = active === "sales" ? "admin" : `admin/${active}`;
      router.replace(`/${locale}/login?next=/${locale}/${here}`);
      return;
    }
    getSupabase()
      .rpc("is_admin")
      .then(({ data, error }) => setStatus(!error && data === true ? "ok" : "denied"));
  }, [user, loading, locale, active, router]);

  const tabs = [
    { key: "sales", href: `/${locale}/admin`, label: dict.tabSales },
    { key: "products", href: `/${locale}/admin/products`, label: dict.tabProducts },
    { key: "reviews", href: `/${locale}/admin/reviews`, label: dict.tabReviews },
  ] as const;

  return (
    <div className="pt-[76px]">
      <header className="pt-14 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12">
          <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.eyebrow}
          </span>
          <h1 className="mt-3 text-3xl md:text-5xl font-bold text-[#232322]">{dict.title}</h1>
          <nav aria-label={dict.title} className="mt-8 flex gap-1">
            {tabs.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                aria-current={active === tab.key ? "page" : undefined}
                className={cn(
                  "font-mono-code text-xs tracking-[0.1em] uppercase px-5 py-3 border border-b-0 border-[#232322]/15 transition-colors",
                  active === tab.key ? "bg-white text-[#232322] font-semibold" : "text-[#8b8c8e] hover:text-[#232322]"
                )}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <section className="py-10 max-w-[1220px] mx-auto px-5 md:px-12">
        {status === "ok" ? (
          children
        ) : status === "denied" ? (
          <div role="alert" className="p-10 border border-[#232322]/15 text-center space-y-4">
            <span className="stamp">{dict.deniedStamp}</span>
            <p className="text-sm text-[#3a3a38]">{dict.denied}</p>
          </div>
        ) : (
          <p className="text-sm text-[#8b8c8e]">{dict.checking}</p>
        )}
      </section>
    </div>
  );
}
