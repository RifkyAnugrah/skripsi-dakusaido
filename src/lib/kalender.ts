import { BULAN } from "./data";

export type Semester = {
  nama: string;
  /** Hari pertama bisa bimbingan. Format 2027-01-03, menurut waktu Makassar. */
  mulai: string;
  /** Batas lulus, yaitu batas akhir semester di kalender akademik. */
  batas: string;
  /** Lanjutan kalimat "Paling telat 30 hari lagi untuk ..." di kartu target. Empat tahun dihitung untuk angkatan 2023. */
  tujuan: string;
  /** Hari terakhir mengubah KRS (PRS). Skripsi harus sudah tercantum di KRS semester ini. */
  krsTerakhir: string;
  /** Yang harus dibayar bila belum lulus sampai `batas`. */
  uktBerikutnya: { semester: string; dari: string; sampai: string };
};

/**
 * Tanggal dari Kalender Akademik UNM 2027, kecuali `mulai` yang tidak tercantum di sana.
 * Semester baru cukup ditambahkan di akhir; yang tampil adalah semester pertama yang belum lewat.
 */
export const SEMESTER: [Semester, ...Semester[]] = [
  {
    nama: "Semester genap 2026/2027",
    mulai: "2027-01-03",
    batas: "2027-08-06",
    tujuan: "lulus 4 tahun tepat waktu",
    krsTerakhir: "2027-01-29",
    uktBerikutnya: { semester: "semester ganjil 2027/2028", dari: "2027-07-01", sampai: "2027-07-16" },
  },
];

/** Libur kampus yang tidak ada, atau rentangnya berbeda, di Google Kalender. */
const LIBUR_KAMPUS = [{ nama: "Tahun Baru 2027", dari: "2026-12-31", sampai: "2027-01-02" }];

export const MILIDETIK_SEHARI = 24 * 60 * 60 * 1000;
const WITA = 8 * 60 * 60 * 1000;
export const MENIT_SEHARI = 24 * 60;

/** Nomor hari, supaya selisih dua tanggal cukup dikurangkan. */
export const nomorHari = (tanggal: string) => Date.parse(tanggal) / MILIDETIK_SEHARI;
/** Kebalikannya: nomor hari menjadi 2027-08-06. */
export const tanggalIso = (hari: number) => new Date(hari * MILIDETIK_SEHARI).toISOString().slice(0, 10);

/** Menit dan hari ini di Makassar, walau perangkat pengguna memakai zona waktu lain. */
export const menitIni = () => Math.floor((Date.now() + WITA) / 60_000);
export const hariIni = () => Math.floor(menitIni() / MENIT_SEHARI);

const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export function bagianTanggal(hari: number) {
  const t = new Date(hari * MILIDETIK_SEHARI);
  return {
    /** 0 untuk Minggu sampai 6 untuk Sabtu. */
    urutHari: t.getUTCDay(),
    namaHari: NAMA_HARI[t.getUTCDay()],
    tanggal: t.getUTCDate(),
    bulan: BULAN[t.getUTCMonth()],
    tahun: t.getUTCFullYear(),
  };
}

/** 2027-08-06 menjadi 6 Agustus 2027. */
export function tanggalPanjang(tanggal: string | number): string {
  const t = bagianTanggal(typeof tanggal === "string" ? nomorHari(tanggal) : tanggal);
  return `${t.tanggal} ${t.bulan} ${t.tahun}`;
}

/** 6 Agu. */
export function tanggalSingkat(hari: number): string {
  const { tanggal, bulan } = bagianTanggal(hari);
  return `${tanggal} ${bulan.slice(0, 3)}`;
}

/** Jumat, 6 Agustus 2027. */
export const tanggalBerhari = (hari: number) => `${bagianTanggal(hari).namaHari}, ${tanggalPanjang(hari)}`;

/** Nomor hari pertama dan terakhir; keduanya ikut dihitung. */
export type Rentang = { awal: number; akhir: number };

/** 1–16 Juli 2027, atau 31 Desember 2026 – 2 Januari 2027. */
export function tanggalRentang({ awal, akhir }: Rentang): string {
  const [a, b] = [bagianTanggal(awal), bagianTanggal(akhir)];
  if (awal === akhir) return tanggalPanjang(awal);
  if (a.tahun !== b.tahun) return `${tanggalPanjang(awal)} – ${tanggalPanjang(akhir)}`;
  if (a.bulan !== b.bulan) return `${a.tanggal} ${a.bulan} – ${tanggalPanjang(akhir)}`;
  return `${a.tanggal}–${tanggalPanjang(akhir)}`;
}

