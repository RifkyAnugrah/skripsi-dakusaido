/** Halaman yang boleh dituju setelah masuk; selain ini diabaikan. */
const HALAMAN = ["/alur", "/isi", "/pesan", "/berkas", "/privasi"];
const KUNCI = "tujuan-setelah-masuk";

/** Hanya alamat halaman di web ini yang dikembalikan. */
export function tujuanAman(mentah: string | null): string | undefined {
  if (!mentah?.startsWith("/")) return undefined;
  try {
    const a = new URL(mentah, window.location.origin);
    if (a.origin !== window.location.origin) return undefined;
    if (a.pathname !== "/" && !HALAMAN.some((h) => a.pathname === h || a.pathname.startsWith(`${h}/`))) return undefined;
    // Sisa alamat dari Google tidak boleh terbawa.
    for (const k of ["code", "error", "error_code", "error_description"]) a.searchParams.delete(k);
    return a.pathname + a.search + a.hash;
  } catch {
    return undefined;
  }
}

/** Halaman asal dari alamat `/masuk?dari=`. */
export const tujuanDariAlamat = () => tujuanAman(new URLSearchParams(window.location.search).get("dari"));

export function simpanTujuan() {
  try {
    sessionStorage.setItem(KUNCI, tujuanDariAlamat() ?? "/alur");
  } catch {
    // Tanpa penyimpanan, setelah masuk tetap di Dashboard.
  }
}

/** Dibaca sekali setelah kembali dari Google. */
export function ambilTujuan(): string {
  try {
    const tujuan = tujuanAman(sessionStorage.getItem(KUNCI));
    sessionStorage.removeItem(KUNCI);
    return tujuan ?? "/alur";
  } catch {
    return "/alur";
  }
}
