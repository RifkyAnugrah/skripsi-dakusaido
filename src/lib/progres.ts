import { useSyncExternalStore } from "react";
import { ALUR, SEMUA_POS, SEMUA_TUGAS, type Dunia, type Tahap, type Tugas } from "./alur";

/**
 * Centang disimpan di browser. Bila pengguna login, `catatan` mencatat akun pemiliknya dan
 * perubahan yang belum terkirim; pengirimannya diurus `sinkron.ts`.
 */
const KUNCI = "progres-skripsi-jtik";
const KUNCI_CATATAN = "progres-skripsi-akun";
export type Centang = Readonly<Record<string, true>>;
export type Akun = { id: string; nama: string; foto: string };
export type Perubahan = { selesai: boolean; waktu: number };
export type Tertunda = Readonly<Record<string, Perubahan>>;
/** `waktu` adalah waktu perubahan terakhir tiap tugas menurut server. */
type Catatan = { akun: Akun; waktu: Readonly<Record<string, number>>; tertunda: Tertunda };
type Simpanan = { centang: Centang; catatan?: Catatan };

const KOSONG: Centang = {};
const TANPA_TERTUNDA: Tertunda = {};
const pendengar = new Set<() => void>();
let kini: Simpanan | undefined;
/** Salah bila browser menolak menyimpan; sejak itu yang di memori yang dipakai. */
let bisaSimpan = true;

function dariBrowser(): Simpanan {
  const centang: Record<string, true> = {};
  let catatan: Catatan | undefined;
  try {
    const simpanan = JSON.parse(localStorage.getItem(KUNCI) ?? "{}");
    for (const { id } of SEMUA_TUGAS) if (simpanan?.[id] === true) centang[id] = true;
    const c = JSON.parse(localStorage.getItem(KUNCI_CATATAN) ?? "null");
    if (typeof c?.akun?.id === "string") {
      catatan = { akun: c.akun, waktu: c.waktu ?? {}, tertunda: c.tertunda ?? {} };
    }
  } catch {
    // Penyimpanan diblokir atau rusak: mulai dari belum ada yang dicentang.
  }
  return { centang, catatan };
}

const baca = (): Simpanan => (kini ??= dariBrowser());

/** Dibaca ulang sebelum diubah, supaya perubahan dari tab lain tidak tertimpa. */
const bacaSegar = (): Simpanan => (bisaSimpan ? dariBrowser() : baca());

function simpan(baru: Simpanan) {
  kini = baru;
  try {
    localStorage.setItem(KUNCI, JSON.stringify(baru.centang));
    if (baru.catatan) localStorage.setItem(KUNCI_CATATAN, JSON.stringify(baru.catatan));
    else localStorage.removeItem(KUNCI_CATATAN);
  } catch {
    // Tetap bisa dipakai tanpa penyimpanan.
    bisaSimpan = false;
  }
  pendengar.forEach((f) => f());
}

let saatPerluKirim: (() => void) | undefined;
export function aturPengirim(f: () => void) {
  saatPerluKirim = f;
}

function ubah(ganti: (centang: Record<string, true>) => void) {
  const { centang: lama, catatan } = bacaSegar();
  const centang: Record<string, true> = { ...lama };
  ganti(centang);
  if (!catatan) return simpan({ centang });
  const tertunda = { ...catatan.tertunda };
  for (const { id } of SEMUA_TUGAS) {
    if (lama[id] === centang[id]) continue;
    // Selalu lebih baru dari yang sudah diketahui, walau jam perangkat ini terlambat.
    const waktu = Math.max(Date.now(), (catatan.waktu[id] ?? 0) + 1, (tertunda[id]?.waktu ?? 0) + 1);
    tertunda[id] = { selesai: centang[id] === true, waktu };
  }
  simpan({ centang, catatan: { ...catatan, tertunda } });
  saatPerluKirim?.();
}

export function ubahCentang(id: string, selesai: boolean) {
  // Yang sudah diubah sendiri tidak ikut dibatalkan.
  if (tandaan.includes(id)) tandaan = tandaan.filter((x) => x !== id);
  ubah((centang) => {
    if (selesai) centang[id] = true;
    else delete centang[id];
  });
}

/** Tugas yang baru ditandai sekaligus lewat "pilih tahapku", supaya bisa dibatalkan. */
const TANPA_TANDAAN: string[] = [];
let tandaan = TANPA_TANDAAN;

