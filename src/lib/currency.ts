/**
 * Memformat angka nominal ke format mata uang Rupiah Indonesia (Rp135.000).
 * Diekstrak dari fungsi `fmt()` di bestbatch.html.
 * Digunakan oleh: ProductCard, Cart, Checkout, ProductPreview.
 */
export function formatCurrency(amount: number): string {
  return "Rp" + amount.toLocaleString("id-ID");
}