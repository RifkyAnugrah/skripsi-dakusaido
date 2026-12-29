import { bagianTanggal, nomorHari, tanggalRentang } from "./kalender";

/**
 * Isi Kalender Akademik UNM 2027. Tanggal ditulis 2027-01-04; bila sumbernya hanya menyebut bulan, 2027-01.
 * Batas lulus dan jadwal UKT di kartu semester diatur terpisah, di `SEMESTER` pada `kalender.ts`.
 */
export type Kegiatan = {
  nama: string;
  dari: string;
  sampai?: string;
  /** Angkanya kurang jelas di gambar sumber. Hapus setelah dicocokkan dengan aslinya. */
  buram?: true;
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

export const KALENDER_AKADEMIK: { nama: string; kegiatan: Kegiatan[] }[] = [
  {
    nama: "Semester genap 2026/2027",
    kegiatan: [
      { nama: "Penyusunan dan pengumuman jadwal perkuliahan", dari: "2027-01-04", sampai: "2027-01-08" },
      { nama: PINDAHAN, dari: "2027-01-04", sampai: "2027-01-12" },
      { nama: BAYAR, dari: "2027-01-04", sampai: "2027-01-15" },
      { nama: "Pengisian Kartu Rencana Studi (KRS)", dari: "2027-01-04", sampai: "2027-01-20" },
      { nama: "Konsultasi Penasihat Akademik", dari: "2027-01", sampai: "2027-08" },
      { nama: `Pendaftaran ${PRAKTIK}`, dari: "2027-01-04", sampai: "2027-01-29" },
      { nama: "Pengurusan cuti akademik", dari: "2027-01-04", sampai: "2027-01-29" },
      { nama: RUANG, dari: "2027-01-11", sampai: "2027-01-15" },
      { nama: "Perubahan Rencana Studi (PRS)", dari: "2027-01-18", sampai: "2027-01-29", buram: true },
      { nama: "Penerbitan daftar hadir perkuliahan", dari: "2027-01-20", sampai: "2027-01-30" },
      { nama: `Penerimaan mahasiswa baru ${JENJANG}`, dari: "2027-01", sampai: "2027-07" },
      { nama: "Kuliah bagian pertama", dari: "2027-01-18", sampai: "2027-03-19" },
      { nama: `Pelaksanaan ${PRAKTIK}`, dari: "2027-01", sampai: "2027-07" },
      { nama: "Pendaftaran dan pelaksanaan wisuda", dari: "2027-01", sampai: "2027-08" },
      { nama: "Ujian Tengah Semester", dari: "2027-03-16", sampai: "2027-03-19" },
      { nama: "Kuliah bagian kedua", dari: "2027-03-22", sampai: "2027-05-14" },
      { nama: "Ujian Akhir Semester", dari: "2027-05-10", sampai: "2027-05-28" },
      { nama: "Rekognisi Kegiatan Kampus Berdampak", dari: "2027-05-10", sampai: "2027-05-31" },
      { nama: "Penginputan nilai akhir semester", dari: "2027-05-10", sampai: "2027-05-31" },
      { nama: "Masa sanggah nilai mata kuliah", dari: "2027-05-12", sampai: "2027-05-31" },
      { nama: EVALUASI, dari: "2027-06-03", sampai: "2027-06-07" },
      { nama: "Penerimaan mahasiswa baru Program Profesi semester ganjil 2027/2028", dari: "2027-04", sampai: "2027-07" },
      { nama: "Batas akhir semester genap 2026/2027", dari: "2027-08-06" },
    ],
  },
  {
    nama: "Semester antara",
    kegiatan: [
      { nama: "Pendaftaran dan pembayaran biaya kuliah", dari: "2027-06-02", sampai: "2027-06-04" },
      { nama: "Pengisian KRS dan konsultasi Penasihat Akademik", dari: "2027-06-02", sampai: "2027-06-07" },
      { nama: "Pengumuman jadwal dan penerbitan daftar hadir perkuliahan", dari: "2027-06-07", sampai: "2027-06-09" },
      { nama: "Pelaksanaan perkuliahan", dari: "2027-06-10", sampai: "2027-07-30" },
      { nama: "Ujian akhir semester antara", dari: "2027-07-26", sampai: "2027-07-30" },
      { nama: "Penginputan nilai akhir semester", dari: "2027-07-27", sampai: "2027-07-30" },
      { nama: "Masa sanggah nilai akhir semester", dari: "2027-07-28", sampai: "2027-08-02" },
    ],
  },
  {
    nama: "Semester ganjil 2027/2028",
    kegiatan: [
      { nama: "Penyusunan dan pengumuman jadwal perkuliahan", dari: "2027-07-01", sampai: "2027-07-09" },
      { nama: PINDAHAN, dari: "2027-07-01", sampai: "2027-07-09" },
      { nama: BAYAR, dari: "2027-07-01", sampai: "2027-07-16" },
      { nama: "Pengisian Kartu Rencana Studi (KRS)", dari: "2027-07-01", sampai: "2027-08-06" },
      { nama: "Konsultasi Penasihat Akademik", dari: "2027-07", sampai: "2028-01" },
      { nama: `Pendaftaran ${PRAKTIK}`, dari: "2027-07-01", sampai: "2027-08-06" },
      { nama: `Penerimaan mahasiswa baru ${JENJANG}`, dari: "2027-08" },
      { nama: "Pengurusan cuti akademik", dari: "2027-07-01", sampai: "2027-09-03" },
      { nama: "Upacara Dies Natalis UNM ke-66", dari: "2027-08-01" },
      { nama: `Upacara penyambutan mahasiswa baru ${JENJANG}`, dari: "2027-08-09", sampai: "2027-08-13" },
      { nama: RUANG, dari: "2027-07-16", sampai: "2027-08-13" },
      { nama: "Perubahan Rencana Studi (PRS)", dari: "2027-08-16", sampai: "2027-08-27" },
      { nama: "Penerbitan daftar hadir perkuliahan", dari: "2027-08-06", sampai: "2027-08-27" },
      { nama: "Kuliah bagian pertama", dari: "2027-08-16", sampai: "2027-10-08" },
      { nama: "Pendaftaran dan pelaksanaan wisuda", dari: "2027-08", sampai: "2028-01" },
      { nama: `Pelaksanaan ${PRAKTIK}`, dari: "2027-08", sampai: "2027-12" },
      { nama: "Ujian Tengah Semester", dari: "2027-10-04", sampai: "2027-10-08" },
      { nama: "Kuliah bagian kedua", dari: "2027-10-11", sampai: "2027-12-03" },
      { nama: "Penerimaan mahasiswa baru Program Profesi semester genap 2027/2028", dari: "2027-10", sampai: "2028-01" },
      { nama: "Ujian Akhir Semester", dari: "2027-11-29", sampai: "2027-12-03" },
      { nama: "Rekognisi Kegiatan Kampus Berdampak", dari: "2027-11-29", sampai: "2027-12-24" },
      { nama: "Penginputan nilai akhir semester", dari: "2027-12-10", sampai: "2027-12-24", buram: true },
      { nama: "Masa sanggah nilai mata kuliah", dari: "2027-12-10", sampai: "2027-12-24" },
      { nama: EVALUASI, dari: "2027-12-20", sampai: "2028-01-08", buram: true },
      { nama: "Batas akhir semester ganjil 2027/2028", dari: "2028-01-07" },
    ],
  },
];

/** 4–8 Januari 2027, Januari – Agustus 2027, atau Juli 2027 – Januari 2028. */
export function waktuKegiatan({ dari, sampai = dari }: Kegiatan): string {
  if (dari.length > 7) return tanggalRentang({ awal: nomorHari(dari), akhir: nomorHari(sampai) });
  const [a, b] = [bagianTanggal(nomorHari(dari)), bagianTanggal(nomorHari(sampai))];
  if (dari === sampai) return `${a.bulan} ${a.tahun}`;
  return `${a.bulan}${a.tahun === b.tahun ? "" : ` ${a.tahun}`} – ${b.bulan} ${b.tahun}`;
}
