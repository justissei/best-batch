"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/currency";
import { getDictionary } from "@/lib/utils";
import { useProducts } from "@/components/products/ProductsProvider";

/**
 * Halaman Keranjang Belanja (`/shop/cart`) untuk mengatur kuantitas item
 * (dibatasi sisa stok) sebelum melanjutkan ke halaman Checkout.
 */
export default function CartPage() {
  const params = useParams<{ locale: string }>();
  const locale = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale).cart;
  const products = useProducts();
  const { items, subtotal, updateQuantity, removeItem } = useCart();

  return (
    <div className="pt-[76px]">
      <header className="py-14 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12">
          <span className="stamp">{dict.stamp}</span>
          <h1 className="mt-4 text-3xl md:text-5xl font-bold text-[#232322]">{dict.title}</h1>
        </div>
      </header>

      <section className="py-14 max-w-[900px] mx-auto px-5 md:px-12">
        {items.length === 0 ? (
          <div className="p-12 border border-[#232322]/15 text-center space-y-5">
            <span className="stamp stamp--ghost">{dict.emptyStamp}</span>
            <p className="text-sm text-[#3a3a38]">{dict.empty}</p>
            <Link
              href={`/${locale}/shop`}
              className="inline-block font-mono-code text-xs uppercase tracking-widest px-6 py-3.5 bg-[#232322] text-white rounded-[3px]"
            >
              {dict.browse}
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="divide-y divide-[#232322]/15 border-y border-[#232322]/15">
              {items.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                if (!product) return null;
                const overStock = item.quantity > product.stock;

                return (
                  <div
                    key={item.productId}
                    className="py-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-bold text-base text-[#232322]">{product.name}</h3>
                      <p className="font-mono-code text-xs text-[#8b8c8e]">
                        {product.unit[locale]} · {formatCurrency(product.price)}
                      </p>
                      {overStock && (
                        <p role="alert" className="mt-1 font-mono-code text-xs text-[#232322]">
                          {dict.maxStock.replace("{n}", String(product.stock))}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="inline-flex items-center border border-[#d8d6d0] rounded-full">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, -1)}
                          className="w-8 h-8 font-mono-code"
                          aria-label={dict.decrease}
                        >
                          –
                        </button>
                        <span className="px-3 font-mono-code text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, 1)}
                          disabled={item.quantity >= product.stock}
                          className="w-8 h-8 font-mono-code disabled:opacity-30"
                          aria-label={dict.increase}
                        >
                          +
                        </button>
                      </div>

                      <span className="font-mono-code font-bold text-sm min-w-[100px] text-right">
                        {formatCurrency(product.price * item.quantity)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="font-mono-code text-[11px] uppercase text-[#8b8c8e] hover:text-[#232322]"
                      >
                        {dict.remove}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#f6f5f2] p-6 border border-[#232322]/15">
              <div>
                <span className="font-mono-code text-xs uppercase text-[#8b8c8e]">
                  {dict.subtotal}
                </span>
                <div className="font-mono-code text-2xl font-bold text-[#232322]">
                  {formatCurrency(subtotal)}
                </div>
              </div>

              <Link
                href={`/${locale}/shop/checkout`}
                className="inline-flex items-center justify-center font-mono-code text-xs tracking-[0.1em] uppercase px-7 py-3.5 border border-[#232322] bg-[#232322] text-white rounded-[3px] hover:bg-white hover:text-[#232322] transition-colors"
              >
                {dict.checkout}
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