/* ---------- Libur dan hari bimbingan ---------- */

/** Satu hari libur; daftarnya urut dari yang terdekat. `hari` adalah nomor hari. */
export type Libur = { hari: number; nama: string };

/** Pada tanggal yang sama, libur kampus menggantikan yang dari Google. */
export function denganLiburKampus(google: Libur[]): Libur[] {
  const semua = new Map(google.map((l) => [l.hari, l.nama]));
  for (const { nama, dari, sampai } of LIBUR_KAMPUS) {
    for (let h = nomorHari(dari); h <= nomorHari(sampai); h++) semua.set(h, nama);
  }
  return [...semua].map(([hari, nama]) => ({ hari, nama })).sort((a, b) => a.hari - b.hari);
}

/** `tutup` berarti akhir pekan biasa. */
export type Kondisi = "bisa" | "libur" | "tutup";

export function kondisiHari(libur: Libur[], hari: number): Kondisi {
  const adaLibur = (h: number) => libur.some((l) => l.hari === h);
  if (adaLibur(hari)) return "libur";
  const { urutHari } = bagianTanggal(hari);
  const hariKerja = urutHari >= 1 && urutHari <= 5;
  if (hariKerja || SEMESTER.some((s) => nomorHari(s.mulai) === hari)) return "bisa";
  // Akhir pekan yang diapit hari libur dihitung satu liburan panjang.
  const jumat = hari - (urutHari === 6 ? 1 : 2);
  return adaLibur(jumat) && adaLibur(jumat + 3) ? "libur" : "tutup";
}

/** Hari pertama setelah `hari` yang bisa dipakai bimbingan. */
export function hariBimbingan(libur: Libur[], hari: number): number {
  let h = hari + 1;
  while (kondisiHari(libur, h) !== "bisa") h++;
  return h;
}

/** Besok, Rabu, 6 Januari 2027; atau hari Senin, 8 Februari 2027. */
export function sebutBimbingan(libur: Libur[], hari: number): [string, string] {
  const nanti = hariBimbingan(libur, hari);
  return [nanti === hari + 1 ? "besok," : "hari", tanggalBerhari(nanti)];
}

export function kabarBimbingan(libur: Libur[], hari: number): string {
  if (kondisiHari(libur, hari) !== "bisa") return `Bimbingan lagi ${sebutBimbingan(libur, hari).join(" ")}`;
  return kondisiHari(libur, hari + 1) === "bisa" ? "Hari ini dan besok bisa bimbingan" : "Hari ini bisa bimbingan";
}

/** Liburan yang sedang berjalan pada `hari`, atau yang terdekat sesudahnya. */
export function liburanBerikut(libur: Libur[], hari: number): (Rentang & { nama: string }) | undefined {
  const pertama = libur.find((l) => l.hari >= hari);
  if (!pertama) return undefined;
  let [awal, akhir] = [pertama.hari, pertama.hari];
  while (kondisiHari(libur, awal - 1) === "libur") awal--;
  while (kondisiHari(libur, akhir + 1) === "libur") akhir++;
  return { awal, akhir, nama: namaLiburan(libur.filter((l) => l.hari >= awal && l.hari <= akhir)) };
}

const BELUM_PASTI = " (belum pasti)";

/** Cuti bersama tidak disebut bila ada hari rayanya. */
export function namaLiburan(libur: Libur[]): string {
  const semua = [...new Set(libur.map((l) => l.nama))];
  const kembar = (n: string) => n.endsWith(BELUM_PASTI) && semua.includes(n.slice(0, -BELUM_PASTI.length));
  const hariRaya = semua.filter((n) => !n.startsWith("Cuti Bersama") && !kembar(n));
  return (hariRaya.length > 0 ? hariRaya : semua).join(" dan ");
}

/* ---------- Semester ---------- */

export const semesterKini = (hari: number): Semester =>
  SEMESTER.find((s) => hari <= nomorHari(s.batas)) ?? SEMESTER[SEMESTER.length - 1];

export function kabarSemester({ mulai, batas }: Semester, hari: number): string {
  const [keMulai, keBatas] = [nomorHari(mulai) - hari, nomorHari(batas) - hari];
  if (keMulai > 0) return `Mulai ${lagi(keMulai)}`;
  if (keBatas > 0) return `Batas lulus ${lagi(keBatas)}`;
  return keBatas === 0 ? "Hari ini batas lulus" : "Batas lulus sudah lewat";
}

export const lagi = (hari: number) => (hari === 1 ? "besok" : `${hari} hari lagi`);
