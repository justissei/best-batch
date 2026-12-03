/**
 * Root layout induk untuk rute di luar `[locale]` (seperti redirect di `src/app/page.tsx`).
 * Tag <html> dan <body> utama tetap dirender oleh `src/app/[locale]/layout.tsx`.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}