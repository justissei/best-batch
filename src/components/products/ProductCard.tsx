"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { branches } from "@/data/branches";
import { useBranch } from "@/hooks/useBranch";
import { useCart } from "@/hooks/useCart";
import { formatCurrency } from "@/lib/currency";
import { buildProductWhatsAppUrl } from "@/lib/whatsapp";
import { Product, ProductIconType } from "@/types/product";
import { BranchSelector } from "@/components/branches/BranchSelector";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { dictionaries } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  locale: "id" | "en";
  dict: (typeof dictionaries)["id"]["products"];
}

/**
 * Merender ikon SVG kategori produk (dipertahankan dari bestbatch.html).
 * Digunakan oleh: ProductCard
 */
function ProductIcon({ type }: { type: ProductIconType }) {
  switch (type) {
    case "pastry":
      return (
        <svg viewBox="0 0 64 64" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 39c1-15 13-27 27-27 8 0 15 4 17 11-7-2-13 0-17 4-6 6-6 15-1 21-11 4-24 1-26-9Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 33c3-1.5 6-1.5 9 .5M23 24c3-1.5 6-1.5 9 .5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "tool":
      return (
        <svg viewBox="0 0 64 64" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="19" y="20" width="17" height="29" rx="2" strokeLinejoin="round" />
          <path d="M27.5 20v-6M22 14h11" strokeLinecap="round" />
          <path d="M36 28h8l4-5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="48" cy="23" r="3.4" />
          <circle cx="27.5" cy="41" r="4" />
        </svg>
      );
    case "bag":
      return (
        <svg viewBox="0 0 64 64" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 23h34l-3 32H18l-3-32Z" strokeLinejoin="round" />
          <path d="M22 23v-4a10 10 0 0 1 20 0v4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 24h30v16a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12V24Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 28h4a6 6 0 0 1 0 12h-4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 52h30" strokeLinecap="round" />
        </svg>
      );
  }
}

/**
 * Kartu Produk BEST BATCH (Section 04):
 * - Menampilkan ikon/foto produk, batch stamp, nama, deskripsi, ketersediaan per cabang,
 *   dan 3 jenis aksi sesuai `purchaseType`:
 *   1. `in-store` (Coffee Menu) -> View Details / Visit Store (`/space`)
 *   2. `whatsapp` (Pastries) -> Membuka modal pemilihan cabang wajib sebelum WhatsApp
 *   3. `ecommerce` (Coffee Beans & Merch) -> Add to Cart langsung (dibatasi sisa stok)
 * - Stok 0 → label "Stok Habis" dan tombol aksi dinonaktifkan.
 *
 * Digunakan oleh: ProductGrid, ProductPreview
 */
export function ProductCard({ product, locale, dict }: ProductCardProps) {
  const { addItem, items } = useCart();
  const { selectedBranchId, selectedBranch, selectBranch } = useBranch();
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const availableBranchNames = branches
    .filter((b) => product.availableBranches.includes(b.id))
    .map((b) => b.name);

  const soldOut = product.stock <= 0;
  const inCart = items.find((i) => i.productId === product.id)?.quantity ?? 0;
  const reachedStock = inCart >= product.stock;

  const handleAddToCart = () => {
    if (reachedStock) return;
    addItem(product.id, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  const handleConfirmWhatsAppOrder = () => {
    if (!selectedBranch) return;
    const url = buildProductWhatsAppUrl(selectedBranch, product);
    window.open(url, "_blank", "noopener,noreferrer");
    setWaModalOpen(false);
  };

  return (
    <>
      <article className="bg-white p-6 flex flex-col justify-between transition-colors hover:bg-[#f6f5f2] border border-[#232322]/15">
        <div>
          {product.image && (
            <div className="relative aspect-[4/3] -mx-6 -mt-6 mb-5 bg-[#ecece8] overflow-hidden">
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          )}
          <div className="flex items-start justify-between gap-2 mb-4">
            {!product.image && (
              <div className="w-14 h-14 rounded-full bg-[#ecece8] flex items-center justify-center text-[#3a3a38]">
                <ProductIcon type={product.icon} />
              </div>
            )}
            <span className="stamp stamp--ghost text-[10px]">{product.stamp[locale]}</span>
            {soldOut && <span className="stamp text-[10px]">{dict.soldOut}</span>}
          </div>

          <h3 className="text-lg font-bold text-[#232322]">{product.name}</h3>
          <p className="mt-2 text-sm text-[#3a3a38] leading-relaxed">
            {product.description[locale]}
          </p>
          <p className="mt-2.5 font-mono-code text-[11px] uppercase tracking-wider text-[#8b8c8e]">
            {product.unit[locale]}
            {!soldOut && product.purchaseType === "ecommerce" && product.stock <= 10 && (
              <> · {dict.stockLeft.replace("{n}", String(product.stock))}</>
            )}
          </p>

          {/* Indikator Branch Availability */}
          <div className="mt-3 pt-3 border-t border-[#232322]/10">
            <span className="block font-mono-code text-[10px] uppercase tracking-wider text-[#8b8c8e]">
              {dict.availableAt}
            </span>
            <div className="mt-1 flex flex-wrap gap-1">
              {availableBranchNames.map((bName) => (
                <span
                  key={bName}
                  className="font-mono-code text-[10px] px-2 py-0.5 bg-[#f6f5f2] border border-[#d8d6d0] text-[#3a3a38]"
                >
                  {bName}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Harga & Aksi Dinamis */}
        <div className="mt-5 pt-4 border-t border-[#232322]/10 space-y-3">
          <div className="font-mono-code font-bold text-base text-[#232322]">
            {formatCurrency(product.price)}
          </div>

          {product.purchaseType === "in-store" && (
            <Link
              href={`/${locale}/space`}
              className="w-full inline-flex items-center justify-center font-mono-code text-[11px] tracking-[0.08em] uppercase px-4 py-2.5 border border-[#232322] text-[#232322] rounded-[3px] hover:bg-[#232322] hover:text-white transition-colors"
            >
              {dict.actions.inStore}
            </Link>
          )}

          {product.purchaseType === "whatsapp" && (
            <Button
              type="button"
              variant="ghost"
              fullWidth
              className="py-2.5 text-[11px]"
              disabled={soldOut}
              onClick={() => setWaModalOpen(true)}
            >
              {dict.actions.whatsapp}
            </Button>
          )}

          {product.purchaseType === "ecommerce" && (
            <Button
              type="button"
              variant="primary"
              fullWidth
              className="py-2.5 text-[11px]"
              disabled={soldOut || reachedStock}
              onClick={handleAddToCart}
            >
              {soldOut ? dict.soldOut : addedFeedback ? dict.added : dict.actions.ecommerce}
            </Button>
          )}
        </div>
      </article>

      {/* Modal Pemilihan Cabang Wajib Sebelum WhatsApp Pastry Order */}
      <Modal
        isOpen={waModalOpen}
        onClose={() => setWaModalOpen(false)}
        title={product.name}
        closeLabel={dict.close}
      >
        <div className="space-y-5">
          <p className="text-sm text-[#3a3a38]">{dict.selectBranchFirst}</p>
          <BranchSelector
            selectedBranchId={selectedBranchId}
            onSelectBranch={selectBranch}
            label={dict.branchLabel}
          />
          {selectedBranch && !product.availableBranches.includes(selectedBranch.id) && (
            <p className="font-mono-code text-xs text-amber-700 bg-amber-50 p-3 border border-amber-200">
              {dict.branchNote.replace("{branches}", availableBranchNames.join(", "))}
            </p>
          )}
          <Button
            type="button"
            fullWidth
            disabled={!selectedBranch}
            onClick={handleConfirmWhatsAppOrder}
          >
            {selectedBranch
              ? `WhatsApp ${selectedBranch.name} →`
              : dict.selectBranchButton}
          </Button>
        </div>
      </Modal>
    </>
  );
}