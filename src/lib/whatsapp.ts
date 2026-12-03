import { Branch } from "@/types/branch";
import { Product } from "@/types/product";
import { formatCurrency } from "./currency";

export interface ReservationPayload {
  branch: Branch;
  customerName: string;
  date: string;
  time: string;
  guests: string;
  notes?: string;
}

/**
 * Membersihkan string nomor WhatsApp cabang untuk membentuk URL wa.me yang valid.
 * Jika nomor masih menggunakan placeholder "+62branchnumber...", tetap menyusun
 * tautan dengan format aman dan melampirkan pesan ter-encode.
 * Digunakan oleh: buildReservationWhatsAppUrl, buildProductWhatsAppUrl, buildBranchContactUrl.
 */
function createWhatsAppLink(rawPhone: string, message: string): string {
  const cleanedPhone = rawPhone.replace(/[^0-9a-zA-Z']/g, "");
  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${cleanedPhone}?text=${encodedText}`;
}

/**
 * Membangun tautan WhatsApp otomatis untuk reservasi meja pada cabang terpilih.
 * Format pesan mengikuti spesifikasi Section 06.
 * Digunakan oleh: src/components/reservation/ReservationForm.tsx
 */
export function buildReservationWhatsAppUrl(payload: ReservationPayload): string {
  const lines = [
    "Hello BEST/BATCH!",
    "",
    "I would like to make a table reservation.",
    "",
    `Branch: ${payload.branch.name}`,
    `Name: ${payload.customerName}`,
    `Date: ${payload.date}`,
    `Time: ${payload.time}`,
    `Guests: ${payload.guests}`,
  ];

  if (payload.notes && payload.notes.trim() !== "") {
    lines.push(`Notes: ${payload.notes.trim()}`);
  }

  lines.push("", "Please let me know if the reservation is available.", "", "Thank you!");

  return createWhatsAppLink(payload.branch.whatsapp, lines.join("\n"));
}

/**
 * Membangun tautan WhatsApp pemesanan produk kategori Pastry / non-ecommerce
 * yang ditujukan khusus ke nomor WhatsApp cabang pilihan pelanggan.
 * Digunakan oleh: src/components/products/ProductCard.tsx
 */
export function buildProductWhatsAppUrl(branch: Branch, product: Product): string {
  const message = [
    "Hello BEST/BATCH!",
    "",
    "I would like to order from your bakery/kitchen:",
    `Branch: ${branch.name}`,
    `Item: ${product.name} (${formatCurrency(product.price)})`,
    "",
    "Please confirm today's availability. Thank you!",
  ].join("\n");

  return createWhatsAppLink(branch.whatsapp, message);
}

/**
 * Membangun tautan WhatsApp pertanyaan umum ke cabang tertentu.
 * Digunakan oleh: src/components/branches/BranchDetails.tsx, src/app/[locale]/contact/page.tsx
 */
export function buildBranchContactUrl(branch: Branch): string {
  const message = `Hello BEST/BATCH ${branch.name}! I would like to ask a question about your store.`;
  return createWhatsAppLink(branch.whatsapp, message);
}