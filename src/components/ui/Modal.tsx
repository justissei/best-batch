"use client";

import React, { useEffect } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  /** Label aksesibel tombol tutup (sesuai bahasa aktif). */
  closeLabel?: string;
  /** "lg" untuk formulir panjang (mis. form produk admin). */
  size?: "md" | "lg";
  children: React.ReactNode;
}

/**
 * Dialog modal aksesibel (mendukung tombol Escape & klik backdrop).
 * Digunakan oleh: CheckoutPage (konfirmasi pembayaran), ProductCard (pemilihan cabang WA),
 * AdminProductsPage (form tambah/edit produk), SecurityAccountPage (catatan No. Handphone).
 */
export function Modal({ isOpen, onClose, title, closeLabel = "Close", size = "md", children }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
      aria-label={title || "Dialog"}
    >
      <div
        className="absolute inset-0 bg-[#232322]/45 transition-opacity"
        onClick={onClose}
      />
      <div className={`relative w-full ${size === "lg" ? "max-w-2xl" : "max-w-md"} max-h-[88vh] overflow-y-auto bg-white border border-[#232322]/15 shadow-2xl`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#232322]/15">
          {title ? <span className="stamp">{title}</span> : <span />}
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#ecece8]"
          >
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}