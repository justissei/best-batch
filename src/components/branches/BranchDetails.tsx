import { buildBranchContactUrl } from "@/lib/whatsapp";
import { Branch } from "@/types/branch";
import { Product } from "@/types/product";

interface BranchDetailsProps {
  branch: Branch;
  products: Product[];
  locale: "id" | "en";
  index: number;
  dict: {
    openMaps: string;
    facilities: string;
    reserveHere: string;
  };
}

/**
 * Tampilan editorial detail lengkap cabang pada halaman Our Space (`/space`).
 * Menampilkan alamat, tombol Google Maps, jam operasional, nomor WhatsApp cabang,
 * fasilitas, ketersediaan menu unggulan di cabang tersebut, dan CTA reservasi.
 * Digunakan oleh: src/app/[locale]/space/page.tsx
 */
export function BranchDetails({
  branch,
  products,
  locale,
  index,
  dict,
}: BranchDetailsProps) {
  const isEven = index % 2 === 1;
  const branchProducts = products.filter(
    (p) => p.isActive && p.availableBranches.includes(branch.id)
  );

  return (
    <section
      id={branch.slug}
      className="py-14 border-b border-[#232322]/15 scroll-mt-24 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center"
    >
      {/* Foto / Visual Cabang */}
      <div
        className={`aspect-[4/3] bg-[#ecece8] border border-[#232322]/15 flex flex-col items-center justify-center p-8 text-[#8b8c8e] ${
          isEven ? "lg:order-2" : ""
        }`}
      >
        <svg viewBox="0 0 64 64" className="w-16 h-16 text-[#a9aaab]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M14 24h30v16a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12V24Z" />
          <path d="M44 28h4a6 6 0 0 1 0 12h-4" />
          <path d="M14 52h30" />
        </svg>
        <span className="mt-4 stamp">{branch.name}</span>
      </div>

      {/* Informasi Detail Cabang */}
      <div>
        <div className="font-mono-code text-xs tracking-[0.12em] uppercase text-[#8b8c8e]">
          {branch.address}
        </div>
        <h2 className="mt-2.5 text-3xl md:text-4xl font-bold text-[#232322]">
          BEST\BATCH — {branch.name}
        </h2>

        {/* Jam Operasional */}
        <div className="mt-5 space-y-1 text-sm text-[#3a3a38]">
          {branch.hoursDetail[locale].map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        {branch.note && (
          <p className="mt-2 text-xs text-[#8b8c8e]">{branch.note[locale]}</p>
        )}

        {/* Fasilitas */}
        <div className="mt-6">
          <h3 className="font-mono-code text-[11px] tracking-[0.1em] uppercase text-[#8b8c8e]">
            {dict.facilities}
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {branch.facilities[locale].map((fac) => (
              <span
                key={fac}
                className="font-mono-code text-[11px] px-3 py-1 bg-[#f6f5f2] border border-[#d8d6d0] text-[#232322]"
              >
                {fac}
              </span>
            ))}
          </div>
        </div>

        {/* Ketersediaan Menu di Cabang Ini */}
        <div className="mt-5">
          <h3 className="font-mono-code text-[11px] tracking-[0.1em] uppercase text-[#8b8c8e]">
            {locale === "id"
              ? `Menu & Produk Tersedia (${branchProducts.length} item)`
              : `Available Menu & Products (${branchProducts.length} items)`}
          </h3>
          <p className="mt-1.5 text-xs text-[#3a3a38] leading-relaxed">
            {branchProducts.slice(0, 6).map((p) => p.name).join(" · ")}
          </p>
        </div>

        {/* Tautan Aksi: Google Maps, WhatsApp Cabang, & Scroll ke Form Reservasi */}
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={`#reservation-section`}
            className="inline-flex items-center justify-center font-mono-code text-xs tracking-[0.1em] uppercase px-6 py-3.5 bg-[#232322] text-white border border-[#232322] rounded-[3px] hover:bg-white hover:text-[#232322] transition-colors"
          >
            {dict.reserveHere}
          </a>
          <a
            href={branch.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center font-mono-code text-xs tracking-[0.1em] uppercase px-5 py-3.5 bg-white text-[#232322] border border-[#232322] rounded-[3px] hover:bg-[#232322] hover:text-white transition-colors"
          >
            {dict.openMaps} ↗
          </a>
          <a
            href={buildBranchContactUrl(branch)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center font-mono-code text-xs tracking-[0.08em] uppercase px-4 py-3.5 text-[#3a3a38] hover:text-[#232322] underline underline-offset-4"
          >
            WhatsApp ({branch.whatsapp})
          </a>
        </div>
      </div>
    </section>
  );
}