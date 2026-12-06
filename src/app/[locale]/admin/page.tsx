"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { formatCurrency } from "@/lib/currency";
import { summarizeSales, SalesOrder } from "@/lib/sales";
import { getSupabase } from "@/lib/supabase";
import { cn, getDictionary } from "@/lib/utils";

const PERIODS = [7, 30, 90] as const;
const LOW_STOCK = 5;

/**
 * Dashboard Admin — Tracking Penjualan (`/admin`):
 * ringkasan pendapatan, grafik pendapatan harian, produk terlaris, stok menipis, dan pesanan terbaru.
 * Akses: hanya akun di tabel `admins` (RLS `orders` mengizinkan admin membaca semua pesanan).
 */
export default function AdminSalesPage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  return (
    <AdminShell locale={locale} active="sales">
      <SalesDashboard locale={locale} />
    </AdminShell>
  );
}

function SalesDashboard({ locale }: { locale: "id" | "en" }) {
  const dict = getDictionary(locale).admin;
  const [days, setDays] = useState<(typeof PERIODS)[number]>(30);
  const [orders, setOrders] = useState<SalesOrder[] | null>(null);
  const [lowStock, setLowStock] = useState<{ id: string; name: string; stock: number }[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    const since = new Date();
    since.setDate(since.getDate() - PERIODS[PERIODS.length - 1]);
    const supabase = getSupabase();
    Promise.all([
      supabase
        .from("orders")
        .select("id, order_number, total, created_at, items, shipping_address")
        .gte("created_at", since.toISOString())
        .order("created_at", { ascending: false }),
      supabase
        .from("products")
        .select("id, name, stock")
        .eq("purchase_type", "ecommerce")
        .lte("stock", LOW_STOCK)
        .order("stock"),
    ]).then(([ordersRes, stockRes]) => {
      if (ordersRes.error || stockRes.error) setError(true);
      setOrders((ordersRes.data as SalesOrder[]) ?? []);
      setLowStock(stockRes.data ?? []);
    });
  }, []);

  const summary = useMemo(() => summarizeSales(orders ?? [], days), [orders, days]);
  const dateFmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
    new Date(iso).toLocaleString(locale === "id" ? "id-ID" : "en-GB", opts);

  if (orders === null) return <p className="text-sm text-[#8b8c8e]">{dict.loading}</p>;
  if (error) return <p role="alert" className="text-sm text-[#232322]">{dict.loadFailed}</p>;

  const maxDaily = Math.max(...summary.daily.map((d) => d.revenue), 1);
  const recent = orders.slice(0, 8);
  const kpis = [
    { label: dict.kpiRevenue, value: formatCurrency(summary.revenue) },
    { label: dict.kpiOrders, value: String(summary.orderCount) },
    { label: dict.kpiItems, value: String(summary.itemsSold) },
    { label: dict.kpiAverage, value: formatCurrency(summary.averageOrder) },
  ];

  return (
    <div className="space-y-10">
      {/* Filter periode */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={dict.period}>
        <span className="font-mono-code text-[11px] uppercase tracking-[0.1em] text-[#8b8c8e] mr-2">
          {dict.period}
        </span>
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={days === p}
            onClick={() => setDays(p)}
            className={cn(
              "font-mono-code text-xs px-4 py-2 border rounded-[3px] transition-colors",
              days === p ? "bg-[#232322] text-white border-[#232322]" : "border-[#d8d6d0] hover:border-[#232322]"
            )}
          >
            {dict.lastDays.replace("{n}", String(p))}
          </button>
        ))}
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="p-5 border border-[#232322]/15 bg-white">
            <div className="font-mono-code text-[11px] uppercase tracking-[0.1em] text-[#8b8c8e]">{kpi.label}</div>
            <div className="mt-2 font-mono-code text-xl md:text-2xl font-bold text-[#232322]">{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Grafik pendapatan harian (satu seri, tanpa legenda; tooltip per batang) */}
      <div className="p-5 md:p-6 border border-[#232322]/15 bg-white">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-bold">{dict.dailyRevenue}</h2>
          <span className="font-mono-code text-[11px] text-[#8b8c8e]">
            {dict.max}: {formatCurrency(maxDaily === 1 ? 0 : maxDaily)}
          </span>
        </div>
        <div className="mt-6 h-48 flex items-end gap-[2px] border-b border-[#d8d6d0]">
          {summary.daily.map((d) => {
            const label = `${dateFmt(d.date + "T00:00:00", { day: "numeric", month: "short" })} · ${formatCurrency(d.revenue)} · ${d.orders} ${dict.ordersUnit}`;
            return (
              <div
                key={d.date}
                tabIndex={0}
                aria-label={label}
                className="group relative flex-1 h-full flex items-end focus:outline-none"
              >
                <div
                  className="w-full rounded-t-[4px] bg-[#232322] group-hover:bg-[#3a3a38] group-focus:bg-[#3a3a38]"
                  style={{ height: d.revenue ? `${Math.max((d.revenue / maxDaily) * 100, 2)}%` : 0 }}
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 whitespace-nowrap bg-[#232322] text-white font-mono-code text-[10px] px-2 py-1 opacity-0 group-hover:opacity-100 group-focus:opacity-100 z-10">
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between font-mono-code text-[10px] text-[#8b8c8e]">
          <span>{dateFmt(summary.daily[0].date + "T00:00:00", { day: "numeric", month: "short" })}</span>
          <span>{dateFmt(summary.daily[summary.daily.length - 1].date + "T00:00:00", { day: "numeric", month: "short" })}</span>
        </div>
        <details className="mt-4">
          <summary className="font-mono-code text-[11px] uppercase tracking-[0.1em] text-[#8b8c8e] cursor-pointer">
            {dict.showTable}
          </summary>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {summary.daily.filter((d) => d.orders > 0).map((d) => (
                <tr key={d.date} className="border-t border-[#232322]/10">
                  <td className="py-1.5">{dateFmt(d.date + "T00:00:00", { dateStyle: "medium" })}</td>
                  <td className="py-1.5 text-right font-mono-code">{d.orders}</td>
                  <td className="py-1.5 text-right font-mono-code">{formatCurrency(d.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Produk terlaris */}
        <div className="p-5 md:p-6 border border-[#232322]/15 bg-white">
          <h2 className="text-lg font-bold mb-4">{dict.topProducts}</h2>
          {summary.topProducts.length === 0 ? (
            <p className="text-sm text-[#8b8c8e]">{dict.noSales}</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="font-mono-code text-[10px] uppercase tracking-wider text-[#8b8c8e] text-left">
                  <th className="pb-2 font-normal">{dict.product}</th>
                  <th className="pb-2 font-normal text-right">{dict.sold}</th>
                  <th className="pb-2 font-normal text-right">{dict.revenue}</th>
                </tr>
              </thead>
              <tbody>
                {summary.topProducts.slice(0, 8).map((p) => (
                  <tr key={p.productId} className="border-t border-[#232322]/10">
                    <td className="py-2">{p.name}</td>
                    <td className="py-2 text-right font-mono-code">{p.quantity}</td>
                    <td className="py-2 text-right font-mono-code">{formatCurrency(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Stok menipis */}
        <div className="p-5 md:p-6 border border-[#232322]/15 bg-white">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-lg font-bold">{dict.lowStock}</h2>
            <Link href={`/${locale}/admin/products`} className="font-mono-code text-[11px] uppercase border-b border-[#232322]">
              {dict.manageStock} →
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-[#8b8c8e]">{dict.stockOk}</p>
          ) : (
            <ul className="divide-y divide-[#232322]/10 text-sm">
              {lowStock.map((p) => (
                <li key={p.id} className="py-2 flex justify-between">
                  <span>{p.name}</span>
                  <span className="font-mono-code font-bold">
                    {p.stock === 0 ? dict.soldOut : dict.stockLeft.replace("{n}", String(p.stock))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Pesanan terbaru */}
      <div className="p-5 md:p-6 border border-[#232322]/15 bg-white overflow-x-auto">
        <h2 className="text-lg font-bold mb-4">{dict.recentOrders}</h2>
        {recent.length === 0 ? (
          <p className="text-sm text-[#8b8c8e]">{dict.noSales}</p>
        ) : (
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="font-mono-code text-[10px] uppercase tracking-wider text-[#8b8c8e] text-left">
                <th className="pb-2 font-normal">{dict.order}</th>
                <th className="pb-2 font-normal">{dict.date}</th>
                <th className="pb-2 font-normal">{dict.customer}</th>
                <th className="pb-2 font-normal text-right">{dict.total}</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id} className="border-t border-[#232322]/10">
                  <td className="py-2 font-mono-code">{o.order_number}</td>
                  <td className="py-2">{dateFmt(o.created_at, { dateStyle: "medium", timeStyle: "short" })}</td>
                  <td className="py-2">
                    {o.shipping_address?.full_name ?? "—"}
                    {o.shipping_address?.city ? ` · ${o.shipping_address.city}` : ""}
                  </td>
                  <td className="py-2 text-right font-mono-code">{formatCurrency(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
