import { paymentOptions, shippingOptions } from "@/data/products";
import { CartItem, Product } from "@/types/product";

/**
 * Menghitung total kuantitas seluruh item di keranjang belanja.
 * Digunakan oleh: src/hooks/useCart.ts, src/components/layout/Header.tsx
 */
export function getCartTotalQuantity(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Menghitung subtotal harga seluruh item aktif di keranjang belanja.
 * Digunakan oleh: src/hooks/useCart.ts, src/app/[locale]/shop/cart/page.tsx, checkout/page.tsx
 */
export function getCartSubtotal(items: CartItem[], products: Product[]): number {
  return items.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

/**
 * Menghitung biaya layanan (surcharge) berdasarkan metode pembayaran terpilih.
 * Diekstrak dari fungsi `surchargeFor()` di bestbatch.html.
 * Digunakan oleh: src/app/[locale]/shop/checkout/page.tsx
 */
export function calculateSurcharge(methodId: string, baseAmount: number): number {
  const method = paymentOptions.find((p) => p.id === methodId);
  if (!method) return 0;
  return method.type === "percent" && method.rate
    ? Math.round(baseAmount * method.rate) + method.flat
    : method.flat;
}

/**
 * Menghitung rincian total checkout (subtotal, ongkos kirim, biaya layanan, grand total).
 * Digunakan oleh: src/app/[locale]/shop/checkout/page.tsx
 */
export function calculateCheckoutTotals(
  items: CartItem[],
  products: Product[],
  shippingId: string,
  paymentId: string
) {
  const subtotal = getCartSubtotal(items, products);
  const shipping = shippingOptions.find((s) => s.id === shippingId)?.cost ?? 0;
  const surcharge = calculateSurcharge(paymentId, subtotal + shipping);
  const total = subtotal + shipping + surcharge;

  return { subtotal, shipping, surcharge, total };
}