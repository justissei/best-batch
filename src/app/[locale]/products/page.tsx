import { getDictionary } from "@/lib/utils";
import { ProductGrid } from "@/components/products/ProductGrid";

/**
 * Halaman Katalog Utama Our Products (`/products`) dengan seluruh tab kategori
 * dan indikator ketersediaan per cabang.
 */
export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: "id" | "en" = locale === "en" ? "en" : "id";
  const dict = getDictionary(activeLocale);

  return (
    <div className="pt-[76px]">
      <header className="py-16 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12">
          <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.products.eyebrow}
          </span>
          <h1 className="mt-3 text-4xl md:text-6xl font-bold text-[#232322]">
            {dict.products.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#3a3a38]">
            {dict.products.subtitle}
          </p>
        </div>
      </header>

      <section className="py-14 max-w-[1220px] mx-auto px-5 md:px-12">
        <ProductGrid locale={activeLocale} dict={dict.products} />
      </section>
    </div>
  );
}