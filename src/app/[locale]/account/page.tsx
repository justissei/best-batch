"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/currency";
import { getDictionary } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { CartItem } from "@/types/product";
import { useProducts } from "@/components/products/ProductsProvider";

interface OrderRow {
  id: string;
  order_number: string;
  items: (CartItem & { name?: string })[];
  total: number;
  created_at: string;
}

/**
 * Halaman Akun (`/account`): info akun, riwayat pesanan dari tabel `orders`, tautan Pengaturan Akun, tombol keluar,
 * dan tautan Dashboard Admin bila akun terdaftar di tabel `admins`.
 * Tamu dialihkan ke `/login?next=/<locale>/account`.
 */
export default function AccountPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale).account;
  const { user, loading } = useAuth();
  const products = useProducts();

  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/${locale}/login?next=/${locale}/account`);
      return;
    }
    getSupabase()
      .rpc("is_admin")
      .then(({ data }) => setIsAdmin(data === true));
    getSupabase()
      .from("orders")
      .select("id, order_number, items, total, created_at")
      .eq("user_id", user.id) // admin bisa membaca semua pesanan lewat RLS; riwayat ini hanya milik sendiri
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setLoadFailed(true);
        setOrders((data as OrderRow[]) ?? []);
      });
  }, [user, loading, locale, router]);

  const handleLogout = async () => {
    await getSupabase().auth.signOut();
    router.push(`/${locale}`);
  };

  return (
    <div className="pt-[76px]">
      <header className="py-14 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
              {dict.eyebrow}
            </span>
            <h1 className="mt-3 text-3xl md:text-5xl font-bold text-[#232322]">{dict.title}</h1>
            {user && (
              <p className="mt-3 text-sm text-[#3a3a38]">
                {dict.signedInAs}{" "}
                <span className="font-semibold">
                  {(user.user_metadata?.full_name as string) || user.email}
                </span>
                {user.user_metadata?.full_name ? ` · ${user.email}` : ""}
              </p>
            )}
          </div>
          {user && (
            <div className="flex flex-wrap gap-3">
              {isAdmin && (
                <Link
                  href={`/${locale}/admin`}
                  className="inline-flex items-center justify-center font-mono-code text-xs tracking-[0.1em] uppercase px-7 py-3.5 border border-[#232322] bg-[#232322] text-white rounded-[3px] hover:bg-white hover:text-[#232322] transition-colors"
                >
                  {dict.adminDashboard} →
                </Link>
              )}
              <Link
                href={`/${locale}/account/settings`}
                className="inline-flex items-center justify-center font-mono-code text-xs tracking-[0.1em] uppercase px-7 py-3.5 border border-[#232322] text-[#232322] rounded-[3px] hover:bg-[#232322] hover:text-white transition-colors"
              >
                {dict.settings}
              </Link>
              <Button type="button" variant="ghost" onClick={handleLogout}>
                {dict.logout}
              </Button>
            </div>
          )}
        </div>
      </header>

      <section className="py-14 max-w-[1220px] mx-auto px-5 md:px-12">
        <h2 className="text-lg font-bold mb-4">{dict.orders}</h2>
        {orders === null ? (
          <p className="text-sm text-[#8b8c8e]">{dict.loading}</p>
        ) : loadFailed ? (
          <p role="alert" className="text-sm text-[#232322]">{dict.loadFailed}</p>
        ) : orders.length === 0 ? (
          <div className="p-12 border border-[#232322]/15 text-center text-sm text-[#3a3a38]">
            {dict.noOrders}
          </div>
        ) : (
          <ul className="divide-y divide-[#232322]/15 border border-[#232322]/15">
            {orders.map((order) => (
              <li key={order.id} className="p-5 flex flex-wrap justify-between gap-4">
                <div>
                  <div className="font-mono-code text-sm font-bold">{order.order_number}</div>
                  <div className="font-mono-code text-xs text-[#8b8c8e] mt-1">
                    {new Date(order.created_at).toLocaleString(locale === "id" ? "id-ID" : "en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </div>
                  <div className="text-sm text-[#3a3a38] mt-2">
                    {order.items
                      .map((i) => `${i.name ?? products.find((p) => p.id === i.productId)?.name ?? i.productId} ×${i.quantity}`)
                      .join(", ")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono-code text-xs text-[#8b8c8e]">{dict.total}</div>
                  <div className="font-mono-code font-bold">{formatCurrency(order.total)}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
