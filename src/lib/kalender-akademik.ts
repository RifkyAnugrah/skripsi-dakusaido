import { BULAN } from "./data";
import {
  bagianTanggal,
  MILIDETIK_SEHARI,
  namaLiburan,
  nomorHari,
  tanggalIso,
  tanggalRentang,
  type Libur,
  type Rentang,
} from "./kalender";
import { logoLibur, type NamaLogo } from "./logo-kalender";

/**
 * Isi Kalender Akademik UNM 2027. Tanggal ditulis 2027-01-04; bila sumbernya hanya menyebut bulan, 2027-01.
 * Batas lulus dan jadwal UKT di kartu semester diatur terpisah, di `SEMESTER` pada `kalender.ts`.
 */
export type Kegiatan = {
  nama: string;
  logo: NamaLogo;
  dari: string;
  sampai?: string;
  /** Nama pendeknya; kegiatan ini tampil besar di atas dan barnya lebih tua. */
  penting?: string;
  /** Angkanya kurang jelas di gambar sumber. Hapus setelah dicocokkan dengan aslinya. */
  buram?: true;
};

export const JENIS_KEGIATAN = {
  registrasi: "Registrasi",
  kuliah: "Perkuliahan",
  ujian: "Ujian dan nilai",
  libur: "Hari libur",
  praktik: "Praktik dan magang",
  kampus: "Penerimaan dan acara kampus",
};
export type JenisKegiatan = keyof typeof JENIS_KEGIATAN;

export type SemesterAkademik = {
  kode: string;
  nama: string;
  singkat: string;
  tahun: string;
  /** Hari liburnya tidak ditulis di sini; lihat `liburSemester`. */
  kelompok: Partial<Record<Exclude<JenisKegiatan, "libur">, Kegiatan[]>>;
};

export const TAHUN_KALENDER = 2027;

export const SUMBER_KALENDER =
  "Lampiran Keputusan Rektor UNM Nomor 1445/DST/UN36/HK/2026, dari unggahan Fakultas Teknik UNM.";

const PRAKTIK = "PPL/PLP, PI, Magang, PKL, KKN, dan/atau KKL";
const JENJANG = "jenjang Diploma, Sarjana, dan Pascasarjana 2027/2028";
const BAYAR = "Pembayaran Uang Kuliah Tunggal (UKT) dan/atau Biaya Penyelenggaraan Pendidikan (BPP)";
const RUANG = "Penyiapan administrasi perkuliahan dan kelengkapan ruang kuliah";
const PINDAHAN = "Pendaftaran mahasiswa pindahan dan/atau studi lanjut/RPL";
const EVALUASI = "Evaluasi hasil studi dan/atau masa studi mahasiswa";

