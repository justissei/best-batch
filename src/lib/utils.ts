import { i18nConfig, Locale } from "@/i18n/config";
import idDict from "@/i18n/id.json";
import enDict from "@/i18n/en.json";

export const dictionaries = {
  id: idDict,
  en: enDict,
};

/**
 * Mengambil objek kamus terjemahan berdasarkan parameter locale aktif.
 * Digunakan oleh: src/app/[locale]/* dan seluruh komponen multibahasa.
 */
export function getDictionary(locale: string) {
  const validLocale: Locale = i18nConfig.locales.includes(locale as Locale)
    ? (locale as Locale)
    : i18nConfig.defaultLocale;
  return dictionaries[validLocale];
}

/**
 * Menggabungkan class name kondisional secara bersih.
 * Digunakan oleh: komponen UI dan layout.
 */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}