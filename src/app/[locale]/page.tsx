import { getDictionary } from "@/lib/utils";
import { Hero } from "@/components/home/Hero";
import { OurStory } from "@/components/home/OurStory";
import { ProductPreview } from "@/components/home/ProductPreview";
import { OurSpace } from "@/components/home/OurSpace";
import { Reviews } from "@/components/home/Reviews";
import { ReservationForm } from "@/components/reservation/ReservationForm";
import { HomeScrollFx } from "@/components/home/HomeScrollFx";

/**
 * Halaman Utama (Homepage) BEST BATCH yang menyusun seluruh 8 section secara berurutan:
 * Navigation (Layout) -> Hero -> Our Story -> Our Products -> Our Space ->
 * Reservation -> Shop & Reviews -> Footer (Layout).
 */
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale: "id" | "en" = locale === "en" ? "en" : "id";
  const dict = getDictionary(activeLocale);

  return (
    <HomeScrollFx>
      <Hero locale={activeLocale} dict={dict.hero} />
      <OurStory locale={activeLocale} dict={dict.story} />
      <ProductPreview locale={activeLocale} dict={dict.products} />
      <OurSpace locale={activeLocale} dict={dict.space} />
      <section className="py-20 md:py-24 bg-white border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12">
          <ReservationForm dict={dict.reservation} />
        </div>
      </section>
      <Reviews locale={activeLocale} dict={dict.shopReviews} />
    </HomeScrollFx>
  );
}