import { CONTOH } from "@/lib/contoh";
import { Isian, Kursor, maju, Teks, TINGGI, type Adegan } from "./adegan-bagian";
import {
  Bingkai,
  DETAIL_TERISI,
  FormulirLayanan,
  HalamanDepan,
  ketikBaris,
  Lencana,
  MASUK_MY_SAMS,
  PanahPilihan,
  PilihLayanan,
  sedang,
  StatusLayanan,
  TAMBAH_LAYANAN,
} from "./adegan-my-sams";

/** Peragaan mengunggah berita acara seminar di tiruan MY SAMS. Semua datanya contoh, termasuk nilainya. */
const LAYANAN = "Layanan Lainnya";

const DAFTAR_LAYANAN = [
  "Pilih Layanan",
  "Layanan Seputar SIA",
  "Pengajuan Judul",
  "Daftar Seminar Proposal",
  "Daftar Seminar Hasil",
  "Finalisasi Nilai Awal",
  "Surat Observasi",
  "Pengantar Cuti",
  "Surat Rekomendasi",
  "Surat Keterangan Aktif",
  LAYANAN,
];

const SYARAT = ["Unggah bukti sesuai keperluanmu,", "yaitu berita acara seminar."];

export type Seminar = "proposal" | "hasil";

/** Jabatannya ditulis seperti di menu Nilai Seminar/Ujian; di sana penguji disebut penanggap. */
export const NILAI = [
  ["Pembimbing 1", "3.70"],
  ["Pembimbing 2", "3.80"],
  ["Penanggap 1", "3.60"],
  ["Penanggap 2", "3.75"],
];
const RATA_RATA = "3.71";

const detail = (seminar: Seminar) => [
  `Kak, ini berita acara seminar ${seminar}.`,
  `Nama: ${CONTOH.nama}`,
  `NIM: ${CONTOH.nim}`,
  `Dosen Pembimbing 1 Nilai (${NILAI[0][1]})`,
  `Dosen Pembimbing 2 Nilai (${NILAI[1][1]})`,
  `Dosen Penguji 1 Nilai (${NILAI[2][1]})`,
  "Dosen Penguji 2 nilai diinput dosennya",
];

function TulisDetail({ t, seminar }: { t: number; seminar: Seminar }) {
  const n = maju(t, 800, 4800);
  return (
    <>
      <rect x={106} y={46} width={254} height={TINGGI - 46} className="fill-kartu" />
      <Isian x={116} y={62} lebar={232} label="Jenis Layanan" isi={[LAYANAN]} />
      <PanahPilihan y={78} />
      <Isian x={116} y={107} lebar={232} tinggi={114} label="Detail Layanan" aktif={sedang(n)} isi={ketikBaris(detail(seminar), n)} />
      <Isian x={116} y={243} lebar={232} tinggi={25} label="File Pendukung" isi={[]} />
      <Bingkai aktif={0} />
      <Kursor t={t} klik={[700]} jalur={[[0, 318, 232], [550, 326, 196], [5800, 326, 196], [6500, 290, 238]]} />
    </>
  );
}

const MENU_NILAI = 1700;
const WARNA: Record<Seminar, string> = { proposal: "#0b7d68", hasil: "#3f4bb0" };

