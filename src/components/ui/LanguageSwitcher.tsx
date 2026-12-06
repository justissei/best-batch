"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  currentLocale: string;
}

/**
 * Pengalih bahasa aktif antara Bahasa Indonesia (`id`) dan Bahasa Inggris (`en`)
 * dengan mempertahankan path halaman saat ini.
 * Digunakan oleh: src/components/layout/Header.tsx, src/components/layout/Navigation.tsx, src/components/layout/Footer.tsx,
 * src/app/[locale]/account/settings/page.tsx
 */
export function LanguageSwitcher({ currentLocale }: LanguageSwitcherProps) {
  const pathname = usePathname() || "/id";

  const buildLocalePath = (targetLocale: "id" | "en") => {
    const segments = pathname.split("/");
    if (segments[1] === "id" || segments[1] === "en") {
      segments[1] = targetLocale;
      return segments.join("/") || `/${targetLocale}`;
    }
    return `/${targetLocale}${pathname}`;
  };

  return (
    <div
      className="inline-flex items-center gap-1.5 font-mono-code text-xs tracking-wider uppercase"
      aria-label={currentLocale === "id" ? "Pilih bahasa" : "Language switcher"}
    >
      <Link
        href={buildLocalePath("en")}
        className={cn(
          "px-1.5 py-1 transition-colors",
          currentLocale === "en"
            ? "font-bold text-[#232322] underline underline-offset-4"
            : "text-[#8b8c8e] hover:text-[#232322]"
        )}
      >
        EN
      </Link>
      <span className="text-[#d8d6d0]">|</span>
      <Link
        href={buildLocalePath("id")}
        className={cn(
          "px-1.5 py-1 transition-colors",
          currentLocale === "id"
            ? "font-bold text-[#232322] underline underline-offset-4"
            : "text-[#8b8c8e] hover:text-[#232322]"
        )}
      >
        ID
      </Link>
    </div>
  );
}