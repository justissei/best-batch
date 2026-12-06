import type { NextConfig } from "next";

/**
 * Konfigurasi utama Next.js untuk proyek BEST BATCH.
 * Digunakan oleh Next.js runtime saat build dan dev server.
 */
const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Foto produk yang diunggah admin ke Supabase Storage (bucket publik `product-images`).
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },
};

export default nextConfig;