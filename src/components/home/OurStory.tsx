import Link from "next/link";

interface OurStoryProps {
  locale: string;
  dict: {
    eyebrow: string;
    title: string;
    roasteryTitle: string;
    roasteryBody: string;
    bakeryTitle: string;
    bakeryBody: string;
    quote: string;
    quoteAuthor: string;
    journalTitle: string;
    readMore: string;
    noteLabel: string;
  };
}

const JOURNAL_NOTES = [
  { id: "j1", titleId: "Memahami Kurva Sangrai: Mengapa Ukuran Batch 12kg Penting", titleEn: "Understanding Roast Curves: Why Batch Size Matters" },
  { id: "j2", titleId: "Basque Cheesecake 101: Teknik Karamelisasi Atas", titleEn: "Basque Cheesecake 101: The Burnt-Top Method" },
  { id: "j3", titleId: "Di Balik Croissant Kami: 27 Lapisan Kesabaran", titleEn: "Behind The Croissant: 27 Layers Of Patience" },
];

/**
 * Section 03 — Our Story (memadukan cerita Roastery, Bakery, serta catatan Journal).
 * Digunakan oleh: src/app/[locale]/page.tsx
 */
export function OurStory({ locale, dict }: OurStoryProps) {
  return (
    <section className="py-20 md:py-24 bg-white border-b border-[#232322]/15">
      <div className="max-w-[1220px] mx-auto px-5 md:px-12">
        <div className="max-w-2xl">
          <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.eyebrow}
          </span>
          <h2 className="mt-3 text-3xl md:text-5xl font-bold text-[#232322]">
            {dict.title}
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
          <div className="p-7 bg-[#f6f5f2] border border-[#232322]/10">
            <span className="font-mono-code text-xs tracking-[0.14em] uppercase text-[#8b8c8e]">
              01 · {dict.roasteryTitle}
            </span>
            <p className="mt-4 text-base text-[#3a3a38] leading-relaxed">
              {dict.roasteryBody}
            </p>
          </div>

          <div className="p-7 bg-[#f6f5f2] border border-[#232322]/10">
            <span className="font-mono-code text-xs tracking-[0.14em] uppercase text-[#8b8c8e]">
              02 · {dict.bakeryTitle}
            </span>
            <p className="mt-4 text-base text-[#3a3a38] leading-relaxed">
              {dict.bakeryBody}
            </p>
          </div>
        </div>

        <blockquote className="mt-10 border-l-2 border-[#232322] pl-6 py-1 max-w-3xl">
          <p className="font-display text-xl md:text-2xl normal-case font-medium text-[#232322]">
            {dict.quote}
          </p>
          <cite className="block mt-2 not-italic font-mono-code text-xs tracking-wider uppercase text-[#8b8c8e]">
            {dict.quoteAuthor}
          </cite>
        </blockquote>

        {/* Sorotan Journal terintegrasi */}
        <div className="mt-14 pt-10 border-t border-[#232322]/15">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h3 className="text-lg font-bold text-[#232322]">{dict.journalTitle}</h3>
            <Link
              href={`/${locale}/about`}
              className="font-mono-code text-xs tracking-[0.08em] uppercase border-b border-[#232322] pb-0.5 hover:text-[#8b8c8e]"
            >
              {dict.readMore} →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {JOURNAL_NOTES.map((note) => (
              <Link
                key={note.id}
                href={`/${locale}/about`}
                className="p-5 border border-[#232322]/15 hover:bg-[#f6f5f2] transition-colors"
              >
                <span className="font-mono-code text-[10px] uppercase tracking-widest text-[#8b8c8e]">
                  {dict.noteLabel}
                </span>
                <p className="mt-2 font-semibold text-sm text-[#232322] leading-snug">
                  {locale === "id" ? note.titleId : note.titleEn}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}