import { branches } from "@/data/branches";
import { BranchCard } from "@/components/branches/BranchCard";

interface OurSpaceProps {
  locale: string;
  dict: {
    eyebrow: string;
    title: string;
    subtitle: string;
    viewDetails: string;
    openMaps: string;
  };
}

/**
 * Section 05 — Our Space pada Homepage menampilkan 3 cabang resmi:
 * Aloha PIK 2, Golf Island PIK 2, dan Sunter.
 * Digunakan oleh: src/app/[locale]/page.tsx
 */
export function OurSpace({ locale, dict }: OurSpaceProps) {
  return (
    <section className="py-20 md:py-24 bg-white border-b border-[#232322]/15">
      <div className="max-w-[1220px] mx-auto px-5 md:px-12">
        <div className="max-w-2xl mb-12">
          <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.eyebrow}
          </span>
          <h2 className="mt-3 text-3xl md:text-5xl font-bold text-[#232322]">
            {dict.title}
          </h2>
          <p className="mt-3 text-base text-[#3a3a38] leading-relaxed">
            {dict.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {branches.map((branch) => (
            <BranchCard
              key={branch.id}
              branch={branch}
              locale={locale}
              viewDetailsLabel={dict.viewDetails}
              openMapsLabel={dict.openMaps}
            />
          ))}
        </div>
      </div>
    </section>
  );
}