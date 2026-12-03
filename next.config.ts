import type { NextConfig } from "next";

/**
 * Konfigurasi utama Next.js untuk proyek BEST BATCH.
 * Digunakan oleh Next.js runtime saat build dan dev server.
 */
const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;