import Link from "next/link";
import { getDictionary } from "@/lib/utils";
import { ProductGrid } from "@/components/products/ProductGrid";

/**
 * Halaman Toko Online (`/shop`) khusus produk E-Commerce (Coffee Beans & Merchandise)
 * yang dapat langsung ditambahkan ke keranjang belanja.
 */
export default async function ShopPage({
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
        <div className="max-w-[1220px] mx-auto px-5 md:px-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
              {dict.shopReviews.shopEyebrow}
            </span>
            <h1 className="mt-3 text-4xl md:text-6xl font-bold text-[#232322]">
              {dict.nav.shop}
            </h1>
          </div>
          <Link
            href={`/${activeLocale}/shop/cart`}
            className="font-mono-code text-xs tracking-[0.1em] uppercase px-6 py-3.5 bg-[#232322] text-white rounded-[3px]"
          >
            {dict.nav.cart} →
          </Link>
        </div>
      </header>

      <section className="py-14 max-w-[1220px] mx-auto px-5 md:px-12">
        <ProductGrid locale={activeLocale} dict={dict.products} onlyEcommerce />
      </section>
    </div>
  );
}