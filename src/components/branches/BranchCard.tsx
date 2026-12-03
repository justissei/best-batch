import Link from "next/link";
import { Branch } from "@/types/branch";

interface BranchCardProps {
  branch: Branch;
  locale: string;
  viewDetailsLabel: string;
  openMapsLabel: string;
}

/**
 * Kartu ringkas cabang untuk Section 05 (Our Space) pada Homepage.
 * TATA LETAK FOTO CABANG:
 * Saat foto asli cabang siap di `public/images/branches/{slug}.jpg`,
 * ganti placeholder ikon di dalam `.aspect-[4/3]` dengan komponen `<Image fill ... />`.
 *
 * Digunakan oleh: src/components/home/OurSpace.tsx
 */
export function BranchCard({
  branch,
  locale,
  viewDetailsLabel,
  openMapsLabel,
}: BranchCardProps) {
  return (
    <article className="group border border-[#232322]/15 bg-white flex flex-col justify-between transition-colors hover:bg-[#f6f5f2]">
      <div>
        {/* Placeholder Visual Cabang (Ganti dengan <Image src={branch.image} ... /> saat aset foto siap) */}
        <div className="aspect-[4/3] bg-[#ecece8] border-b border-[#232322]/15 relative flex flex-col items-center justify-center p-6 text-[#8b8c8e]">
          <svg
            viewBox="0 0 64 64"
            className="w-12 h-12 text-[#a9aaab] group-hover:scale-105 transition-transform"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M14 24h30v16a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12V24Z" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M44 28h4a6 6 0 0 1 0 12h-4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 52h30" strokeLinecap="round" />
          </svg>
          <span className="mt-3 font-mono-code text-[10px] tracking-widest uppercase">
            {branch.slug}
          </span>
        </div>

        <div className="p-6">
          <span className="font-mono-code text-[11px] tracking-[0.12em] uppercase text-[#8b8c8e]">
            {branch.openingHours}
          </span>
          <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#232322]">
            {branch.name}
          </h3>
          <p className="mt-2.5 text-sm text-[#3a3a38] leading-relaxed">
            {branch.address}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6 pt-2 flex items-center justify-between gap-3 border-t border-[#232322]/10">
        <Link
          href={`/${locale}/space#${branch.slug}`}
          className="font-mono-code text-xs tracking-[0.08em] uppercase border-b border-[#232322] pb-0.5 hover:text-[#8b8c8e]"
        >
          {viewDetailsLabel} →
        </Link>
        <a
          href={branch.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono-code text-[11px] uppercase text-[#8b8c8e] hover:text-[#232322]"
        >
          {openMapsLabel} ↗
        </a>
      </div>
    </article>
  );
}