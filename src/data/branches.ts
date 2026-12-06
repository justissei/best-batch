import { Branch, ReviewItem } from "@/types/branch";

/**
 * Daftar 3 cabang resmi BEST BATCH beserta tautan Google Maps dan placeholder nomor WhatsApp.
 * Sumber data untuk: BranchSelector, BranchCard, BranchDetails, ReservationForm, ProductCard.
 *
 * CATATAN PENGEMBANGAN:
 * Ganti nilai `whatsapp` dari placeholder "+62branchnumber..." menjadi format internasional
 * tanpa spasi atau tanda baca (contoh: "6281234567890") saat nomor resmi cabang siap digunakan.
 */
export const branches: Branch[] = [
  {
    id: "aloha",
    name: "Aloha PIK 2",
    slug: "aloha-pik-2",
    address: "Aloha Pasir Putih PIK 2, Jl. Laksamana Yos Sudarso, Kosambi, Kabupaten Tangerang, Banten",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Aloha+PIK+2+Tangerang",
    whatsapp: "+62branchnumber'aloha'",
    openingHours: "07.00 – 22.00 WIB",
    hoursDetail: {
      id: ["Senin – Jumat: 07.00 – 21.00 WIB", "Sabtu – Minggu: 07.00 – 22.00 WIB"],
      en: ["Monday – Friday: 07:00 – 21:00", "Saturday – Sunday: 07:00 – 22:00"],
    },
    note: {
      id: "Area duduk tepi pantai dengan pilihan pastry hangat setiap pagi.",
      en: "Beachfront seating area with warm morning pastry batches.",
    },
    facilities: {
      id: ["Tempat Duduk Tepi Pantai", "Slow Bar Seduh Manual", "Wi-Fi & Stopkontak", "Konter Bawa Pulang"],
      en: ["Outdoor Beachfront Seating", "Slow Bar Pour-Over", "Wi-Fi & Power Outlets", "Takeaway Counter"],
    },
    image: "/images/branches/aloha-pik-2.jpg",
  },
  {
    id: "golf-island",
    name: "Golf Island PIK 2",
    slug: "golf-island-pik-2",
    address: "Rukan Beach Boulevard, Golf Island PIK, Kamal Muara, Penjaringan, Jakarta Utara",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Golf+Island+PIK+2+Jakarta+Utara",
    whatsapp: "+62branchnumber'golf island'",
    openingHours: "07.00 – 21.00 WIB",
    hoursDetail: {
      id: ["Senin – Minggu: 07.00 – 21.00 WIB"],
      en: ["Monday – Sunday: 07:00 – 21:00"],
    },
    note: {
      id: "Dapur pastry tutup 30 menit sebelum jam operasional berakhir.",
      en: "Our pastry kitchen closes 30 minutes before closing time.",
    },
    facilities: {
      id: ["Etalase Pastry Artisan", "Ruang Makan Ber-AC", "Meja Rapat Privat", "Area Parkir"],
      en: ["Artisan Bakery Showcase", "Indoor AC Dining", "Private Meeting Table", "Parking Area"],
    },
    image: "/images/branches/golf-island-pik-2.jpg",
  },
  {
    id: "sunter",
    name: "Sunter",
    slug: "sunter",
    address: "Jl. Danau Sunter Utara, Sunter Agung, Tanjung Priok, Jakarta Utara",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Danau+Sunter+Utara+Jakarta+Utara",
    whatsapp: "+62branchnumber'sunter'",
    openingHours: "07.00 – 21.00 WIB",
    hoursDetail: {
      id: ["Senin – Jumat: 07.00 – 21.00 WIB", "Sabtu – Minggu: 08.00 – 21.00 WIB"],
      en: ["Monday – Friday: 07:00 – 21:00", "Saturday – Sunday: 08:00 – 21:00"],
    },
    note: {
      id: "Dilengkapi jendela pengamatan ruang sangrai dan dinding retail biji kopi.",
      en: "Features roastery viewing window and full retail bean wall.",
    },
    facilities: {
      id: ["Jendela Ruang Sangrai", "Retail Biji Kopi & Merchandise", "Dalam Ruang & Semi-Terbuka", "Wi-Fi Gratis"],
      en: ["Roastery Viewing", "Full Retail Bean & Merchandise", "Indoor & Semi-Outdoor", "Free Wi-Fi"],
    },
    image: "/images/branches/sunter.jpg",
  },
];

/**
 * Mengambil detail cabang berdasarkan ID atau slug.
 * Digunakan oleh: BranchDetails, ReservationForm, whatsapp.ts
 */
export function getBranchByIdOrSlug(identifier: string): Branch | undefined {
  return branches.find((b) => b.id === identifier || b.slug === identifier);
}

/**
 * Data ulasan pelanggan awal (dapat dikelola admin / dihubungkan ke Google Reviews).
 * Digunakan oleh: src/lib/reviews.ts (fallback & digabung dengan ulasan dari Supabase)
 */
export const initialReviews: ReviewItem[] = [
  {
    id: "rev-01",
    customerName: "Nadya Wijaya",
    branchId: "aloha",
    rating: 5,
    comment: {
      id: "Croissant-nya renyah berlapis dan Ethiopia Yirgacheffe filter-nya bersih sekali rasanya. Suasana sore di Aloha PIK 2 juara.",
      en: "Flaky multi-layered croissant paired with a super clean Ethiopia Yirgacheffe pour-over. Sunset vibes at Aloha PIK 2 are unmatched.",
    },
    date: "2026-11-18",
  },
  {
    id: "rev-02",
    customerName: "Kevin Pratama",
    branchId: "golf-island",
    rating: 5,
    comment: {
      id: "Basque Burnt Cheesecake terbaik yang pernah saya coba di PIK. Tekstur tengahnya lumer dan tidak terlalu manis.",
      en: "Best Basque Burnt Cheesecake in PIK. Creamy custard center and perfectly balanced sweetness.",
    },
    date: "2026-11-24",
  },
  {
    id: "rev-03",
    customerName: "Rendra Saputra",
    branchId: "sunter",
    rating: 5,
    comment: {
      id: "Selalu beli biji kopi House Blend Signature dan Toraja Sapan di cabang Sunter. Tanggal sangrainya selalu baru setiap minggu.",
      en: "Always restocking House Blend Signature and Toraja Sapan beans at Sunter. Roast dates are consistently fresh every week.",
    },
    date: "2026-11-29",
  },
];