import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Oswald } from "next/font/google";
import { getDictionary } from "@/lib/utils";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductsProvider } from "@/components/products/ProductsProvider";
import { getProducts } from "@/lib/products";
import "@/styles/globals.css";

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "BEST BATCH — Specialty Coffee & Artisan Pastry",
    description: getDictionary(locale === "en" ? "en" : "id").meta.description,
  };
}

/**
 * Root Layout berbasis `[locale]` (default `id`, mendukung `en`).
 * Menyuntikkan Google Fonts, Header sticky, konten utama, dan Footer.
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale = locale === "en" ? "en" : "id";
  const dict = getDictionary(activeLocale);
  const products = await getProducts();

  return (
    <html
      lang={activeLocale}
      className={`${oswald.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-white text-[#232322]">
        <ProductsProvider products={products}>
          <Header locale={activeLocale} navLabels={dict.nav} />
          <main className="flex-1">{children}</main>
          <Footer locale={activeLocale} dict={dict} />
        </ProductsProvider>
      </body>
    </html>
  );
}