export const KALENDER_AKADEMIK: SemesterAkademik[] = [
  {
    kode: "genap",
    nama: "Semester genap 2026/2027",
    singkat: "Genap",
    tahun: "2026/2027",
    kelompok: {
      registrasi: [
        { nama: "Konsultasi Penasihat Akademik", logo: "konsultasi", dari: "2027-01", sampai: "2027-08" },
        { nama: PINDAHAN, logo: "pindah", dari: "2027-01-04", sampai: "2027-01-12" },
        { nama: BAYAR, logo: "bayar", dari: "2027-01-04", sampai: "2027-01-15", penting: "Bayar UKT" },
        { nama: "Pengisian Kartu Rencana Studi (KRS)", logo: "krs", dari: "2027-01-04", sampai: "2027-01-20", penting: "Isi KRS" },
        { nama: "Pengurusan cuti akademik", logo: "cuti", dari: "2027-01-04", sampai: "2027-01-29" },
        { nama: "Perubahan Rencana Studi (PRS)", logo: "ubah", dari: "2027-01-18", sampai: "2027-01-29", buram: true },
      ],
      kuliah: [
        { nama: "Penyusunan dan pengumuman jadwal perkuliahan", logo: "jadwal", dari: "2027-01-04", sampai: "2027-01-08" },
        { nama: RUANG, logo: "ruang", dari: "2027-01-11", sampai: "2027-01-15" },
        { nama: "Kuliah bagian pertama", logo: "papan", dari: "2027-01-18", sampai: "2027-03-19" },
        { nama: "Penerbitan daftar hadir perkuliahan", logo: "hadir", dari: "2027-01-20", sampai: "2027-01-30" },
        { nama: "Kuliah bagian kedua", logo: "buku", dari: "2027-03-22", sampai: "2027-05-14" },
        { nama: "Batas akhir semester genap 2026/2027", logo: "batas", dari: "2027-08-06", penting: "Batas lulus" },
      ],
      ujian: [
        { nama: "Ujian Tengah Semester", logo: "tengah", dari: "2027-03-16", sampai: "2027-03-19" },
        { nama: "Ujian Akhir Semester", logo: "akhir", dari: "2027-05-10", sampai: "2027-05-28" },
        { nama: "Penginputan nilai akhir semester", logo: "ketik", dari: "2027-05-10", sampai: "2027-05-31" },
        { nama: "Masa sanggah nilai mata kuliah", logo: "sanggah", dari: "2027-05-12", sampai: "2027-05-31" },
        { nama: EVALUASI, logo: "telaah", dari: "2027-06-03", sampai: "2027-06-07" },
      ],
      praktik: [
        { nama: `Pelaksanaan ${PRAKTIK}`, logo: "tas", dari: "2027-01", sampai: "2027-07" },
        { nama: `Pendaftaran ${PRAKTIK}`, logo: "formulir", dari: "2027-01-04", sampai: "2027-01-29" },
        { nama: "Rekognisi Kegiatan Kampus Berdampak", logo: "medali", dari: "2027-05-10", sampai: "2027-05-31" },
      ],
      kampus: [
        { nama: `Penerimaan mahasiswa baru ${JENJANG}`, logo: "orangBaru", dari: "2027-01", sampai: "2027-07" },
        { nama: "Pendaftaran dan pelaksanaan wisuda", logo: "toga", dari: "2027-01", sampai: "2027-08" },
        { nama: "Penerimaan mahasiswa baru Program Profesi semester ganjil 2027/2028", logo: "tandaPengenal", dari: "2027-04", sampai: "2027-07" },
      ],
    },
  },
  {
    kode: "antara",
    nama: "Semester antara 2027",
    singkat: "Antara",
    tahun: "2027",
    kelompok: {
      registrasi: [
        { nama: "Pendaftaran dan pembayaran biaya kuliah", logo: "bayar", dari: "2027-06-02", sampai: "2027-06-04", penting: "Daftar dan bayar" },
        { nama: "Pengisian KRS dan konsultasi Penasihat Akademik", logo: "krs", dari: "2027-06-02", sampai: "2027-06-07", penting: "Isi KRS" },
      ],
      kuliah: [
        { nama: "Pengumuman jadwal dan penerbitan daftar hadir perkuliahan", logo: "jadwal", dari: "2027-06-07", sampai: "2027-06-09" },
        { nama: "Pelaksanaan perkuliahan", logo: "papan", dari: "2027-06-10", sampai: "2027-07-30", penting: "Kuliah" },
      ],
      ujian: [
        { nama: "Ujian akhir semester antara", logo: "akhir", dari: "2027-07-26", sampai: "2027-07-30" },
        { nama: "Penginputan nilai akhir semester", logo: "ketik", dari: "2027-07-27", sampai: "2027-07-30" },
        { nama: "Masa sanggah nilai akhir semester", logo: "sanggah", dari: "2027-07-28", sampai: "2027-08-02" },
      ],
    },
  },
  {
    kode: "ganjil",
    nama: "Semester ganjil 2027/2028",
    singkat: "Ganjil",
    tahun: "2027/2028",
    kelompok: {
      registrasi: [
        { nama: "Konsultasi Penasihat Akademik", logo: "konsultasi", dari: "2027-07", sampai: "2028-01" },
        { nama: PINDAHAN, logo: "pindah", dari: "2027-07-01", sampai: "2027-07-09" },
        { nama: BAYAR, logo: "bayar", dari: "2027-07-01", sampai: "2027-07-16", penting: "Bayar UKT" },
        { nama: "Pengisian Kartu Rencana Studi (KRS)", logo: "krs", dari: "2027-07-01", sampai: "2027-08-06", penting: "Isi KRS" },
        { nama: "Pengurusan cuti akademik", logo: "cuti", dari: "2027-07-01", sampai: "2027-09-03" },
        { nama: "Perubahan Rencana Studi (PRS)", logo: "ubah", dari: "2027-08-16", sampai: "2027-08-27" },
      ],
      kuliah: [
        { nama: "Penyusunan dan pengumuman jadwal perkuliahan", logo: "jadwal", dari: "2027-07-01", sampai: "2027-07-09" },
        { nama: RUANG, logo: "ruang", dari: "2027-07-16", sampai: "2027-08-13" },
        { nama: "Penerbitan daftar hadir perkuliahan", logo: "hadir", dari: "2027-08-06", sampai: "2027-08-27" },
        { nama: "Kuliah bagian pertama", logo: "papan", dari: "2027-08-16", sampai: "2027-10-08" },
        { nama: "Kuliah bagian kedua", logo: "buku", dari: "2027-10-11", sampai: "2027-12-03" },
        { nama: "Batas akhir semester ganjil 2027/2028", logo: "batas", dari: "2028-01-07", penting: "Batas lulus" },
      ],
      ujian: [
        { nama: "Ujian Tengah Semester", logo: "tengah", dari: "2027-10-04", sampai: "2027-10-08" },
        { nama: "Ujian Akhir Semester", logo: "akhir", dari: "2027-11-29", sampai: "2027-12-03" },
        { nama: "Penginputan nilai akhir semester", logo: "ketik", dari: "2027-12-10", sampai: "2027-12-24", buram: true },
        { nama: "Masa sanggah nilai mata kuliah", logo: "sanggah", dari: "2027-12-10", sampai: "2027-12-24" },
        { nama: EVALUASI, logo: "telaah", dari: "2027-12-20", sampai: "2028-01-08", buram: true },
      ],
      praktik: [
        { nama: `Pendaftaran ${PRAKTIK}`, logo: "formulir", dari: "2027-07-01", sampai: "2027-08-06" },
        { nama: `Pelaksanaan ${PRAKTIK}`, logo: "tas", dari: "2027-08", sampai: "2027-12" },
        { nama: "Rekognisi Kegiatan Kampus Berdampak", logo: "medali", dari: "2027-11-29", sampai: "2027-12-24" },
      ],
      kampus: [
        { nama: `Penerimaan mahasiswa baru ${JENJANG}`, logo: "orangBaru", dari: "2027-08" },
        { nama: "Pendaftaran dan pelaksanaan wisuda", logo: "toga", dari: "2027-08", sampai: "2028-01" },
        { nama: "Upacara Dies Natalis UNM ke-66", logo: "kue", dari: "2027-08-01" },
        { nama: `Upacara penyambutan mahasiswa baru ${JENJANG}`, logo: "pengeras", dari: "2027-08-09", sampai: "2027-08-13" },
        { nama: "Penerimaan mahasiswa baru Program Profesi semester genap 2027/2028", logo: "tandaPengenal", dari: "2027-10", sampai: "2028-01" },
      ],
    },
  },
];

