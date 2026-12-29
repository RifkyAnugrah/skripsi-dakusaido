import type { KodeLembar } from "./lembar";

export type KodeBerkas =
  | "formulir-pengajuan-judul"
  | "persetujuan-publikasi-skripsi"
  | "panduan-tugas-akhir"
  | "background-seminar-proposal"
  | "background-seminar-hasil";

export type Berkas = {
  kode: KodeBerkas;
  nama: string;
  keterangan: string;
  jenis: "Word" | "PDF" | "Gambar";
  ukuran: string;
  /** Alamat berkas di folder `public`. */
  lokasi: string;
  /** Lembar yang sama di web ini, bila bisa diisi langsung. */
  lembar?: KodeLembar;
};

/**
 * Berkas pelengkap yang bisa diunduh, sesuai urutan tampilnya. Sebelum menambah berkas,
 * pastikan tidak ada nama, NIM, atau nomor HP mahasiswa di dalamnya, kecuali terbitan resmi UNM.
 */
export const DAFTAR_BERKAS: Berkas[] = [
  {
    kode: "formulir-pengajuan-judul",
    nama: "Formulir pengajuan judul",
    keterangan:
      "Untuk mengajukan tiga pilihan judul beserta gambaran singkat dan kerangka pikirnya. Ganti contoh judul di dalamnya dengan milikmu.",
    jenis: "Word",
    ukuran: "32 KB",
    lokasi: "/berkas/formulir-pengajuan-judul.docx",
    lembar: "permohonan-judul",
  },
  {
    kode: "persetujuan-publikasi-skripsi",
    nama: "Persetujuan publikasi skripsi",
    keterangan:
      "Pernyataan bahwa UNM boleh menyimpan dan memublikasikan skripsimu. Ditandatangani kamu dan kedua pembimbing.",
    jenis: "Word",
    ukuran: "8 KB",
    lokasi: "/berkas/persetujuan-publikasi-skripsi.docx",
    lembar: "persetujuan-publikasi",
  },
  {
    kode: "panduan-tugas-akhir",
    nama: "Panduan tugas akhir 2025",
    keterangan:
      "Pedoman resmi UNM tentang syarat, susunan bab, format penulisan, kutipan, dan ujian tugas akhir.",
    jenis: "PDF",
    ukuran: "1,5 MB",
    lokasi: "/berkas/panduan-tugas-akhir-2025.pdf",
  },
  {
    kode: "background-seminar-proposal",
    nama: "Latar belakang seminar proposal",
    keterangan: "Gambar latar (background) untuk seminar proposal yang diadakan secara daring.",
    jenis: "Gambar",
    ukuran: "193 KB",
    lokasi: "/berkas/background-seminar-proposal.jpeg",
  },
  {
    kode: "background-seminar-hasil",
    nama: "Latar belakang seminar hasil",
    keterangan: "Gambar latar (background) untuk seminar hasil yang diadakan secara daring.",
    jenis: "Gambar",
    ukuran: "122 KB",
    lokasi: "/berkas/background-seminar-hasil.jpeg",
  },
];

export const cariBerkas = (kode: KodeBerkas) => DAFTAR_BERKAS.find((b) => b.kode === kode);

/** Semua kata yang diketik harus ada di nama, keterangan, atau jenis berkas. */
export function saringBerkas(kueri: string): Berkas[] {
  const kata = kueri.toLowerCase().split(/\s+/).filter(Boolean);
  return DAFTAR_BERKAS.filter((b) => {
    const teks = `${b.nama} ${b.keterangan} ${b.jenis}`.toLowerCase();
    return kata.every((k) => teks.includes(k));
  });
}
