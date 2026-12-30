import type { ReactNode } from "react";
import { CONTOH } from "@/lib/contoh";
import { Centang, halus, KodeQr, Kursor, maju, Teks, TINGGI, type Adegan } from "./adegan-bagian";
import { Bingkai, HalamanDepan, HIJAU, JINGGA, MASUK_MY_SAMS, TombolWarna } from "./adegan-my-sams";

/** Peragaan mengunduh SK Pembimbing di tiruan MY SAMS. Semua datanya contoh. */
const BukaSkripsi = ({ t }: { t: number }) => (
  <>
    <HalamanDepan sorot={t > 2300 ? "skripsi" : undefined} />
    <Kursor t={t} klik={[2300]} jalur={[[500, 310, 236], [1900, 194, 86], [2800, 194, 86], [3600, 236, 150]]} />
  </>
);

const ALUR_JUDUL = ["Mengajukan 3 judul", "Judul dicek admin", "Disetujui Penasihat Akademik", "Diseleksi jurusan/prodi", "Penentuan pembimbing", "SK Pembimbing terbit"];

const BilahBagian = ({ y, warna, children }: { y: number; warna: string; children: ReactNode }) => (
  <g>
    <rect x={114} y={y} width={236} height={20} fill={warna} />
    <text x={122} y={y + 13.5} fontSize={9.8} fontWeight={700} fill="#fff">
      # {children}
    </text>
  </g>
);

const Baris = ({ y, tinggi, no, isi }: { y: number; tinggi: number; no: number; isi: string[] }) => (
  <g>
    <path d={`M114 ${y + tinggi}h236`} className="stroke-garis" />
    <Teks x={119} y={y + 15} besar={9.6}>
      {no}
    </Teks>
    {isi.map((teks, i) => (
      <Teks key={teks} x={138} y={y + 15 + i * 12} besar={9.6}>
        {teks}
      </Teks>
    ))}
  </g>
);

/** Sejauh mana halamannya digulir sampai bagian SK Pembimbing terlihat. */
const GULIR = 190;

function CetakSk({ t }: { t: number }) {
  const gulir = GULIR * (halus(maju(t, 1000, 900)) * 0.55 + halus(maju(t, 2100, 900)) * 0.45);
  return (
    <>
      <g transform={`translate(0 ${(-gulir).toFixed(1)})`}>
        <rect x={114} y={46} width={236} height={440} className="fill-kartu" />
        <Teks x={122} y={64} tebal>
          Alur Penyusunan Skripsi
        </Teks>
        <BilahBagian y={74} warna="#4c7d23">
          PENGAJUAN JUDUL
        </BilahBagian>
        {ALUR_JUDUL.map((isi, i) => (
          <Baris key={isi} y={94 + i * 24} tinggi={24} no={i + 1} isi={[isi]} />
        ))}
        <BilahBagian y={256} warna={HIJAU}>
          PEMBUATAN SK PEMBIMBING
        </BilahBagian>
        <Teks x={119} y={291} besar={9.4} tebal warna="fill-redup">
          No
        </Teks>
        <Teks x={138} y={291} besar={9.4} tebal warna="fill-redup">
          Detail Alur
        </Teks>
        <Teks x={238} y={291} besar={9.4} tebal warna="fill-redup">
          Format/Status
        </Teks>
        <rect x={114} y={298} width={236} height={36} className="fill-utama/20" opacity={maju(t, 3000, 300)} />
        <Baris y={298} tinggi={36} no={7} isi={["Daftar SK", "Pembimbing"]} />
        <TombolWarna x={238} y={306} lebar={108} warna={HIJAU} tekan={t > 4200}>
          Cetak SK 2027-01-29
        </TombolWarna>
        <Baris y={334} tinggi={48} no={8} isi={["Perbarui SK kalau", "sudah lewat", "6 bulan"]} />
        <TombolWarna x={238} y={344} lebar={108} warna={JINGGA}>
          Isi Form Layanan
        </TombolWarna>
        <BilahBagian y={394} warna="#0b7d68">
          PROPOSAL
        </BilahBagian>
        <Baris y={414} tinggi={24} no={9} isi={["Susun proposal skripsi"]} />
        <Baris y={438} tinggi={24} no={10} isi={["Konsultasi ke pembimbing"]} />
      </g>
      <Bingkai aktif={3} />
      <Kursor t={t} klik={[4200]} jalur={[[400, 236, 150], [3100, 236, 150], [3900, 322, 130], [5400, 322, 130]]} />
    </>
  );
}

