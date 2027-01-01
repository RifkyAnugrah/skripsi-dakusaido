import { useSyncExternalStore } from "react";

const KUNCI = "intro-skripsi-dakusaido";

/**
 * Dijalankan di <head> sebelum halaman tampil. Pada kunjungan pertama Beranda ditutup tirai dulu
 * (`data-intro` di globals.css), supaya isinya tidak sempat terlihat sebelum intronya siap.
 */
export const SKRIP_INTRO = `try{if(location.pathname==="/"&&!localStorage.getItem("${KUNCI}"))document.documentElement.dataset.intro=""}catch(e){}`;

export const bukaTirai = () => delete document.documentElement.dataset.intro;

const pendengar = new Set<() => void>();

function dengarkan(f: () => void) {
  pendengar.add(f);
  return () => pendengar.delete(f);
}

/** Bila penyimpanan browser diblokir, intronya tidak ditampilkan supaya tidak muncul terus. */
function baca(): boolean {
  try {
    return localStorage.getItem(KUNCI) !== null;
  } catch {
    return true;
  }
}

export const useSudahIntro = () => useSyncExternalStore(dengarkan, baca, () => true);

/** Hanya mencatat. Intronya tetap tampil sampai halaman tujuannya terbuka, supaya Beranda tidak terlihat sekilas. */
export function catatIntro() {
  try {
    localStorage.setItem(KUNCI, "1");
  } catch {}
}

export function tandaiIntro() {
  catatIntro();
  for (const f of pendengar) f();
}
