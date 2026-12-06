import Link from "next/link";
import { getDictionary } from "@/lib/utils";

/**
 * Halaman About Us (`/about`) yang memuat cerita lengkap Roastery, Bakery,
 * 4 filosofi produksi, serta catatan Journal proses sangrai & baking.
 */
export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: "id" | "en" = locale === "en" ? "en" : "id";
  const dict = getDictionary(activeLocale);

  const pillars = dict.about.pillars;

  return (
    <div className="pt-[76px]">
      <header className="py-16 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12">
          <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.story.eyebrow}
          </span>
          <h1 className="mt-3 text-4xl md:text-6xl font-bold text-[#232322]">
            {dict.story.title}
          </h1>
        </div>
      </header>

      <section className="py-16 max-w-[1220px] mx-auto px-5 md:px-12 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <span className="font-mono-code text-xs uppercase tracking-widest text-[#8b8c8e]">
              {dict.story.roasteryTitle}
            </span>
            <p className="mt-4 text-base text-[#3a3a38] leading-relaxed">
              {dict.story.roasteryBody}
            </p>
          </div>
          <div>
            <span className="font-mono-code text-xs uppercase tracking-widest text-[#8b8c8e]">
              {dict.story.bakeryTitle}
            </span>
            <p className="mt-4 text-base text-[#3a3a38] leading-relaxed">
              {dict.story.bakeryBody}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((p) => (
            <div key={p.title} className="p-6 border border-[#232322]/15 bg-white">
              <h3 className="text-base font-bold text-[#232322]">{p.title}</h3>
              <p className="mt-3 text-sm text-[#3a3a38] leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>

        <div className="p-10 bg-[#232322] text-white text-center">
          <h2 className="text-2xl md:text-4xl font-bold">
            {dict.about.visitTitle}
          </h2>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href={`/${activeLocale}/space`}
              className="font-mono-code text-xs uppercase tracking-widest px-6 py-3.5 bg-white text-[#232322] rounded-[3px]"
            >
              {dict.nav.space}
            </Link>
            <Link
              href={`/${activeLocale}/products`}
              className="font-mono-code text-xs uppercase tracking-widest px-6 py-3.5 border border-white text-white rounded-[3px]"
            >
              {dict.nav.products}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}