function CekNilai({ t, seminar }: { t: number; seminar: Seminar }) {
  const rata = maju(t, 3900, 300);
  return (
    <>
      {t < MENU_NILAI ? (
        <HalamanDepan />
      ) : (
        <>
          <rect x={106} y={46} width={254} height={TINGGI - 46} className="fill-kartu" />
          <Teks x={116} y={65} besar={11.5} tebal>
            Daftar Nilai Seminar dan Ujian
          </Teks>
          <rect x={116} y={75} width={232} height={24} rx={4} fill={WARNA[seminar]} />
          <text x={126} y={91} fontSize={10.8} fontWeight={700} fill="#fff">
            {seminar.toUpperCase()}
          </text>
          <Teks x={126} y={115} besar={9.8} tebal warna="fill-redup">
            Jabatan
          </Teks>
          <Teks x={296} y={115} besar={9.8} tebal warna="fill-redup">
            Nilai
          </Teks>
          {NILAI.map(([jabatan, nilai], i) => (
            <g key={jabatan}>
              <path d={`M116 ${122 + i * 25}h232`} className="stroke-garis" />
              <Teks x={126} y={138.5 + i * 25}>{jabatan}</Teks>
              <g opacity={maju(t, 2300 + i * 350, 300)}>
                <Lencana x={294} y={125 + i * 25} lebar={42} warna={WARNA[seminar]}>
                  {nilai}
                </Lencana>
              </g>
            </g>
          ))}
          <path d="M116 222h232" className="stroke-garis" />
          <g opacity={rata}>
            <Teks x={126} y={241} besar={11.5} tebal>
              Rata-rata
            </Teks>
            <Lencana x={294} y={228} lebar={42} warna={WARNA[seminar]}>
              {RATA_RATA}
            </Lencana>
          </g>
          <Bingkai aktif={4} />
        </>
      )}
      <Kursor t={t} klik={[MENU_NILAI]} jalur={[[300, 300, 130], [1400, 74, 206], [2100, 74, 206], [3100, 258, 180], [4600, 258, 238]]} />
    </>
  );
}

const buat = (seminar: Seminar): Adegan[] => {
  const berkas: [string, string][] = [
    [`Berita Acara ${seminar === "proposal" ? "Proposal" : "Hasil"}.pdf`, "0,7 MB"],
    ["Undangan Seminar.pdf", "0,3 MB"],
    ["Rekap Saran.pdf", "0,2 MB"],
  ];
  return [
    MASUK_MY_SAMS,
    TAMBAH_LAYANAN,
    {
      judul: "Pilih Layanan Lainnya",
      keterangan: "Letaknya paling bawah, jadi gulir daftarnya sampai habis.",
      lama: 6800,
      Gambar: ({ t }) => <PilihLayanan t={t} layanan={LAYANAN} daftar={DAFTAR_LAYANAN} syarat={SYARAT} />,
    },
    {
      judul: "Tulis data dan nilai tiap dosen",
      keterangan: "Salin nilai di samping tanda tangan tiap dosen. Kalau dosennya menginput sendiri di MY SAMS, tulis begitu di samping namanya.",
      lama: 7200,
      Gambar: ({ t }) => <TulisDetail t={t} seminar={seminar} />,
    },
    {
      judul: "Unggah berita acaranya",
      keterangan: "Pilih scan yang tanda tangannya sudah lengkap (PDF, maksimal 1 MB), lalu tekan Tambah.",
      lama: 5600,
      Gambar: ({ t }) => <FormulirLayanan t={t + DETAIL_TERISI} layanan={LAYANAN} detail={detail(seminar).slice(-4)} berkas={berkas} />,
    },
    {
      judul: "Tunggu statusnya Selesai",
      keterangan: "Lihat di Daftar Layanan. Kalau Ditolak, baca alasannya di kolom Status, lalu ajukan lagi.",
      lama: 6200,
      Gambar: ({ t }) => <StatusLayanan t={t} layanan={LAYANAN} sesudah={["Berita acaramu sudah", "diterima. Lanjut cek", "nilainya."]} />,
    },
    {
      judul: "Cek nilaimu",
      keterangan: "Buka menu Nilai Seminar/Ujian. Pastikan nilai semua dosen sudah masuk; penguji ditulis sebagai Penanggap.",
      lama: 5800,
      Gambar: ({ t }) => <CekNilai t={t} seminar={seminar} />,
    },
  ];
};

export const ADEGAN_BERITA_ACARA = { proposal: buat("proposal"), hasil: buat("hasil") };
