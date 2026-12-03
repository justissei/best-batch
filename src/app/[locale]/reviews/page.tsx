import { branches, initialReviews } from "@/data/branches";
import { getDictionary } from "@/lib/utils";

/**
 * Halaman Customer Reviews (`/reviews`) menampilkan seluruh testimoni pelanggan
 * beserta cabang yang dikunjungi.
 */
export default async function ReviewsPage({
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
            {dict.shopReviews.reviewsEyebrow}
          </span>
          <h1 className="mt-3 text-4xl md:text-6xl font-bold text-[#232322]">
            {dict.shopReviews.reviewsTitle}
          </h1>
        </div>
      </header>

      <section className="py-16 max-w-[1220px] mx-auto px-5 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {initialReviews.map((rev) => {
          const branchName =
            branches.find((b) => b.id === rev.branchId)?.name || "";
          return (
            <article
              key={rev.id}
              className="p-7 border border-[#232322]/15 bg-white flex flex-col justify-between"
            >
              <div>
                <div className="font-mono-code text-sm">
                  {"★".repeat(rev.rating)}
                </div>
                <p className="mt-4 text-base text-[#3a3a38] leading-relaxed">
                  “{rev.comment[activeLocale]}”
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#232322]/10 flex items-center justify-between">
                <span className="font-bold text-sm">{rev.customerName}</span>
                <span className="stamp stamp--ghost text-[10px]">{branchName}</span>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}