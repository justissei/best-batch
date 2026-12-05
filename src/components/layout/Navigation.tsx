"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { mainNavigation } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

gsap.registerPlugin(useGSAP);

interface NavigationProps {
  locale: string;
  labels: Record<string, string>;
  mobileOpen: boolean;
  onNavigate?: () => void;
}

/**
 * Daftar tautan navigasi utama (Home, About Us, Our Products, Our Space, Shop, Contact)
 * lengkap dengan indikator rute aktif. Desktop: menu inline. Mobile: drawer putih solid
 * (beranimasi GSAP) berisi tautan dan pengalih bahasa.
 * Digunakan oleh: src/components/layout/Header.tsx
 */
export function Navigation({
  locale,
  labels,
  mobileOpen,
  onNavigate,
}: NavigationProps) {
  const pathname = usePathname() || `/${locale}`;
  const scope = useRef<HTMLDivElement>(null);

  const isActive = (itemHref: string) => {
    const fullPath = `/${locale}${itemHref}`;
    if (itemHref === "") {
      return pathname === `/${locale}` || pathname === `/${locale}/`;
    }
    return pathname.startsWith(fullPath);
  };

  // Drawer selalu ter-mount; autoAlpha mengatur opacity + visibility sehingga saat tertutup tidak bisa diklik/difokus.
  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const d = reduce ? 0 : 1;
      if (mobileOpen) {
        gsap.to("[data-backdrop]", { autoAlpha: 1, duration: 0.25 * d });
        gsap.fromTo("[data-drawer]", { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 0.35 * d, ease: "power3.out" });
        gsap.fromTo("[data-drawer-item]", { autoAlpha: 0, y: -8 }, { autoAlpha: 1, y: 0, duration: 0.3 * d, stagger: 0.04 * d, delay: 0.08 * d, ease: "power2.out" });
      } else {
        gsap.to("[data-backdrop], [data-drawer]", { autoAlpha: 0, duration: 0.2 * d, ease: "power2.in" });
      }
    },
    { dependencies: [mobileOpen], scope }
  );

  const links = (mobile: boolean) =>
    mainNavigation.map((item) => (
      <Link
        key={item.key}
        href={`/${locale}${item.href}`}
        onClick={onNavigate}
        data-drawer-item={mobile ? "" : undefined}
        className={cn(
          "font-mono-code text-xs tracking-[0.08em] uppercase relative transition-colors",
          mobile ? "px-3.5 py-3.5 border-b border-[#232322]/10" : "px-3.5 py-2.5",
          isActive(item.href)
            ? cn("font-semibold text-[#232322]", !mobile && "after:content-[''] after:absolute after:left-3.5 after:right-3.5 after:bottom-1 after:h-[1px] after:bg-[#232322]")
            : "text-[#3a3a38] hover:text-[#232322]"
        )}
      >
        {labels[item.key]}
      </Link>
    ));

  return (
    <div ref={scope} className="contents">
      <nav className="hidden md:flex md:items-center md:gap-1" aria-label="Main navigation">
        {links(false)}
      </nav>

      {/* Backdrop gelap di bawah drawer mobile */}
      <div
        data-backdrop
        aria-hidden="true"
        onClick={onNavigate}
        className="invisible opacity-0 fixed inset-0 top-[76px] z-40 bg-[#232322]/45 md:hidden"
      />

      <nav
        data-drawer
        id="mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className="invisible opacity-0 fixed inset-x-0 top-[76px] z-50 flex flex-col bg-white text-[#232322] px-6 py-4 pb-8 border-t border-b border-[#232322]/15 shadow-2xl max-h-[calc(100dvh-76px)] overflow-y-auto md:hidden"
      >
        {links(true)}
        <div data-drawer-item className="pt-5 px-2">
          <LanguageSwitcher currentLocale={locale} />
        </div>
      </nav>
    </div>
  );
}
