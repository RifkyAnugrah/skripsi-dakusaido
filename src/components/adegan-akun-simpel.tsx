import { CONTOH } from "@/lib/contoh";
import type { Adegan } from "./adegan-bagian";
import {
  DETAIL_TERISI,
  FormulirLayanan,
  LAYANAN_LAINNYA,
  MASUK_MY_SAMS,
  PilihLayanan,
  SAMPAI_LAYANAN_LAINNYA,
  StatusLayanan,
  TAMBAH_LAYANAN,
  TulisDetail,
} from "./adegan-my-sams";

/** Peragaan mengajukan akun SIMPEL di tiruan MY SAMS. Semua datanya contoh. */
const SYARAT = ["Unggah bukti sesuai keperluanmu,", "yaitu KTM dan bukti bayar UKT", "atau KRS semester ini."];

const DETAIL = [
  "Selamat siang Kak, saya ingin",
  "mengajukan pembukaan akun SIMPEL.",
  `Nama: ${CONTOH.nama}`,
  `NIM: ${CONTOH.nim}`,
  "Prodi: PTIK",
  "Dosen PA: Nama Penasihat Akademik",
];

const BERKAS: [string, string][] = [
  ["KTM dan Bukti UKT.pdf", "0,6 MB"],
  ["KRS.pdf", "0,3 MB"],
  ["Formulir Judul.pdf", "0,7 MB"],
];

export const ADEGAN_AKUN_SIMPEL: Adegan[] = [
  MASUK_MY_SAMS,
  TAMBAH_LAYANAN,
  {
    judul: "Pilih Layanan Lainnya",
    keterangan: "Letaknya paling bawah, jadi gulir daftarnya sampai habis.",
    lama: 6800,
    Gambar: ({ t }) => <PilihLayanan t={t} layanan={LAYANAN_LAINNYA} daftar={SAMPAI_LAYANAN_LAINNYA} syarat={SYARAT} />,
  },
  {
    judul: "Tulis keperluan dan datamu",
    keterangan: "Tulis bahwa kamu ingin membuka akun SIMPEL, lalu nama, NIM, prodi, dan dosen PA.",
    lama: 7200,
    Gambar: ({ t }) => <TulisDetail t={t} layanan={LAYANAN_LAINNYA} detail={DETAIL} />,
  },
  {
    judul: "Unggah KTM dan bukti bayar UKT",
    keterangan: "Gabungkan KTM dengan bukti bayar UKT atau KRS semester ini jadi satu PDF (maksimal 1 MB), lalu tekan Tambah.",
    lama: 5600,
    Gambar: ({ t }) => <FormulirLayanan t={t + DETAIL_TERISI} layanan={LAYANAN_LAINNYA} detail={DETAIL.slice(-4)} berkas={BERKAS} />,
  },
  {
    judul: "Tunggu statusnya Selesai",
    keterangan: "Lihat di Daftar Layanan. Kalau sudah Selesai, baca cara masuknya di kolom Status, lalu buka SIMPEL.",
    lama: 6200,
    Gambar: ({ t }) => <StatusLayanan t={t} layanan={LAYANAN_LAINNYA} sesudah={["Akun SIMPEL aktif.", "Cara masuknya ditulis", "di kolom Status."]} />,
  },
];