export function tandaiSemua(id: string[]) {
  ubah((centang) => {
    tandaan = id.filter((x) => !centang[x]);
    for (const x of tandaan) centang[x] = true;
  });
}

/** Hanya menghapus centang dari `tandaiSemua` terakhir; centang lain tidak disentuh. */
export function batalkanTandaan() {
  const batal = tandaan;
  tandaan = TANPA_TANDAAN;
  ubah((centang) => {
    for (const id of batal) delete centang[id];
  });
}

/** Perubahan milik akun ini yang belum terkirim. */
export function bacaTertunda(idAkun: string): Tertunda {
  const { catatan } = bacaSegar();
  return catatan?.akun.id === idAkun ? catatan.tertunda : TANPA_TERTUNDA;
}

export const bacaAkun = () => bacaSegar().catatan?.akun;

/**
 * Menyatukan isi akun dengan yang di browser. Saat pertama login, centang di browser ditambahkan
 * ke akun. Setelah itu isi akun yang dipakai, kecuali untuk tugas yang perubahannya belum terkirim.
 */
export function terapkanDariAkun(akun: Akun, isiAkun: ReadonlyMap<string, Perubahan>, terkirim: Tertunda) {
  const { centang: lama, catatan } = bacaSegar();
  const tertunda: Record<string, Perubahan> = {};
  if (!catatan) {
    for (const id of Object.keys(lama)) {
      const diAkun = isiAkun.get(id);
      if (!diAkun?.selesai) {
        tertunda[id] = { selesai: true, waktu: Math.max(Date.now(), (diAkun?.waktu ?? 0) + 1) };
      }
    }
  } else if (catatan.akun.id === akun.id) {
    for (const [id, t] of Object.entries(catatan.tertunda)) {
      if (terkirim[id]?.waktu !== t.waktu) tertunda[id] = t;
    }
  }
  // Selain itu salinannya milik akun lain (sesinya habis), jadi tidak boleh ikut masuk ke akun ini.
  const centang: Record<string, true> = {};
  const waktu: Record<string, number> = {};
  for (const { id } of SEMUA_TUGAS) {
    const diAkun = isiAkun.get(id);
    if (diAkun) waktu[id] = diAkun.waktu;
    if ((tertunda[id] ?? diAkun)?.selesai) centang[id] = true;
  }
  simpan({ centang, catatan: { akun, waktu, tertunda } });
}

/** Melepas akun dari browser ini, dengan atau tanpa meninggalkan centangnya. */
export function lepaskanAkun(centangTetapAda: boolean) {
  tandaan = TANPA_TANDAAN;
  simpan({ centang: centangTetapAda ? bacaSegar().centang : KOSONG });
}

export function tutupTandaan() {
  tandaan = TANPA_TANDAAN;
  pendengar.forEach((f) => f());
}

/** Perubahan dari tab lain ikut tampil di tab ini. */
function dariTabLain(e: StorageEvent) {
  if (e.key !== KUNCI && e.key !== KUNCI_CATATAN && e.key !== null) return;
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

export const useCentang = (): Centang => useSyncExternalStore(langganan, () => baca().centang, () => KOSONG);

/** `undefined` sebelum halaman aktif di browser, `null` bila tidak login. */
export const useAkun = () =>
  useSyncExternalStore<Akun | null | undefined>(
    langganan,
    () => baca().catatan?.akun ?? null,
    () => undefined,
  );

export const useAdaTertunda = () =>
  useSyncExternalStore(
    langganan,
    () => Object.keys(baca().catatan?.tertunda ?? TANPA_TERTUNDA).length > 0,
    () => false,
  );

/** Berlaku untuk satu tahap maupun satu pos. */
export function hitungTahap(tahap: Pick<Tahap, "tugas">, centang: Centang) {
  const selesai = tahap.tugas.filter((t) => centang[t.id]).length;
  const jumlah = tahap.tugas.length;
  return { selesai, jumlah, persen: persen(selesai, jumlah), tuntas: selesai === jumlah };
}

const UJIAN_TUTUP = ALUR.find((t) => t.kode === "tutup");

/** Setelah Ujian Tutup selesai, jadwal bimbingan tidak perlu ditampilkan lagi. */
export const sudahLulus = (centang: Centang) => !!UJIAN_TUTUP && hitungTahap(UJIAN_TUTUP, centang).tuntas;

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
