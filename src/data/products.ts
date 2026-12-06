import { PaymentOption, Product, ShippingOption } from "@/types/product";

/**
 * Katalog terpusat produk BEST BATCH.
 * Mencakup 4 kategori utama sesuai spesifikasi:
 * - coffee-menu (purchaseType: "in-store" -> View Details / Visit Store)
 * - pastry (purchaseType: "whatsapp" -> Order via WhatsApp setelah pilih cabang)
 * - coffee-beans (purchaseType: "ecommerce" -> Add to Cart)
 * - merch (purchaseType: "ecommerce" -> Add to Cart)
 *
 * Sekarang menjadi data awal (seed) tabel `products` di Supabase (lihat supabase-schema.sql)
 * dan cadangan bila env Supabase belum diisi. Katalog aktif dibaca lewat `getProducts()`.
 *
 * Digunakan oleh: src/lib/products.ts
 */
export const products: Product[] = [
  // COFFEE MENU (In-Store Bar Menu)
  {
    id: "cm-01",
    name: "Signature Batch Flat White",
    category: "coffee-menu",
    description: {
      id: "Double ristretto House Blend dengan microfoam susu segar yang lembut dan manis alami.",
      en: "Double ristretto House Blend paired with velvety micro-foamed fresh milk.",
    },
    unit: { id: "Panas / Dingin · 220ml", en: "Hot / Iced · 220ml" },
    price: 42000,
    stock: 30,
    stamp: { id: "Andalan Bar", en: "Bar Signature" },
    icon: "cup",
    image: null,
    purchaseType: "in-store",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
    isBestSeller: true,
  },
  {
    id: "cm-02",
    name: "Single Origin Hand Brew V60",
    category: "coffee-menu",
    description: {
      id: "Seduhan manual presisi menggunakan biji kopi micro-lot pilihan minggu ini.",
      en: "Precision manual pour-over brewed with this week's micro-lot selection.",
    },
    unit: { id: "Panas / Dingin ala Jepang · 250ml", en: "Hot / Japanese Iced · 250ml" },
    price: 48000,
    stock: 30,
    stamp: { id: "Seduh Manual", en: "Slow Bar" },
    icon: "cup",
    image: null,
    purchaseType: "in-store",
    availableBranches: ["aloha", "sunter"],
    isActive: true,
  },
  {
    id: "cm-03",
    name: "Cold Brew Tonic Citrus",
    category: "coffee-menu",
    description: {
      id: "Ekstraksi cold brew 16 jam dipadukan dengan tonic water dan irisan jeruk segar.",
      en: "16-hour steeped cold brew layered over crisp tonic water and fresh citrus peel.",
    },
    unit: { id: "Dingin · 280ml", en: "Iced · 280ml" },
    price: 46000,
    stock: 30,
    stamp: { id: "Menu Musiman", en: "Seasonal Bar" },
    icon: "cup",
    image: null,
    purchaseType: "in-store",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
  },

  // COFFEE BEANS (E-Commerce)
  {
    id: "cf-01",
    name: "Ethiopia Yirgacheffe",
    category: "coffee-beans",
    description: {
      id: "Proses washed — aroma floral, bergamot, dengan akhir rasa teh melati yang bersih.",
      en: "Washed process — floral, bergamot, jasmine tea finish.",
    },
    unit: { id: "Sangrai filter · 250g", en: "Filter roast · 250g" },
    price: 135000,
    stock: 50,
    stamp: { id: "Lot 014 · Etiopia", en: "Lot 014 · Ethiopia" },
    icon: "cup",
    image: null,
    purchaseType: "ecommerce",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
    isBestSeller: true,
  },
  {
    id: "cf-02",
    name: "Sumatra Mandheling",
    category: "coffee-beans",
    description: {
      id: "Body tebal — cokelat hitam, kayu cedar, dan tingkat keasaman rendah.",
      en: "Full-bodied — dark chocolate, cedar, low acidity.",
    },
    unit: { id: "Sangrai espresso · 250g", en: "Espresso roast · 250g" },
    price: 120000,
    stock: 50,
    stamp: { id: "Lot 021 · Sumatra", en: "Lot 021 · Sumatra" },
    icon: "cup",
    image: null,
    purchaseType: "ecommerce",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
  },
  {
    id: "cf-03",
    name: "Toraja Sapan Micro-lot",
    category: "coffee-beans",
    description: {
      id: "Lot terbatas — gula aren, buah berbiji (stone fruit), dan aftertaste bersih.",
      en: "Small-lot — brown sugar, stone fruit, clean cup.",
    },
    unit: { id: "Sangrai filter · 200g", en: "Filter roast · 200g" },
    price: 158000,
    stock: 50,
    stamp: { id: "Lot 009 · Mikro-lot", en: "Lot 009 · Micro-lot" },
    icon: "cup",
    image: null,
    purchaseType: "ecommerce",
    availableBranches: ["golf-island", "sunter"],
    isActive: true,
    isBestSeller: true,
  },
  {
    id: "cf-04",
    name: "House Blend Signature",
    category: "coffee-beans",
    description: {
      id: "Racikan house blend seimbang yang dirancang khusus untuk sajian kopi berbasis susu.",
      en: "Balanced house blend built for milk-based drinks.",
    },
    unit: { id: "Sangrai espresso · 1kg", en: "Espresso roast · 1kg" },
    price: 280000,
    stock: 50,
    stamp: { id: "Lot 044 · Racikan Rumah", en: "Lot 044 · House" },
    icon: "cup",
    image: null,
    purchaseType: "ecommerce",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
  },

  // PASTRIES & BAKED GOODS (WhatsApp Pre-Order / Same-Day per Branch)
  {
    id: "ps-01",
    name: "Basque Burnt Cheesecake",
    category: "pastry",
    description: {
      id: "Permukaan karamel panggang dengan bagian tengah custard lembut tanpa kulit bawah.",
      en: "Torched top, custard centre, no crust.",
    },
    unit: { id: "Potong · dipanggang setiap hari", en: "Slice · baked daily" },
    price: 48000,
    stock: 30,
    stamp: { id: "Dipanggang Hari Ini", en: "Baked Today" },
    icon: "pastry",
    image: null,
    purchaseType: "whatsapp",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
    isBestSeller: true,
  },
  {
    id: "ps-02",
    name: "Signature Butter Croissant",
    category: "pastry",
    description: {
      id: "Adonan laminasi 27 lapis dengan 84% mentega fermentasi premium.",
      en: "27-layer laminated dough, 84% butter.",
    },
    unit: { id: "Utuh · dipanggang setiap hari", en: "Whole · baked daily" },
    price: 38000,
    stock: 30,
    stamp: { id: "Dipanggang Hari Ini", en: "Baked Today" },
    icon: "pastry",
    image: null,
    purchaseType: "whatsapp",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
    isBestSeller: true,
  },
  {
    id: "ps-03",
    name: "Matcha Chiffon Cake",
    category: "pastry",
    description: {
      id: "Uji matcha asli dengan remah kue seringan awan dan lapisan glasir tipis.",
      en: "Uji matcha, cloud-light crumb, light glaze.",
    },
    unit: { id: "Potong · dipanggang setiap hari", en: "Slice · baked daily" },
    price: 42000,
    stock: 30,
    stamp: { id: "Dipanggang Hari Ini", en: "Baked Today" },
    icon: "pastry",
    image: null,
    purchaseType: "whatsapp",
    availableBranches: ["golf-island", "sunter"],
    isActive: true,
  },
  {
    id: "ps-04",
    name: "Almond Pain au Chocolat",
    category: "pastry",
    description: {
      id: "Batang cokelat hitam dengan taburan irisan almon panggang renyah.",
      en: "Dark chocolate batons, toasted almond flake.",
    },
    unit: { id: "Utuh · dipanggang setiap hari", en: "Whole · baked daily" },
    price: 42000,
    stock: 30,
    stamp: { id: "Dipanggang Hari Ini", en: "Baked Today" },
    icon: "pastry",
    image: null,
    purchaseType: "whatsapp",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
  },

  // MERCHANDISE & BREW TOOLS (E-Commerce)
  {
    id: "tl-01",
    name: "V60 Pour-Over Set",
    category: "merch",
    description: {
      id: "Dripper keramik, server kaca, dan 40 lembar kertas filter.",
      en: "Dripper, server and 40 filter papers.",
    },
    unit: { id: "Set", en: "Set" },
    price: 265000,
    stock: 50,
    stamp: { id: "Merchandise BB", en: "BB Merchandise" },
    icon: "tool",
    image: null,
    purchaseType: "ecommerce",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
  },
  {
    id: "tl-02",
    name: "Precision Coffee Scale",
    category: "merch",
    description: {
      id: "Akurasi 0.1g lengkap dengan pengatur waktu seduh terintegrasi.",
      en: "0.1g accuracy with built-in brew timer.",
    },
    unit: { id: "Buah", en: "Unit" },
    price: 385000,
    stock: 50,
    stamp: { id: "Merchandise BB", en: "BB Merchandise" },
    icon: "tool",
    image: null,
    purchaseType: "ecommerce",
    availableBranches: ["sunter"],
    isActive: true,
  },
  {
    id: "mc-01",
    name: "Best Batch Canvas Tote",
    category: "merch",
    description: {
      id: "Tas kanvas katun tebal 12oz dengan sablon tipografi BEST\\BATCH.",
      en: "12oz heavyweight cotton canvas.",
    },
    unit: { id: "Satu ukuran", en: "One size" },
    price: 95000,
    stock: 50,
    stamp: { id: "Terbatas", en: "Limited" },
    icon: "bag",
    image: null,
    purchaseType: "ecommerce",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
    isBestSeller: true,
  },
  {
    id: "mc-02",
    name: "Ceramic Batch Mug 300ml",
    category: "merch",
    description: {
      id: "Cangkir keramik glasir dengan stempel nomor batch individual.",
      en: "Stamped batch-number glaze finish.",
    },
    unit: { id: "Buah", en: "Unit" },
    price: 88000,
    stock: 50,
    stamp: { id: "Terbatas", en: "Limited" },
    icon: "bag",
    image: null,
    purchaseType: "ecommerce",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
  },
  {
    id: "mc-04",
    name: "Roastery Cap",
    category: "merch",
    description: {
      id: "Topi 6-panel terstruktur dengan bordir tanda batch.",
      en: "Structured 6-panel, embroidered batch mark.",
    },
    unit: { id: "Satu ukuran", en: "One size" },
    price: 120000,
    stock: 50,
    stamp: { id: "Terbatas", en: "Limited" },
    icon: "bag",
    image: null,
    purchaseType: "ecommerce",
    availableBranches: ["aloha", "golf-island", "sunter"],
    isActive: true,
  },
];

