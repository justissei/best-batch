import { branches } from "@/data/branches";
import { getDictionary } from "@/lib/utils";
import { getProducts } from "@/lib/products";
import { BranchDetails } from "@/components/branches/BranchDetails";
import { ReservationForm } from "@/components/reservation/ReservationForm";

/**
 * Halaman Our Space (`/space`): pusat informasi lengkap 3 cabang
 * (Aloha PIK 2, Golf Island PIK 2, Sunter) serta form reservasi WhatsApp.
 */
export default async function SpacePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: "id" | "en" = locale === "en" ? "en" : "id";
  const dict = getDictionary(activeLocale);
  const products = await getProducts();

  return (
    <div className="pt-[76px]">
      <header className="py-16 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12">
          <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.space.eyebrow}
          </span>
          <h1 className="mt-3 text-4xl md:text-6xl font-bold text-[#232322]">
            {dict.space.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#3a3a38]">
            {dict.space.subtitle}
          </p>
        </div>
      </header>

      <div className="max-w-[1220px] mx-auto px-5 md:px-12">
        {branches.map((branch, index) => (
          <BranchDetails
            key={branch.id}
            branch={branch}
            products={products}
            locale={activeLocale}
            index={index}
            dict={dict.space}
          />
        ))}

        <div className="py-16">
          <ReservationForm dict={dict.reservation} />
        </div>
      </div>
    </div>
  );
}