"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
// import Image from "next/image"; // <-- Aktifkan saat mengganti wordmark dengan file logo di /public/logo/
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { Navigation } from "./Navigation";

gsap.registerPlugin(useGSAP, ScrollTrigger);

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
  const { user } = useAuth();

  // Header solid setelah scroll > 24px; ScrollTrigger hanya membaca posisi, tidak menganimasikan <header>.
  useGSAP(() => {
    ScrollTrigger.create({
      start: 24,
      // Bukan "max": Header tidak dibuat ulang saat pindah halaman, jadi "max" halaman lama akan basi.
      end: 1e9,
      onToggle: (self) => setScrolled(self.isActive),
    });
  });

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
          aria-label={navLabels.homeLabel}
        >
          <span className="flex flex-col font-display font-bold text-lg leading-[0.95] tracking-[0.04em] uppercase text-[#232322]">
            <span>
              BEST
              <span className="inline-block ml-[1px] -skew-x-12 text-[#8b8c8e]">\</span>
            </span>
            <em className="italic">BATCH</em>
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
          {/* Di mobile, pengalih bahasa dipindah ke dalam drawer agar header tidak sesak */}
          <div className="hidden md:block">
            <LanguageSwitcher currentLocale={locale} />
          </div>

          <Link
            href={user ? `/${locale}/account` : `/${locale}/login`}
            aria-label={navLabels.account}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#ecece8] transition-colors text-[#232322]"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" strokeLinecap="round" />
            </svg>
            {user && (
              <span aria-hidden="true" className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#232322]" />
            )}
          </Link>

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
            aria-label={navLabels.toggleMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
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