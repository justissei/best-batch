"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { paymentOptions, shippingOptions } from "@/data/products";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { getSupabase } from "@/lib/supabase";
import { calculateCheckoutTotals, calculateSurcharge } from "@/lib/cart";
import { formatCurrency } from "@/lib/currency";
import { getDictionary } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useProducts } from "@/components/products/ProductsProvider";

/**
 * Halaman Checkout (`/shop/checkout`):
 * Mempertahankan logika kalkulasi pengiriman + surcharge pembayaran + modal konfirmasi demo
 * dari file `bestbatch.html` dengan tipe data TypeScript.
 * Wajib login (tamu dialihkan ke `/login?next=...`); alamat diisi otomatis dari alamat utama (tabel `addresses`,
 * dikelola di /account/settings); alamat pertama yang dipakai checkout disimpan sebagai alamat utama.
 * pesanan dibuat lewat RPC `place_order` (cek & kurangi stok, harga dari database). Pembayaran tetap demo.
 */

const SHIPPING_FIELDS = [
  { name: "full_name", type: "text", autoComplete: "name", wide: false },
  { name: "phone", type: "tel", autoComplete: "tel", wide: false },
  { name: "address", type: "text", autoComplete: "street-address", wide: true },
  { name: "city", type: "text", autoComplete: "address-level2", wide: false },
  { name: "postal_code", type: "text", autoComplete: "postal-code", wide: false },
] as const;

type ShippingForm = Record<(typeof SHIPPING_FIELDS)[number]["name"], string>;
const EMPTY_SHIPPING: ShippingForm = { full_name: "", phone: "", address: "", city: "", postal_code: "" };
type SavedAddress = ShippingForm & { id: string; label: "home" | "office" | "other"; is_primary: boolean };
const toShipping = ({ full_name, phone, address, city, postal_code }: ShippingForm): ShippingForm =>
  ({ full_name, phone, address, city, postal_code });
export default function CheckoutPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale);

  const { items, clearCart } = useCart();
  const products = useProducts();
  const [shippingId, setShippingId] = useState(shippingOptions[0].id);
  const [paymentId, setPaymentId] = useState(paymentOptions[0].id);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const { user, loading } = useAuth();
  const [shippingForm, setShippingForm] = useState<ShippingForm>(EMPTY_SHIPPING);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);

  const totals = calculateCheckoutTotals(items, products, shippingId, paymentId);
  const placeholders: ShippingForm = {
    full_name: dict.checkout.fullName,
    phone: dict.checkout.phone,
    address: dict.checkout.address,
    city: dict.checkout.city,
    postal_code: dict.checkout.postalCode,
  };

  // Tamu wajib login dulu; setelah login, isi otomatis dari alamat utama.
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/${locale}/login?next=/${locale}/shop/checkout`);
      return;
    }
    getSupabase()
      .from("addresses")
      .select("id, label, full_name, phone, address, city, postal_code, is_primary")
      .order("is_primary", { ascending: false })
      .order("created_at")
      .then(({ data }) => {
        const list = (data as SavedAddress[]) ?? [];
        setSavedAddresses(list);
        setShippingForm(
          list[0]
            ? toShipping(list[0])
            : { ...EMPTY_SHIPPING, full_name: (user.user_metadata?.full_name as string) || "" }
        );
      });
  }, [user, loading, locale, router]);

  const handleConfirmPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setOrderError(null);
    const generated = "BATCH #" + Math.floor(100000 + Math.random() * 899999);
    const supabase = getSupabase();
    const { error } = await supabase.rpc("place_order", {
      p_order_number: generated,
      p_items: items,
      p_shipping_id: shippingId,
      p_payment_id: paymentId,
      p_shipping: totals.shipping,
      p_surcharge: totals.surcharge,
      p_shipping_address: shippingForm,
    });
    if (error) {
      const outOfStockId = error.message.match(/OUT_OF_STOCK:(\S+)/)?.[1];
      const name = products.find((p) => p.id === outOfStockId)?.name;
      setOrderError(
        outOfStockId ? dict.checkout.outOfStock.replace("{name}", name ?? outOfStockId) : dict.checkout.orderFailed
      );
      setSubmitting(false);
      return;
    }
    // Belum punya alamat tersimpan → simpan alamat ini (otomatis jadi alamat utama). Gagal simpan tidak membatalkan pesanan.
    if (savedAddresses.length === 0) await supabase.from("addresses").insert(shippingForm);
    setSubmitting(false);
    setOrderNumber(generated);
  };

  const handleFinishOrder = () => {
    clearCart();
    setOrderNumber(null);
    router.push(`/${locale}/shop`);
    router.refresh(); // muat ulang katalog dari server agar sisa stok terbaru tampil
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
        {loading || !user ? (
          <p className="text-sm text-[#8b8c8e]">{dict.checkout.loading}</p>
        ) : items.length === 0 ? (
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
                {savedAddresses.length > 1 && (
                  <label className="block mb-4">
                    <span className="block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#8b8c8e] mb-2">
                      {dict.checkout.savedAddress}
                    </span>
                    <select
                      defaultValue={savedAddresses[0].id}
                      onChange={(e) => {
                        const picked = savedAddresses.find((a) => a.id === e.target.value);
                        if (picked) setShippingForm(toShipping(picked));
                      }}
                      className="w-full px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm bg-white"
                    >
                      {savedAddresses.map((a) => (
                        <option key={a.id} value={a.id}>
                          {(a.is_primary ? dict.settings.primary : dict.settings.labels[a.label]) + " · " + a.full_name + ", " + a.city}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SHIPPING_FIELDS.map((field) => (
                    <input
                      key={field.name}
                      type={field.type}
                      required
                      autoComplete={field.autoComplete}
                      aria-label={placeholders[field.name]}
                      placeholder={placeholders[field.name]}
                      value={shippingForm[field.name]}
                      onChange={(e) =>
                        setShippingForm((prev) => ({ ...prev, [field.name]: e.target.value }))
                      }
                      className={`${field.wide ? "sm:col-span-2 " : ""}px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm`}
                    />
                  ))}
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
                  const p = products.find((x) => x.id === item.productId);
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

              {orderError && (
                <p role="alert" className="mt-4 text-sm text-[#232322] border border-[#232322] p-3">
                  {orderError}
                </p>
              )}
              <Button type="submit" fullWidth className="mt-6" disabled={submitting}>
                {submitting ? dict.checkout.processing : dict.checkout.confirmPay}
              </Button>
            </aside>
          </form>
        )}
      </section>

      <Modal
        isOpen={Boolean(orderNumber)}
        onClose={handleFinishOrder}
        title={dict.checkout.successTitle}
        closeLabel={dict.checkout.close}
      >
        <div className="text-center space-y-4">
          <h3 className="text-xl font-bold">
            {dict.checkout.thanks}
          </h3>
          <div className="font-mono-code text-lg font-bold border border-dashed border-[#8b8c8e] py-3 px-5 inline-block">
            {orderNumber}
          </div>
          <p className="font-mono-code text-xs text-[#8b8c8e]">
            Total: {formatCurrency(totals.total)}
          </p>
          <Button type="button" fullWidth onClick={handleFinishOrder}>
            {dict.checkout.continueShopping}
          </Button>
        </div>
      </Modal>
    </div>
  );
}