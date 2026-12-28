import { useSyncExternalStore } from "react";
import { ALUR, SEMUA_POS, SEMUA_TUGAS, type Dunia, type Tahap, type Tugas } from "./alur";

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

function simpan(baru: Centang) {
  kini = baru;
  try {
    localStorage.setItem(KUNCI, JSON.stringify(baru));
  } catch {
    // Tetap bisa dipakai tanpa penyimpanan.
  }
  pendengar.forEach((f) => f());
}

export function ubahCentang(id: string, selesai: boolean) {
  const baru: Record<string, true> = { ...baca() };
  if (selesai) baru[id] = true;
  else delete baru[id];
  // Yang sudah diubah sendiri tidak ikut dibatalkan.
  if (tandaan.includes(id)) tandaan = tandaan.filter((x) => x !== id);
  simpan(baru);
}

/** Tugas yang baru ditandai sekaligus lewat "pilih tahapku", supaya bisa dibatalkan. */
const TANPA_TANDAAN: string[] = [];
let tandaan = TANPA_TANDAAN;

export function tandaiSemua(id: string[]) {
  const lama = baca();
  tandaan = id.filter((x) => !lama[x]);
  simpan({ ...lama, ...Object.fromEntries(tandaan.map((x) => [x, true as const])) });
}

/** Hanya menghapus centang dari `tandaiSemua` terakhir; centang lain tidak disentuh. */
export function batalkanTandaan() {
  const baru: Record<string, true> = { ...baca() };
  for (const id of tandaan) delete baru[id];
  tandaan = TANPA_TANDAAN;
  simpan(baru);
}

export function tutupTandaan() {
  tandaan = TANPA_TANDAAN;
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

export const useTandaan = () => useSyncExternalStore(langganan, () => tandaan, () => TANPA_TANDAAN);

export const useCentang = (): Centang => useSyncExternalStore(langganan, baca, () => KOSONG);

/** Berlaku untuk satu tahap maupun satu pos. */
export function hitungTahap(tahap: Pick<Tahap, "tugas">, centang: Centang) {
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

/** Satu bintang mulai sepertiga tugas, dua mulai dua pertiga, tiga bila semuanya selesai. */
export function hitungBintang(tugas: Tugas[], centang: Centang): number {
  const selesai = tugas.filter((t) => centang[t.id]).length;
  return Math.floor((selesai * 3) / tugas.length);
}

/** Bintang dari semua pos di semua tahap. */
export const hitungSemuaBintang = (centang: Centang) => ({
  bintang: SEMUA_POS.reduce((n, { pos }) => n + hitungBintang(pos.tugas, centang), 0),
  maks: SEMUA_POS.length * 3,
});

export function hitungDunia(dunia: Dunia, centang: Centang) {
  return {
    ...hitungTahap(dunia, centang),
    posSelesai: dunia.pos.filter((p) => hitungTahap(p, centang).tuntas).length,
    bintang: dunia.pos.reduce((n, p) => n + hitungBintang(p.tugas, centang), 0),
    bintangMaks: dunia.pos.length * 3,
  };
}

/**
 * Pos belum tuntas yang sebaiknya dikerjakan. Dengan `setelah`, pos sesudahnya di dunia
 * yang sama didahulukan. Kosong bila semuanya selesai.
 */
export function posBerikut(centang: Centang, setelah?: string) {
  const asal = SEMUA_POS.findIndex((x) => x.pos.kode === setelah);
  const belum = SEMUA_POS.filter((x) => !hitungTahap(x.pos, centang).tuntas);
  const sedunia = belum.filter((x) => x.dunia === SEMUA_POS[asal]?.dunia);
  const sesudah = (x: (typeof SEMUA_POS)[number]) => SEMUA_POS.indexOf(x) > asal;
  return sedunia.find(sesudah) ?? sedunia[0] ?? belum.find(sesudah) ?? belum[0];
}
