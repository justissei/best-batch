import Link from "next/link";
import { branches } from "@/data/branches";
import { mainNavigation } from "@/data/navigation";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

interface FooterProps {
  locale: string;
  dict: {
    nav: Record<string, string>;
    footer: Record<string, string>;
  };
}

/**
 * Footer multi-kolom BEST BATCH (Section 08):
 * Memuat Brand Identity, Navigation, Our Locations (3 cabang + link Google Maps),
 * Contact & Operating Hours, Social Media, Language Switcher, dan Copyright.
 * Digunakan oleh: src/app/[locale]/layout.tsx
 */
export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className="bg-[#232322] text-white pt-16">
      <div className="max-w-[1220px] mx-auto px-5 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-14 border-b border-white/15">
          {/* Kolom 1: Brand Identity & Social Media */}
          <div>
            <span className="font-display font-bold text-xl tracking-[0.04em] uppercase text-white">
              BEST<span className="inline-block mx-[1px] -skew-x-12 text-[#8b8c8e]">\</span>BATCH
            </span>
            <p className="mt-4 text-sm text-[#d8d6d0] leading-relaxed max-w-xs">
              {dict.footer.tagline}
            </p>
            <div className="mt-5 flex items-center gap-4 font-mono-code text-xs uppercase tracking-wider text-[#a9aaab]">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Instagram
              </a>
              <span>·</span>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                TikTok
              </a>
            </div>
          </div>

          {/* Kolom 2: Navigation */}
          <div>
            <h4 className="font-mono-code text-[11px] tracking-[0.12em] uppercase text-[#a9aaab] mb-4">
              {dict.footer.navigation}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#d8d6d0]">
              {mainNavigation.map((item) => (
                <li key={item.key}>
                  <Link
                    href={`/${locale}${item.href}`}
                    className="hover:text-white transition-colors"
                  >
                    {dict.nav[item.key]}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={`/${locale}/reviews`}
                  className="hover:text-white transition-colors"
                >
                  Reviews
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Our Locations (3 Cabang Aktif) */}
          <div>
            <h4 className="font-mono-code text-[11px] tracking-[0.12em] uppercase text-[#a9aaab] mb-4">
              {dict.footer.locations}
            </h4>
            <ul className="space-y-3 text-sm text-[#d8d6d0]">
              {branches.map((branch) => (
                <li key={branch.id}>
                  <Link
                    href={`/${locale}/space#${branch.slug}`}
                    className="font-medium text-white hover:underline block"
                  >
                    {branch.name}
                  </Link>
                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono-code text-[11px] text-[#a9aaab] hover:text-white"
                  >
                    Google Maps ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 4: Contact & Operating Hours */}
          <div>
            <h4 className="font-mono-code text-[11px] tracking-[0.12em] uppercase text-[#a9aaab] mb-4">
              {dict.footer.contact}
            </h4>
            <ul className="space-y-2.5 text-sm text-[#d8d6d0]">
              <li>hello@bestbatch.co.id</li>
              <li>PIK 2 &amp; Sunter, Jakarta</li>
              <li className="pt-1 font-mono-code text-xs text-[#a9aaab]">
                Daily: 07.00 – 21.00 / 22.00 WIB
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Language Switcher */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#a9aaab]">
          <p>{dict.footer.rights}</p>
          <div className="bg-white px-3 py-1 rounded-[3px]">
            <LanguageSwitcher currentLocale={locale} />
          </div>
        </div>
      </div>
    </footer>
  );
}