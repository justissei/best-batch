import Link from "next/link";
// import Image from "next/image"; // <-- Aktifkan saat mengganti placeholder visual Hero dengan foto asli

interface HeroProps {
  locale: string;
  dict: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
}

/**
 * Section 02 — Hero / Brand Introduction (Split-Screen):
 * - Kiri: Identitas BEST/BATCH, proposisi nilai Coffee Roastery & Artisan Pastry,
 *   serta 2 CTA brand experience (`Explore Menu` -> `/products`, `Discover Our Story` -> `/about`).
 * - Kanan: Visual besar Coffee & Pastry dengan watermark tipografi `BATCH`.
 *
 * TATA LETAK FOTO HERO:
 * Saat foto utama Hero tersedia di `public/images/hero/hero-coffee-pastry.jpg`,
 * letakkan komponen `<Image src="/images/hero/hero-coffee-pastry.jpg" fill priority ... />`
 * di dalam kontainer visual sisi kanan di bawah ini.
 *
 * Atribut `data-hero*` dipakai animasi scroll di src/components/home/HomeScrollFx.tsx.
 *
 * Digunakan oleh: src/app/[locale]/page.tsx
 */
export function Hero({ locale, dict }: HeroProps) {
  return (
    <section data-hero className="relative min-h-[92vh] pt-[76px] flex items-center bg-gradient-to-b from-[#f6f5f2] via-[#efeeea] to-[#ecece8] overflow-hidden border-b border-[#232322]/15">
      {/* Watermark Tipografi Latar */}
      <div
        aria-hidden="true"
        data-hero-mark
        className="pointer-events-none select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-3 font-display font-bold text-[10rem] md:text-[22rem] text-[#e4e2dc]/70 tracking-wide whitespace-nowrap"
      >
        BATCH
      </div>

      <div className="relative z-10 max-w-[1220px] w-full mx-auto px-5 md:px-12 py-14 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Kolom Kiri: Identitas & CTA */}
        <div data-hero-copy>
          <span className="font-mono-code text-xs tracking-[0.2em] uppercase text-[#8b8c8e]">
            {dict.eyebrow}
          </span>

          <h1 className="mt-4 text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#232322] leading-[0.96]">
            BEST<span className="inline-block mx-1 -skew-x-12 text-[#8b8c8e]">\</span>BATCH
          </h1>

          <p className="mt-4 font-display text-2xl sm:text-3xl uppercase text-[#3a3a38]">
            {dict.title}
          </p>

          <p className="mt-4 text-base text-[#3a3a38] leading-relaxed max-w-lg">
            {dict.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={`/${locale}/products`}
              className="inline-flex items-center justify-center font-mono-code text-xs tracking-[0.1em] uppercase px-7 py-4 bg-[#232322] text-white border border-[#232322] rounded-[3px] hover:bg-white hover:text-[#232322] transition-colors"
            >
              {dict.ctaPrimary}
            </Link>
            <Link
              href={`/${locale}/about`}
              className="inline-flex items-center justify-center font-mono-code text-xs tracking-[0.1em] uppercase px-7 py-4 bg-transparent text-[#232322] border border-[#232322] rounded-[3px] hover:bg-[#232322] hover:text-white transition-colors"
            >
              {dict.ctaSecondary}
            </Link>
          </div>
        </div>

        {/* Kolom Kanan: Hero Visual Frame */}
        <div data-hero-visual className="relative aspect-[4/3] bg-white/80 border border-[#232322]/15 p-8 flex flex-col items-center justify-center text-center shadow-sm">
          <span className="stamp mb-5">Small-Batch Roastery &amp; Bakery</span>
          <div className="flex items-center gap-6 text-[#3a3a38]">
            <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M14 24h30v16a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12V24Z" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M44 28h4a6 6 0 0 1 0 12h-4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M21 12c1 3-2 4-1 7M31 12c1 3-2 4-1 7" strokeLinecap="round" />
              <path d="M14 52h30" strokeLinecap="round" />
            </svg>
            <span className="font-mono-code text-xs text-[#8b8c8e]">+</span>
            <svg viewBox="0 0 64 64" className="w-16 h-16" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 39c1-15 13-27 27-27 8 0 15 4 17 11-7-2-13 0-17 4-6 6-6 15-1 21-11 4-24 1-26-9Z" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M19 33c3-1.5 6-1.5 9 .5M23 24c3-1.5 6-1.5 9 .5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="mt-5 font-mono-code text-xs tracking-[0.14em] uppercase text-[#8b8c8e]">
            Coffee &amp; Artisan Pastry · Jakarta &amp; PIK 2
          </p>
        </div>
      </div>
    </section>
  );
}