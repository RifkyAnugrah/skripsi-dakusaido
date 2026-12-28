import { useSyncExternalStore } from "react";
import { ALUR, SEMUA_TUGAS, type Tahap } from "./alur";

/** Centang disimpan di browser pengguna sendiri, sama seperti isian lembar. */
const KUNCI = "progres-skripsi-jtik";
export type Centang = Readonly<Record<string, true>>;
const KOSONG: Centang = {};
const pendengar = new Set<() => void>();
let kini: Centang | undefined;

function baca(): Centang {
  if (kini) return kini;
  const isi: Record<string, true> = {};
  try {
    const simpanan = JSON.parse(localStorage.getItem(KUNCI) ?? "{}");
    for (const { id } of SEMUA_TUGAS) if (simpanan?.[id] === true) isi[id] = true;
  } catch {
    // Penyimpanan diblokir atau rusak: mulai dari belum ada yang dicentang.
  }
  kini = isi;
  return kini;
}

export function ubahCentang(id: string, selesai: boolean) {
  const baru: Record<string, true> = { ...baca() };
  if (selesai) baru[id] = true;
  else delete baru[id];
  kini = baru;
  try {
    localStorage.setItem(KUNCI, JSON.stringify(baru));
  } catch {
    // Tetap bisa dipakai tanpa penyimpanan.
  }
  pendengar.forEach((f) => f());
}

/** Perubahan dari tab lain ikut tampil di tab ini. */
function dariTabLain(e: StorageEvent) {
  if (e.key !== KUNCI && e.key !== null) return;
  kini = undefined;
  pendengar.forEach((f) => f());
}

function langganan(f: () => void) {
  if (pendengar.size === 0) window.addEventListener("storage", dariTabLain);
  pendengar.add(f);
  return () => {
    pendengar.delete(f);
    if (pendengar.size === 0) window.removeEventListener("storage", dariTabLain);
  };
}

export const useCentang = (): Centang => useSyncExternalStore(langganan, baca, () => KOSONG);

export function hitungTahap(tahap: Tahap, centang: Centang) {
  const selesai = tahap.tugas.filter((t) => centang[t.id]).length;
  const jumlah = tahap.tugas.length;
  return { selesai, jumlah, persen: persen(selesai, jumlah), tuntas: selesai === jumlah };
}

export function hitungSemua(centang: Centang) {
  const selesai = SEMUA_TUGAS.filter((t) => centang[t.id]).length;
  return {
    selesai,
    jumlah: SEMUA_TUGAS.length,
    persen: persen(selesai, SEMUA_TUGAS.length),
    tahapTuntas: ALUR.filter((t) => hitungTahap(t, centang).tuntas).length,
    /** Tahap pertama yang belum tuntas; kosong bila semuanya selesai. */
    tahapKini: ALUR.find((t) => !hitungTahap(t, centang).tuntas),
  };
}

/** Dibulatkan ke bawah supaya 100% hanya tampil bila benar-benar selesai. */
const persen = (selesai: number, jumlah: number) => Math.floor((selesai / jumlah) * 100);
