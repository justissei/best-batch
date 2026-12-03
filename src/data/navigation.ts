/**
 * Konfigurasi navigasi utama (maksimal 6 tautan utama + LanguageSwitcher + Cart sesuai Section 01).
 * Digunakan oleh: src/components/layout/Navigation.tsx, src/components/layout/Footer.tsx
 */
export interface NavItem {
  key: "home" | "about" | "products" | "space" | "shop" | "contact";
  href: string;
}

export const mainNavigation: NavItem[] = [
  { key: "home", href: "" },
  { key: "about", href: "/about" },
  { key: "products", href: "/products" },
  { key: "space", href: "/space" },
  { key: "shop", href: "/shop" },
  { key: "contact", href: "/contact" },
];