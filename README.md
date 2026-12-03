# BEST BATCH — Specialty Coffee & Artisan Pastry

Arsitektur Next.js App Router + TypeScript + Tailwind CSS untuk BEST BATCH dengan dukungan multibahasa (`id` default, `en`), manajemen multi-cabang (Aloha PIK 2, Golf Island PIK 2, Sunter), serta alur pemesanan WhatsApp dan E-Commerce.

## Menjalankan Proyek
1. `npm install`
2. Salin `.env.example` menjadi `.env.local`
3. `npm run dev` dan buka `http://localhost:3000/id`

## Mengganti Logo & Foto di `public/`
- Letakkan file logo di `public/logo/best-batch-logo.svg` atau `.png`
- Letakkan foto cabang di `public/images/branches/` dan produk di `public/images/products/`
- Lihat komentar panduan di `src/components/layout/Header.tsx` dan `src/components/home/Hero.tsx`