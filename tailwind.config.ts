import type { Config } from "tailwindcss";

/**
 * Konfigurasi Tailwind CSS untuk proyek BEST BATCH.
 * Memindai seluruh komponen dan halaman di dalam folder `src/`
 * serta mendaftarkan custom font family dari Google Fonts.
 */
const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-oswald)", "Oswald", "sans-serif"],
        body: ["var(--font-inter)", "Inter", "sans-serif"],
        mono: ["var(--font-jetbrains)", "JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;