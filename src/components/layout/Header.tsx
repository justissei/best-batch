"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
// import Image from "next/image"; // <-- Aktifkan saat mengganti wordmark dengan file logo di /public/logo/
import { useCart } from "@/hooks/useCart";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Navigation } from "./Navigation";

interface HeaderProps {
  locale: string;
  navLabels: Record<string, string>;
}

/**
 * Sticky Navigation Bar BEST BATCH (Section 01):
 * - Transparan menyatu di atas Hero saat berada di puncak halaman, berubah menjadi
 *   solid putih dengan garis batas saat pengguna melakukan scroll atau membuka menu mobile.
 * - Menghindari `backdrop-blur` pada wrapper header agar `position: fixed` pada drawer
 *   navigasi mobile tidak terpotong oleh containing block CSS.
 *
 * Digunakan oleh: src/app/[locale]/layout.tsx
 */
export function Header({ locale, navLabels }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalQuantity } = useCart();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 h-[76px] flex items-center transition-colors duration-300",
        scrolled || mobileOpen
          ? "bg-white border-b border-[#232322]/15 shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <div className="max-w-[1220px] w-full mx-auto px-5 md:px-12 flex items-center justify-between">
        {/* Brand Logo / Wordmark */}
        <Link
          href={`/${locale}`}
          onClick={() => setMobileOpen(false)}
          className="flex items-center"
          aria-label="BEST BATCH Home"
        >
          <span className="font-display font-bold text-lg tracking-[0.04em] uppercase text-[#232322]">
            BEST
            <span className="inline-block mx-[1px] -skew-x-12 text-[#8b8c8e]">
              \
            </span>
            BATCH
          </span>
        </Link>

        {/* Navigasi Utama (Desktop & Mobile Drawer) */}
        <Navigation
          locale={locale}
          labels={navLabels}
          mobileOpen={mobileOpen}
          onNavigate={() => setMobileOpen(false)}
        />

        {/* Kontrol Kanan: Language Switcher + Shopping Cart + Burger */}
        <div className="flex items-center gap-3">
          <LanguageSwitcher currentLocale={locale} />

          <Link
            href={`/${locale}/shop/cart`}
            aria-label={navLabels.cart}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#ecece8] transition-colors text-[#232322]"
          >
            <svg viewBox="0 0 64 64" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M10 14h6l6 30h28l6-21H21" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="26" cy="52" r="3.4" />
              <circle cx="46" cy="52" r="3.4" />
            </svg>
            {totalQuantity > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#232322] text-white font-mono-code text-[10px] flex items-center justify-center">
                {totalQuantity}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#ecece8] text-[#232322]"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileOpen ? (
                <path d="M5 5l14 14M19 5L5 19" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}