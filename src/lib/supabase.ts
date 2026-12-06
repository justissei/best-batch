import { createClient, SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/**
 * Klien Supabase sisi browser (sesi auth disimpan di localStorage oleh supabase-js).
 * Dibuat lazy agar `next build` tetap lolos tanpa env; keamanan data dijaga RLS (lihat supabase-schema.sql).
 * Digunakan oleh: src/hooks/useAuth.ts, src/hooks/useCart.ts,
 * src/app/[locale]/account/page.tsx, src/app/[locale]/account/settings/page.tsx, src/app/[locale]/shop/checkout/page.tsx,
 * src/components/layout/AdminShell.tsx, src/components/layout/Navigation.tsx, src/app/[locale]/admin/page.tsx,
 * src/app/[locale]/admin/products/page.tsx, src/app/[locale]/admin/reviews/page.tsx,
 * semua halaman src/app/[locale]/account/settings/**, src/app/[locale]/reviews/write/page.tsx
 */
export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi di .env.local"
    );
  }
  client = createClient(url, key);
  return client;
}