/* ---------- Tanggal ---------- */

const hanyaBulan = ({ dari }: Kegiatan) => dari.length === 7;

/** Tanggal 1 sebulan sesudahnya, sebagai nomor hari. */
function bulanBerikut(hari: number): number {
  const { tahun, bulan } = bagianTanggal(hari);
  return Date.UTC(tahun, BULAN.indexOf(bulan) + 1, 1) / MILIDETIK_SEHARI;
}

/** Yang hanya menyebut bulan dihitung dari tanggal 1 sampai akhir bulannya. */
export function rentangKegiatan(k: Kegiatan): Rentang {
  const akhir = nomorHari(k.sampai ?? k.dari);
  return { awal: nomorHari(k.dari), akhir: hanyaBulan(k) ? bulanBerikut(akhir) - 1 : akhir };
}

/** 4–8 Januari 2027, Januari – Agustus 2027, atau Juli 2027 – Januari 2028. */
export function waktuKegiatan(k: Kegiatan): string {
  if (!hanyaBulan(k)) return tanggalRentang(rentangKegiatan(k));
  const { awal, akhir } = rentangKegiatan(k);
  const [a, b] = [bagianTanggal(awal), bagianTanggal(akhir)];
  const ujung = `${b.bulan} ${b.tahun}`;
  if (`${a.bulan} ${a.tahun}` === ujung) return ujung;
  return `${a.bulan}${a.tahun === b.tahun ? "" : ` ${a.tahun}`} – ${ujung}`;
}

