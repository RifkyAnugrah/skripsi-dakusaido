/**
 * Penjelasan di `lembar.ts` ditulis dengan sapaan formal. Di layar sapaannya disamakan
 * dengan halaman lain, tanpa menyentuh berkas yang juga dipakai untuk membuat PDF.
 */
export const sapaKamu = (teks: string) =>
  teks.replace(/\b(proposal|penelitian|skripsi|pegangan) Anda\b/g, "$1mu").replace(/\bAnda\b/g, "kamu");
