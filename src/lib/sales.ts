/** Pesanan seperti dibaca dashboard admin dari tabel `orders`. */
export interface SalesOrder {
  id: string;
  order_number: string;
  total: number;
  created_at: string;
  items: { productId: string; name?: string; price?: number; quantity: number }[];
  shipping_address: { full_name?: string; city?: string } | null;
}

export interface SalesSummary {
  revenue: number;
  orderCount: number;
  itemsSold: number;
  averageOrder: number;
  /** Satu entri per hari (zona waktu lokal browser), termasuk hari tanpa penjualan. */
  daily: { date: string; revenue: number; orders: number }[];
  /** Produk terlaris berdasarkan jumlah terjual, lalu pendapatan. */
  topProducts: { productId: string; name: string; quantity: number; revenue: number }[];
}

const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * Merangkum penjualan `days` hari terakhir (termasuk hari ini) untuk dashboard admin.
 * Pendapatan produk memakai snapshot harga di pesanan (`items[].price`), bukan harga katalog saat ini.
 * Digunakan oleh: src/app/[locale]/admin/page.tsx
 */
export function summarizeSales(orders: SalesOrder[], days: number, now = new Date()): SalesSummary {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const inRange = orders.filter((o) => new Date(o.created_at) >= start);

  const daily = new Map<string, { revenue: number; orders: number }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    daily.set(dayKey(d), { revenue: 0, orders: 0 });
  }

  const products = new Map<string, { name: string; quantity: number; revenue: number }>();
  let revenue = 0;
  let itemsSold = 0;

  for (const order of inRange) {
    revenue += order.total;
    const bucket = daily.get(dayKey(new Date(order.created_at)));
    if (bucket) {
      bucket.revenue += order.total;
      bucket.orders += 1;
    }
    for (const item of order.items) {
      itemsSold += item.quantity;
      const entry = products.get(item.productId) ?? { name: item.name ?? item.productId, quantity: 0, revenue: 0 };
      entry.quantity += item.quantity;
      entry.revenue += (item.price ?? 0) * item.quantity;
      products.set(item.productId, entry);
    }
  }

  return {
    revenue,
    orderCount: inRange.length,
    itemsSold,
    averageOrder: inRange.length ? Math.round(revenue / inRange.length) : 0,
    daily: [...daily].map(([date, v]) => ({ date, ...v })),
    topProducts: [...products]
      .map(([productId, v]) => ({ productId, ...v }))
      .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue),
  };
}
