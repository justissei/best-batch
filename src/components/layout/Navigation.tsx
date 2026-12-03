"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNavigation } from "@/data/navigation";
import { cn } from "@/lib/utils";

interface NavigationProps {
  locale: string;
  labels: Record<string, string>;
  mobileOpen: boolean;
  onNavigate?: () => void;
}

/**
 * Daftar tautan navigasi utama (Home, About Us, Our Products, Our Space, Shop, Contact)
 * lengkap dengan indikator rute aktif dan mode drawer mobile.
 * Digunakan oleh: src/components/layout/Header.tsx
 */
export function Navigation({
  locale,
  labels,
  mobileOpen,
  onNavigate,
}: NavigationProps) {
  const pathname = usePathname() || `/${locale}`;

  const isActive = (itemHref: string) => {
    const fullPath = `/${locale}${itemHref}`;
    if (itemHref === "") {
      return pathname === `/${locale}` || pathname === `/${locale}/`;
    }
    return pathname.startsWith(fullPath);
  };

  return (
    <nav
      className={cn(
        "md:flex md:items-center md:gap-1",
        mobileOpen
          ? "fixed inset-x-0 top-[76px] bottom-0 z-40 flex flex-col bg-white px-6 py-6 border-t border-[#232322]/15"
          : "hidden"
      )}
      aria-label="Main navigation"
    >
      {mainNavigation.map((item) => {
        const href = `/${locale}${item.href}`;
        const active = isActive(item.href);

        return (
          <Link
            key={item.key}
            href={href}
            onClick={onNavigate}
            className={cn(
              "font-mono-code text-xs tracking-[0.08em] uppercase px-3.5 py-3 md:py-2.5 relative transition-colors border-b md:border-b-0 border-[#232322]/10",
              active
                ? "font-semibold text-[#232322] md:after:content-[''] md:after:absolute md:after:left-3.5 md:after:right-3.5 md:after:bottom-1 md:after:h-[1px] md:after:bg-[#232322]"
                : "text-[#3a3a38] hover:text-[#232322]"
            )}
          >
            {labels[item.key]}
          </Link>
        );
      })}
    </nav>
  );
}