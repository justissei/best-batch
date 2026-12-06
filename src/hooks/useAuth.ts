"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

/**
 * Hook status login Supabase Auth: `user` (null = tamu) dan `loading` (sesi belum terbaca).
 * Aksi masuk/daftar/keluar dipanggil langsung lewat `getSupabase().auth` di halaman terkait.
 * Digunakan oleh: src/hooks/useCart.ts, src/components/layout/Header.tsx, src/components/layout/Navigation.tsx,
 * src/app/[locale]/login/page.tsx, src/app/[locale]/account/page.tsx, src/app/[locale]/account/settings/page.tsx,
 * src/app/[locale]/shop/checkout/page.tsx, src/components/layout/AdminShell.tsx,
 * src/components/layout/SettingsShell.tsx, halaman settings account/profile/username/addresses/delete
 */
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let supabase;
    try {
      supabase = getSupabase();
    } catch {
      // Env Supabase belum diisi: perlakukan sebagai tamu agar situs tetap berjalan.
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
}
