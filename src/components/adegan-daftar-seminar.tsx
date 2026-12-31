import { CONTOH } from "@/lib/contoh";
import { halus, Kursor, maju, Teks, type Adegan } from "./adegan-bagian";
import type { Seminar } from "./adegan-berita-acara";
import { DETAIL_TERISI, FormulirLayanan, MASUK_MY_SAMS, PilihLayanan, StatusLayanan, TAMBAH_LAYANAN, TulisDetail } from "./adegan-my-sams";
import { INGATKAN_DOSEN, SEMINAR_DIMULAI } from "./adegan-pengingat";
import { NAMA_SEMINAR } from "./adegan-undangan";
import { Gelembung, KolomPesan, Obrolan, TeksAdmin, WHATSAPP } from "./adegan-whatsapp";

/** Peragaan mendaftar seminar di tiruan MY SAMS. Semua datanya contoh. */

/** Bagian atas dari daftar aslinya. */
const DAFTAR_LAYANAN = [
  "Pilih Layanan",
  "Layanan Seputar SIA",
  "Pengajuan Judul",
  "Revisi SK Pembimbing",
  "Perpanjangan SK Pembimbing",
  "Daftar Seminar Proposal",
  "Daftar Seminar Hasil",
  "Daftar Ujian Tutup",
];

type Beda = { syarat: string[]; soalSyarat: string; judul: string; unggah: string };

const BEDA: Record<Seminar, Beda> = {
  proposal: {
    syarat: ["Unggah lembar persetujuan seminar", "yang ditandatangani kedua pembimbing", "dan disetujui ketua jurusan/prodi.", "Judul baru? Tulis di Detail Layanan."],
    soalSyarat: "Baca persyaratannya. Lembar persetujuan yang dimaksud adalah lembar pengesahan proposalmu.",
    judul: "Judul Proposalmu",
    unggah: "Gabungkan semua berkas wajib jadi satu PDF (maksimal 1 MB), lalu tekan Tambah.",
  },
  hasil: {
    syarat: ["Siapkan semua berkas wajib", "seminar hasil dalam satu PDF."],
    soalSyarat: "Baca persyaratannya. Daftar berkas wajibnya ada di tugas ini, di bagian Langkah dan berkas.",
    judul: "Judul Skripsimu",
    unggah: "Gabungkan semua berkas wajib jadi satu PDF, lalu tekan Tambah. Perhatikan batas ukuran di atas kolomnya.",
  },
};

const detail = (seminar: Seminar) => [
  `Kak, saya mendaftar seminar ${seminar}.`,
  `Nama: ${CONTOH.nama}`,
  `NIM: ${CONTOH.nim}`,
  `Judul: ${BEDA[seminar].judul}`,
  "Dosen Pembimbing 1: Nama Pembimbing I",
  "Dosen Pembimbing 2: Nama Pembimbing II",
  "Dosen Penguji 1: Nama Penguji I",
  "Dosen Penguji 2: Nama Penguji II",
];

function PesanMasuk({ t, seminar }: { t: number; seminar: Seminar }) {
  const [undangan, catatan] = [halus(maju(t, 900, 300)), halus(maju(t, 2100, 300))];
  const sorot = maju(t, 3300, 300);
  return (
    <Obrolan nama="Admin JTIK">
      <g opacity={undangan} transform={`translate(0 ${((1 - undangan) * 14).toFixed(1)})`}>
        <Gelembung x={12} y={58} lebar={276} tinggi={82} />
        <TeksAdmin x={22} y={75} seminar={seminar} />
      </g>
      <g opacity={catatan} transform={`translate(0 ${((1 - catatan) * 14).toFixed(1)})`}>
        <Gelembung x={12} y={148} lebar={276} tinggi={46} />
        <rect x={18} y={170} width={264} height={18} rx={4} className="fill-utama/30" opacity={sorot} />
        <Teks x={22} y={165} besar={10} tebal>
          Catatan yang harus diperhatikan:
        </Teks>
        <Teks x={22} y={182.5} besar={10}>
          Unduh undangan seminar (PDF) di MY SAMS.
        </Teks>
      </g>
      <KolomPesan isi={[]} />
      <Kursor t={t} jalur={[[2600, 320, 210], [3400, 250, 184], [5000, 250, 184]]} />
    </Obrolan>
  );
}

const buat = (seminar: Seminar): Adegan[] => {
  const layanan = `Daftar ${NAMA_SEMINAR[seminar]}`;
  const { syarat, soalSyarat, unggah } = BEDA[seminar];
  const berkas: [string, string][] = [
    [`Berkas ${NAMA_SEMINAR[seminar]}.pdf`, "0,9 MB"],
    ["SK Pembimbing.pdf", "0,3 MB"],
    ["Lembar Konsultasi.pdf", "0,4 MB"],
  ];
  return [
    MASUK_MY_SAMS,
    TAMBAH_LAYANAN,
    {
      judul: `Pilih ${layanan}`,
      keterangan: soalSyarat,
      lama: 6800,
      Gambar: ({ t }) => <PilihLayanan t={t} layanan={layanan} daftar={DAFTAR_LAYANAN} syarat={syarat} />,
    },
    {
      judul: "Tulis datamu dan nama dosennya",
      keterangan: "Kalau judulmu berbeda dari SK Pembimbing, tulis judul yang baru di sini.",
      lama: 7200,
      Gambar: ({ t }) => <TulisDetail t={t} layanan={layanan} detail={detail(seminar)} />,
    },
    {
      judul: "Unggah berkasnya",
      keterangan: unggah,
      lama: 5600,
      Gambar: ({ t }) => <FormulirLayanan t={t + DETAIL_TERISI} layanan={layanan} detail={detail(seminar).slice(-4)} berkas={berkas} />,
    },
    {
      judul: "Tunggu pesan WA dari admin",
      keterangan: "Admin JTIK akan menghubungimu lewat WhatsApp. Begitu ada pesannya, langsung cek MY SAMS.",
      lama: 5400,
      alamat: WHATSAPP,
      Gambar: ({ t }) => <PesanMasuk t={t} seminar={seminar} />,
    },
    {
      judul: "Cek statusnya di MY SAMS",
      keterangan: "Kalau sudah Selesai, undanganmu terbit. Unduh, lalu kirim ke pembimbing dan penguji.",
      lama: 6200,
      Gambar: ({ t }) => <StatusLayanan t={t} layanan={layanan} sesudah={["Undanganmu terbit.", "Unduh lewat LINK", "di kolom Status."]} />,
    },
    INGATKAN_DOSEN[seminar],
    SEMINAR_DIMULAI,
  ];
};

export const ADEGAN_DAFTAR_SEMINAR = { proposal: buat("proposal"), hasil: buat("hasil") };