/** 4–15 Jan, 1 Jul – 6 Agu, atau 7 Jan 2028. */
export function waktuSingkat(k: Kegiatan): string {
  const { awal, akhir } = rentangKegiatan(k);
  const pendek = (hari: number) => {
    const { tanggal, bulan, tahun } = bagianTanggal(hari);
    return `${tanggal} ${bulan.slice(0, 3)}${tahun === TAHUN_KALENDER ? "" : ` ${tahun}`}`;
  };
  if (awal === akhir) return pendek(awal);
  const sebulan = bagianTanggal(awal).bulan === bagianTanggal(akhir).bulan;
  return sebulan ? `${bagianTanggal(awal).tanggal}–${pendek(akhir)}` : `${pendek(awal)} – ${pendek(akhir)}`;
}

export type Keadaan = "nanti" | "sekarang" | "lewat";

export function keadaanKegiatan(k: Kegiatan, hari: number): Keadaan {
  const { awal, akhir } = rentangKegiatan(k);
  return hari < awal ? "nanti" : hari > akhir ? "lewat" : "sekarang";
}

export function kabarKegiatan(k: Kegiatan, hari: number): string {
  const { awal, akhir } = rentangKegiatan(k);
  if (hari > akhir) return "Sudah lewat";
  if (hari < awal) return awal - hari === 1 ? "Besok" : `${awal - hari} hari lagi`;
  return hari === akhir ? "Hari ini terakhir" : `Sisa ${akhir - hari} hari`;
}

/* ---------- Semester ---------- */

export const semuaKegiatan = (s: SemesterAkademik): Kegiatan[] => Object.values(s.kelompok).flat();

/** Semester pertama yang tanggal pastinya belum lewat semua. */
export const semesterAkademikKini = (hari: number): SemesterAkademik =>
  KALENDER_AKADEMIK.find((s) => semuaKegiatan(s).some((k) => !hanyaBulan(k) && rentangKegiatan(k).akhir >= hari)) ??
  KALENDER_AKADEMIK[KALENDER_AKADEMIK.length - 1];

/** Bulan-bulan di garis waktu: hari pertamanya, jumlah harinya, dan namanya. */
export type Bulan = { awal: number; lama: number; nama: string };

export function bulanSemester(s: SemesterAkademik): Bulan[] {
  const rentang = semuaKegiatan(s).map(rentangKegiatan);
  const [awal, akhir] = [Math.min(...rentang.map((r) => r.awal)), Math.max(...rentang.map((r) => r.akhir))];
  const bulan: Bulan[] = [];
  for (let h = awal - bagianTanggal(awal).tanggal + 1; h <= akhir; h = bulanBerikut(h)) {
    bulan.push({ awal: h, lama: bulanBerikut(h) - h, nama: bagianTanggal(h).bulan });
  }
  return bulan;
}

export const jumlahHari = (bulan: Bulan[]) => bulan.reduce((n, b) => n + b.lama, 0);

/** Jumat dan Senin tetap satu liburan walau diselingi akhir pekan. */
const JEDA_LIBUR = 3;

/** Hari libur di bulan-bulan semester itu. Cuti bersama digabung dengan hari rayanya. */
export function liburSemester(libur: Libur[], bulan: Bulan[]): Kegiatan[] {
  const liburan: { logo: NamaLogo; hari: Libur[] }[] = [];
  for (const l of libur) {
    const logo = logoLibur(l.nama);
    const sebelumnya = liburan.at(-1);
    if (sebelumnya?.logo === logo && l.hari - sebelumnya.hari[sebelumnya.hari.length - 1].hari <= JEDA_LIBUR) sebelumnya.hari.push(l);
    else liburan.push({ logo, hari: [l] });
  }
  const awal = bulan[0].awal;
  return liburan
    .filter(({ hari }) => hari[hari.length - 1].hari >= awal && hari[0].hari < awal + jumlahHari(bulan))
    .map(({ logo, hari }) => ({
      nama: namaLiburan(hari),
      logo,
      dari: tanggalIso(hari[0].hari),
      sampai: tanggalIso(hari[hari.length - 1].hari),
    }));
}
