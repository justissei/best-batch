import { ProductGrid } from "@/components/products/ProductGrid";

interface ProductPreviewProps {
  locale: "id" | "en";
  dict: {
    eyebrow: string;
    title: string;
    subtitle: string;
    tabs: Record<string, string>;
    actions: {
      inStore: string;
      whatsapp: string;
      ecommerce: string;
    };
    availableAt: string;
    selectBranchFirst: string;
  };
}

/**
 * Section 04 — Our Products pada Homepage dengan tab kategori interaktif
 * dan pemilih cabang WhatsApp.
 * Digunakan oleh: src/app/[locale]/page.tsx
 */
export function ProductPreview({ locale, dict }: ProductPreviewProps) {
  return (
    <section className="py-20 md:py-24 bg-[#f6f5f2] border-b border-[#232322]/15">
      <div className="max-w-[1220px] mx-auto px-5 md:px-12">
        <div className="max-w-2xl mb-10">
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

        <ProductGrid locale={locale} dict={dict} limit={6} />
      </div>
    </section>
  );
}