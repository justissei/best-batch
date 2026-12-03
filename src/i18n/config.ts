/**
 * Konfigurasi bahasa (i18n) untuk aplikasi BEST BATCH.
 * Digunakan oleh: src/lib/utils.ts
 */
export const i18nConfig = {
  defaultLocale: "id",
  locales: ["id", "en"],
} as const;

export type Locale = (typeof i18nConfig)["locales"][number];