/** Suratnya, digambar 160 x 212. */
const Surat = () => (
  <g fill="#0a0a0a">
    <rect width={160} height={212} fill="#fff" />
    <circle cx={18} cy={17} r={8.5} fill="none" stroke="#0a0a0a" strokeWidth={1.4} />
    <path d="M18 14v7M18 14q-2.4-1.6-5-.7v6.5q2.6-.8 5 .8 2.4-1.6 5-.8v-6.5q-2.6-.9-5 .7" fill="none" stroke="#0a0a0a" strokeWidth={0.9} strokeLinejoin="round" />
    <text x={90} y={15} fontSize={9.6} fontWeight={700} textAnchor="middle">
      FAKULTAS TEKNIK UNM
    </text>
    <path d="M10 31h140" stroke="#0a0a0a" />
    <g fontSize={9.2}>
      <text x={10} y={46}>
        Hal: <tspan fontWeight={700}>Penunjukan Pembimbing</tspan>
      </text>
      <text x={10} y={65} fontWeight={700}>
        1. Nama Pembimbing I
      </text>
      <text x={10} y={78} fontWeight={700}>
        2. Nama Pembimbing II
      </text>
      <text x={10} y={97}>
        Nama : {CONTOH.nama}
      </text>
      <text x={10} y={110}>
        NIM : {CONTOH.nim}
      </text>
      <text x={10} y={145}>
        Maksimal waktu 6 bulan
      </text>
      <text x={10} y={164}>
        a.n. Dekan
      </text>
    </g>
    {[
      [42, 21, 96],
      [10, 118, 140],
      [10, 126, 104],
      [46, 184, 84],
      [46, 192, 60],
    ].map(([x, y, lebar]) => (
      <rect key={y} x={x} y={y} width={lebar} height={3.2} rx={1.6} fill="#d3d9e0" />
    ))}
    <KodeQr x={10} y={171} besar={30} />
  </g>
);

function SimpanPdf({ t }: { t: number }) {
  const jendela = halus(maju(t, 1300, 400));
  const tujuan = t > 2300;
  const simpan = t > 4300;
  const tersimpan = maju(t, 4600, 300);
  return (
    <>
      <rect y={20} width={360} height={TINGGI - 20} fill="#fff" />
      <g transform="translate(12 24) scale(2.1)">
        <Surat />
      </g>
      {jendela > 0 && (
        <g opacity={jendela}>
          <rect y={20} width={360} height={TINGGI - 20} fill="#0c0f13" opacity={0.6} />
          <rect x={14} y={28} width={332} height={228} rx={8} className="fill-popup stroke-garis-tegas" />
          <path d="M22 28h184v228h-184a8 8 0 0 1-8-8v-212a8 8 0 0 1 8-8" fill="#5f666e" />
          <g transform="translate(30 36)">
            <Surat />
          </g>
          <Teks x={218} y={50} besar={13} tebal>
            Print
          </Teks>
          <Teks x={218} y={72} besar={9.8} warna="fill-redup">
            Destination
          </Teks>
          <rect x={218} y={78} width={116} height={26} rx={6} strokeWidth={tujuan ? 1.8 : 1} className={`fill-latar ${tujuan ? "stroke-tautan" : "stroke-garis"}`} />
          <Teks x={226} y={95} tebal>
            Save as PDF
          </Teks>
          <path d="m320 89 4 4 4-4" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="stroke-redup" />
          <Teks x={218} y={124} besar={9.8} warna="fill-redup">
            Pages
          </Teks>
          <rect x={218} y={130} width={116} height={26} rx={6} className="fill-latar stroke-garis" />
          <Teks x={226} y={147}>All</Teks>
          <rect x={218} y={220} width={54} height={26} rx={13} className={simpan ? "fill-aksi-sorot" : "fill-aksi"} />
          <text x={245} y={237} fontSize={11} fontWeight={700} textAnchor="middle" fill="#fff">
            Save
          </text>
          <rect x={280} y={220} width={54} height={26} rx={13} fill="none" className="stroke-garis-tegas" />
          <Teks x={307} y={237} besar={11} tengah>
            Cancel
          </Teks>
          {tersimpan > 0 && (
            <g opacity={tersimpan}>
              <rect x={218} y={180} width={116} height={28} rx={8} className="fill-utama/20" />
              <Centang x={233} y={194} n={tersimpan} r={6.5} />
              <Teks x={245} y={198} tebal>
                SK tersimpan
              </Teks>
            </g>
          )}
        </g>
      )}
      <Kursor t={t} klik={[4300]} jalur={[[1400, 322, 130], [2200, 300, 94], [3300, 300, 94], [4100, 256, 236], [4900, 256, 236], [5700, 300, 168]]} />
    </>
  );
}

export const ADEGAN_SK_PEMBIMBING: Adegan[] = [
  MASUK_MY_SAMS,
  {
    judul: "Tekan kartu SKRIPSI/TA",
    keterangan: "Kartunya ada di halaman depan. Bisa juga lewat menu Panduan Skripsi/TA di sebelah kiri.",
    lama: 4000,
    Gambar: BukaSkripsi,
  },
  {
    judul: "Gulir ke Pembuatan SK Pembimbing",
    keterangan: "Tekan Cetak SK di nomor 7. Tanggal di tombolnya adalah tanggal SK-mu.",
    lama: 5600,
    Gambar: CetakSk,
  },
  {
    judul: "Simpan sebagai PDF",
    keterangan: "Pilih Save as PDF, lalu tekan Save. SK berlaku 6 bulan; kalau lewat, perbarui lewat Isi Form Layanan di nomor 8.",
    lama: 6600,
    Gambar: SimpanPdf,
  },
];
