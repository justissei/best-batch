"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  findProductById,
  paymentOptions,
  shippingOptions,
} from "@/data/products";
import { useCart } from "@/hooks/useCart";
import { calculateCheckoutTotals, calculateSurcharge } from "@/lib/cart";
import { formatCurrency } from "@/lib/currency";
import { getDictionary } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

/**
 * Halaman Checkout (`/shop/checkout`):
 * Mempertahankan logika kalkulasi pengiriman + surcharge pembayaran + modal konfirmasi demo
 * dari file `bestbatch.html` dengan tipe data TypeScript.
 */
export default function CheckoutPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale);

  const { items, clearCart } = useCart();
  const [shippingId, setShippingId] = useState(shippingOptions[0].id);
  const [paymentId, setPaymentId] = useState(paymentOptions[0].id);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const totals = calculateCheckoutTotals(items, shippingId, paymentId);

  const handleConfirmPay = (e: React.FormEvent) => {
    e.preventDefault();
    const generated = "BATCH #" + Math.floor(100000 + Math.random() * 899999);
    setOrderNumber(generated);
  };

  const handleFinishOrder = () => {
    clearCart();
    setOrderNumber(null);
    router.push(`/${locale}/shop`);
  };

  return (
    <div className="pt-[76px]">
      <header className="py-14 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12">
          <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.checkout.eyebrow}
          </span>
          <h1 className="mt-3 text-3xl md:text-5xl font-bold text-[#232322]">
            {dict.checkout.title}
          </h1>
          <p className="mt-3 text-sm text-[#3a3a38] max-w-xl">
            {dict.checkout.subtitle}
          </p>
        </div>
      </header>

      <section className="py-14 max-w-[1220px] mx-auto px-5 md:px-12">
        {items.length === 0 ? (
          <div className="p-12 border border-[#232322]/15 text-center">
            <p className="text-sm text-[#3a3a38]">{dict.checkout.emptyCart}</p>
          </div>
        ) : (
          <form
            onSubmit={handleConfirmPay}
            className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
          >
            {/* Kolom Kiri: Alamat, Kurir, Pembayaran */}
            <div className="lg:col-span-7 space-y-10">
              <div>
                <h2 className="text-lg font-bold mb-4">
                  {dict.checkout.shippingInfo}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Nama Lengkap"
                    className="px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Nomor Telepon (+62)"
                    className="px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Alamat Lengkap"
                    className="sm:col-span-2 px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Kota"
                    className="px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Kode Pos"
                    className="px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm"
                  />
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold mb-4">
                  {dict.checkout.shippingMethod}
                </h2>
                <div className="divide-y divide-[#232322]/15 border border-[#232322]/15">
                  {shippingOptions.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between p-4 cursor-pointer ${
                        shippingId === opt.id ? "bg-[#f6f5f2]" : "bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shipping"
                          checked={shippingId === opt.id}
                          onChange={() => setShippingId(opt.id)}
                          className="accent-[#232322]"
                        />
                        <span className="font-display text-sm font-semibold">
                          {opt.label[locale]}
                        </span>
                      </div>
                      <span className="font-mono-code text-xs">
                        {formatCurrency(opt.cost)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-lg font-bold mb-4">
                  {dict.checkout.paymentMethod}
                </h2>
                <div className="divide-y divide-[#232322]/15 border border-[#232322]/15">
                  {paymentOptions.map((pay) => {
                    const fee = calculateSurcharge(
                      pay.id,
                      totals.subtotal + totals.shipping
                    );
                    return (
                      <label
                        key={pay.id}
                        className={`flex items-center justify-between p-4 cursor-pointer ${
                          paymentId === pay.id ? "bg-[#f6f5f2]" : "bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentId === pay.id}
                            onChange={() => setPaymentId(pay.id)}
                            className="accent-[#232322]"
                          />
                          <div>
                            <div className="font-display text-sm font-semibold">
                              {pay.name[locale]}
                            </div>
                            <div className="text-xs text-[#8b8c8e]">{pay.desc}</div>
                          </div>
                        </div>
                        <span className="font-mono-code text-xs text-[#8b8c8e]">
                          +{formatCurrency(fee)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Order Summary */}
            <aside className="lg:col-span-5 border border-[#232322]/15 p-7 bg-white sticky top-24">
              <h2 className="text-lg font-bold mb-4">
                {dict.checkout.orderSummary}
              </h2>
              <div className="divide-y divide-[#232322]/10 border-b border-[#232322]/15 pb-3 mb-4">
                {items.map((item) => {
                  const p = findProductById(item.productId);
                  if (!p) return null;
                  return (
                    <div
                      key={item.productId}
                      className="py-2 flex justify-between text-sm text-[#3a3a38]"
                    >
                      <span>
                        {p.name} ×{item.quantity}
                      </span>
                      <span>{formatCurrency(p.price * item.quantity)}</span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 text-sm text-[#3a3a38]">
                <div className="flex justify-between">
                  <span>{dict.checkout.subtotal}</span>
                  <span className="font-mono-code">
                    {formatCurrency(totals.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{dict.checkout.shipping}</span>
                  <span className="font-mono-code">
                    {formatCurrency(totals.shipping)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{dict.checkout.surcharge}</span>
                  <span className="font-mono-code">
                    {formatCurrency(totals.surcharge)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#232322]/15 font-bold text-base text-[#232322]">
                  <span>{dict.checkout.total}</span>
                  <span className="font-mono-code">
                    {formatCurrency(totals.total)}
                  </span>
                </div>
              </div>

              <Button type="submit" fullWidth className="mt-6">
                {dict.checkout.confirmPay}
              </Button>
            </aside>
          </form>
        )}
      </section>

      <Modal
        isOpen={Boolean(orderNumber)}
        onClose={handleFinishOrder}
        title="Payment Successful"
      >
        <div className="text-center space-y-4">
          <h3 className="text-xl font-bold">
            {locale === "id"
              ? "Terima kasih — pesanan Anda dikonfirmasi."
              : "Thanks — your batch is confirmed."}
          </h3>
          <div className="font-mono-code text-lg font-bold border border-dashed border-[#8b8c8e] py-3 px-5 inline-block">
            {orderNumber}
          </div>
          <p className="font-mono-code text-xs text-[#8b8c8e]">
            Total: {formatCurrency(totals.total)}
          </p>
          <Button type="button" fullWidth onClick={handleFinishOrder}>
            Continue Shopping
          </Button>
        </div>
      </Modal>
    </div>
  );
}