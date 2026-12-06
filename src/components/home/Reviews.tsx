import Link from "next/link";
import { branches } from "@/data/branches";
import { getReviews } from "@/lib/reviews";
import { getProducts } from "@/lib/products";
import { formatCurrency } from "@/lib/currency";

interface ReviewsProps {
  locale: "id" | "en";
  dict: {
    shopEyebrow: string;
    shopTitle: string;
    viewAllProducts: string;
    reviewsEyebrow: string;
    reviewsTitle: string;
    viewAllReviews: string;
  };
}

/**
 * Section 07 — Shop Highlights & Customer Reviews pada Homepage.
 * Digunakan oleh: src/app/[locale]/page.tsx
 */
export async function Reviews({ locale, dict }: ReviewsProps) {
  const bestSellers = (await getProducts())
    .filter((p) => p.isBestSeller && p.purchaseType === "ecommerce")
    .slice(0, 3);

  return (
    <section className="py-20 md:py-24 bg-white">
      <div className="max-w-[1220px] mx-auto px-5 md:px-12 space-y-20">
        {/* Bagian 1: Shop Preview (Best-selling beans & merch) */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
                {dict.shopEyebrow}
              </span>
              <h2 className="mt-2 text-2xl md:text-4xl font-bold text-[#232322]">
                {dict.shopTitle}
              </h2>
            </div>
            <Link
              href={`/${locale}/shop`}
              className="font-mono-code text-xs tracking-[0.08em] uppercase border-b border-[#232322] pb-0.5 hover:text-[#8b8c8e]"
            >
              {dict.viewAllProducts} →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {bestSellers.map((item) => (
              <Link
                key={item.id}
                href={`/${locale}/shop`}
                className="p-6 border border-[#232322]/15 bg-[#f6f5f2] hover:bg-white transition-colors flex flex-col justify-between"
              >
                <div>
                  <span className="stamp stamp--ghost text-[10px]">{item.stamp[locale]}</span>
                  <h3 className="mt-4 text-lg font-bold text-[#232322]">{item.name}</h3>
                  <p className="mt-1.5 text-sm text-[#3a3a38]">{item.description[locale]}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#232322]/10 font-mono-code font-bold text-sm">
                  {formatCurrency(item.price)}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Bagian 2: Customer Reviews */}
        <div className="pt-14 border-t border-[#232322]/15">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
                {dict.reviewsEyebrow}
              </span>
              <h2 className="mt-2 text-2xl md:text-4xl font-bold text-[#232322]">
                {dict.reviewsTitle}
              </h2>
            </div>
            <Link
              href={`/${locale}/reviews`}
              className="font-mono-code text-xs tracking-[0.08em] uppercase border-b border-[#232322] pb-0.5 hover:text-[#8b8c8e]"
            >
              {dict.viewAllReviews} →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(await getReviews()).slice(0, 3).map((rev) => {
              const branchName =
                branches.find((b) => b.id === rev.branchId)?.name || "";
              return (
                <article
                  key={rev.id}
                  className="p-6 border border-[#232322]/15 bg-white flex flex-col justify-between"
                >
                  <div>
                    <div className="font-mono-code text-xs text-[#232322]">
                      {"★".repeat(rev.rating)}
                    </div>
                    <p className="mt-3 text-sm text-[#3a3a38] leading-relaxed">
                      “{rev.comment[locale]}”
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-[#232322]/10 flex items-center justify-between">
                    <span className="font-semibold text-xs text-[#232322]">
                      {rev.customerName}
                    </span>
                    <span className="font-mono-code text-[10px] uppercase text-[#8b8c8e]">
                      {branchName}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}