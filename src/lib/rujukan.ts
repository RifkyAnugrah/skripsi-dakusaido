import { TAHUN_KALENDER } from "./kalender-akademik";

/** Dokumen dan situs yang diikuti isi web ini, untuk ditampilkan di Beranda. */
export const RUJUKAN: { nama: string; sumber: string; jenis: "PDF" | "Word" | "Situs" }[] = [
  { nama: "Panduan Tugas Akhir 2025", sumber: "Universitas Negeri Makassar", jenis: "PDF" },
  { nama: `Kalender Akademik ${TAHUN_KALENDER}`, sumber: "Keputusan Rektor UNM", jenis: "PDF" },
  { nama: "Formulir pengajuan judul", sumber: "Format JTIK", jenis: "Word" },
  { nama: "Lembar konsultasi dan pengesahan", sumber: "Format JTIK", jenis: "Word" },
  { nama: "MY SAMS", sumber: "Fakultas Teknik UNM", jenis: "Situs" },
  { nama: "Rekap saran seminar", sumber: "Format JTIK", jenis: "Word" },
  { nama: "SIMPEL JTIK", sumber: "Jurusan JTIK", jenis: "Situs" },
  { nama: "Lembar validasi instrumen", sumber: "Format JTIK", jenis: "Word" },
  { nama: "SIAKAD", sumber: "Universitas Negeri Makassar", jenis: "Situs" },
  { nama: "Persetujuan publikasi skripsi", sumber: "Universitas Negeri Makassar", jenis: "Word" },
  { nama: "SIM Lab dan Pustaka JTIK", sumber: "Jurusan JTIK", jenis: "Situs" },
  { nama: "Data dosen Fakultas Teknik", sumber: "ft.unm.ac.id", jenis: "Situs" },
  { nama: "Perpustakaan UNM", sumber: "lib.unm.ac.id", jenis: "Situs" },
  { nama: "Hari libur di Indonesia", sumber: "Google Calendar", jenis: "Situs" },
];