/**
 * Opsi metode pengiriman checkout (dipertahankan dari bestbatch.html).
 * Digunakan oleh: src/app/[locale]/shop/checkout/page.tsx
 */
export const shippingOptions: ShippingOption[] = [
  { id: "reg", label: { id: "JNE Reguler (3–4 hari)", en: "JNE Regular (3–4 days)" }, cost: 15000 },
  { id: "best", label: { id: "SiCepat BEST (1–2 hari)", en: "SiCepat BEST (1–2 days)" }, cost: 22000 },
  { id: "same", label: { id: "Same-Day Jakarta & PIK", en: "Same-Day Jakarta & PIK" }, cost: 28000 },
];

/**
 * Opsi metode pembayaran checkout beserta biaya layanan (dipertahankan dari bestbatch.html).
 * Digunakan oleh: src/lib/cart.ts, src/app/[locale]/shop/checkout/page.tsx
 */
export const paymentOptions: PaymentOption[] = [
  { id: "cc", name: { id: "Kartu Kredit / Debit", en: "Credit / Debit Card" }, desc: "Visa, Mastercard, JCB", type: "percent", rate: 0.029, flat: 2500 },
  { id: "va", name: { id: "Virtual Account", en: "Virtual Account" }, desc: "BCA, Mandiri, BNI, BRI", type: "flat", flat: 3000 },
  { id: "ewallet", name: { id: "E-Wallet", en: "E-Wallet" }, desc: "OVO, DANA, LinkAja, ShopeePay", type: "percent", rate: 0.02, flat: 0 },
  { id: "qris", name: { id: "QRIS", en: "QRIS" }, desc: "Scan dengan aplikasi e-wallet / m-banking", type: "percent", rate: 0.007, flat: 0 },
  { id: "retail", name: { id: "Gerai Retail", en: "Retail Outlet" }, desc: "Indomaret, Alfamart", type: "flat", flat: 2000 },
];
