import type { ReactNode } from "react";
import { CONTOH } from "@/lib/contoh";
import { Centang, halus, JendelaCetak, KodeQr, Kursor, maju, Teks, TINGGI, type Adegan } from "./adegan-bagian";
import type { Seminar } from "./adegan-berita-acara";
import { DaftarLayanan, HIJAU, Lencana, MASUK_MY_SAMS } from "./adegan-my-sams";

/** Peragaan mengunduh undangan seminar dari tiruan MY SAMS. Semua datanya contoh, termasuk jadwalnya. */
export const JADWAL: Record<Seminar, { hari: string; tanggal: string; jam: string }> = {
  proposal: { hari: "Senin", tanggal: "1 Maret 2027", jam: "10.00" },
  hasil: { hari: "Senin", tanggal: "24 Mei 2027", jam: "10.00" },
};
export const NAMA_SEMINAR: Record<Seminar, string> = { proposal: "Seminar Proposal", hasil: "Seminar Hasil" };

const Kop = ({ children }: { children: ReactNode }) => (
  <>
    <rect width={160} height={212} fill="#fff" />
    <circle cx={18} cy={17} r={8.5} fill="none" stroke="#0a0a0a" strokeWidth={1.4} />
    <path d="M18 14v7M18 14q-2.4-1.6-5-.7v6.5q2.6-.8 5 .8 2.4-1.6 5-.8v-6.5q-2.6-.9-5 .7" fill="none" stroke="#0a0a0a" strokeWidth={0.9} strokeLinejoin="round" />
    <text x={90} y={15} fontSize={9.6} fontWeight={700} textAnchor="middle">
      JURUSAN TIK UNM
    </text>
    <rect x={48} y={20} width={84} height={3.2} rx={1.6} fill="#d3d9e0" />
    <path d="M10 31h140" stroke="#0a0a0a" />
    {children}
  </>
);

/** Baris yang perlu dicocokkan: letak atas dan tingginya di kertas undangan. */
const DICEK: [nama: string, y: number, tinggi: number][] = [
  ["Nama dan NIM", 73, 27],
  ["Judul", 100, 13],
  ["Hari, tanggal, jam", 113, 26],
  ["Tautan Zoom", 139, 14],
];

/** Halaman 1 undangannya, digambar 160 x 212. `dicek`: banyaknya baris yang sudah dicocokkan. */
const Undangan = ({ seminar, dicek = 0 }: { seminar: Seminar; dicek?: number }) => {
  const { hari, tanggal, jam } = JADWAL[seminar];
  return (
    <g fill="#0a0a0a">
      <Kop>
        {DICEK.slice(0, dicek).map(([nama, y, tinggi]) => (
          <rect key={nama} x={6} y={y} width={148} height={tinggi} rx={2} fill="#40b6fe" opacity={0.3} />
        ))}
        <g fontSize={9.2}>
          <text x={80} y={45} fontWeight={700} textAnchor="middle">
            Undangan {NAMA_SEMINAR[seminar]}
          </text>
          <text x={10} y={62}>Yth. Pembimbing dan Penguji</text>
          <text x={10} y={83}>Nama : {CONTOH.nama}</text>
          <text x={10} y={96}>NIM : {CONTOH.nim}</text>
          <text x={10} y={109} fontWeight={700}>
            Judul : Judul Skripsimu
          </text>
          <text x={10} y={122}>
            Hari : {hari}, {tanggal}
          </text>
          <text x={10} y={135}>Waktu : {jam} - Selesai</text>
          <text x={10} y={149}>
            Tempat : <tspan fill="#0b57a0" textDecoration="underline">Zoom Meeting</tspan>
          </text>
          <text x={10} y={167}>Ketua Jurusan</text>
        </g>
        <KodeQr x={10} y={173} besar={30} />
      </Kop>
    </g>
  );
};

const TEKAN = 2400;

function BukaTautan({ t, seminar }: { t: number; seminar: Seminar }) {
  const ditekan = t > TEKAN;
  const muncul = halus(maju(t, TEKAN + 500, 400));
  return (
    <>
      <DaftarLayanan layanan={`Daftar ${NAMA_SEMINAR[seminar]}`} tinggi={104} />
      <Lencana x={188} y={97} lebar={58} warna={HIJAU}>
        Selesai
      </Lencana>
      {["Undangan telah diterbitkan,", "bisa diunduh di link berikut:"].map((baris, i) => (
        <Teks key={baris} x={188} y={129 + i * 12} besar={9.6}>
          {baris}
        </Teks>
      ))}
      <rect x={188} y={148} width={44} height={20} rx={5} strokeWidth={ditekan ? 1.8 : 1} className={ditekan ? "fill-utama/30 stroke-tautan" : "fill-latar stroke-garis-tegas"} />
      <Teks x={210} y={161.5} besar={9.8} tebal tengah>
        LINK
      </Teks>
      {muncul > 0 && (
        <g opacity={muncul}>
          <rect y={20} width={360} height={TINGGI - 20} fill="#5f666e" />
          <g transform={`translate(100 ${(30 + (1 - muncul) * 24).toFixed(1)})`}>
            <Undangan seminar={seminar} />
          </g>
          <path d="M100 250h160v12h-160Z" fill="#fff" />
          <rect x={286} y={122} width={48} height={24} rx={12} fill="#14181e" />
          <text x={310} y={138} fontSize={11} fontWeight={700} textAnchor="middle" fill="#fff">
            1 / 3
          </text>
        </g>
      )}
      <Kursor t={t} klik={[TEKAN]} jalur={[[500, 318, 236], [2100, 212, 160], [3200, 212, 160], [4200, 306, 200]]} />
    </>
  );
}

function CekUndangan({ t, seminar }: { t: number; seminar: Seminar }) {
  const kapan = (i: number) => 900 + i * 1000;
  return (
    <>
      <rect y={20} width={360} height={TINGGI - 20} fill="#5f666e" />
      <g transform="translate(16 29) scale(1.06)">
        <Undangan seminar={seminar} dicek={DICEK.filter((_, i) => t > kapan(i)).length} />
      </g>
      <rect x={202} y={60} width={144} height={144} rx={10} className="fill-popup stroke-garis-tegas" />
      <Teks x={216} y={82} besar={11.5} tebal>
        Sudah benar?
      </Teks>
      {DICEK.map(([nama], i) => {
        const n = maju(t, kapan(i), 300);
        return (
          <g key={nama} opacity={0.45 + n * 0.55}>
            {n > 0 ? <Centang x={221} y={104 + i * 26} n={n} r={6.5} /> : <circle cx={221} cy={104 + i * 26} r={6} fill="none" strokeWidth={1.4} className="stroke-garis-tegas" />}
            <Teks x={234} y={108 + i * 26}>{nama}</Teks>
          </g>
        );
      })}
    </>
  );
}

const SimpanHalaman = ({ t, seminar }: { t: number; seminar: Seminar }) => (
  <>
    <rect y={20} width={360} height={TINGGI - 20} fill="#5f666e" />
    <g transform="translate(16 29) scale(1.06)">
      <Undangan seminar={seminar} />
    </g>
    <JendelaCetak
      tampak={halus(maju(t, 400, 400))}
      sorotTujuan={t > 1200 && t < 2300}
      hanya={t < 2500 ? undefined : t < 3300 ? "" : "1"}
      simpan={t > 4900}
      tersimpan={maju(t, 5200, 300)}
      pesan="Tersimpan"
    >
      <Undangan seminar={seminar} />
    </JendelaCetak>
    <Kursor t={t} klik={[2400, 3000, 4900]} jalur={[[300, 330, 200], [1100, 304, 96], [1700, 304, 96], [2200, 304, 146], [2500, 304, 146], [2900, 320, 148], [3900, 320, 148], [4700, 256, 236], [5400, 256, 236], [6200, 300, 168]]} />
  </>
);

/** Garis pengganti tulisan di kertas kecil: [y, lebar]. */
const BARIS_KECIL = [34, 44, 60, 40, 54, 30].map((lebar, i): [number, number] => [40 + i * 10, lebar]);

/** `kumpul`: ke mana atau kapan lembarnya dikumpulkan; undangan tidak dikumpulkan. */
const HALAMAN: { nama: string[]; tugas: string; kumpul?: string }[] = [
  { nama: ["Undangan"], tugas: "Kirim ke dosen" },
  { nama: ["Berita", "acara"], tugas: "Cetak", kumpul: "lewat MY SAMS" },
  { nama: ["Lembar", "terima naskah"], tugas: "Cetak", kumpul: "setelah ujian tutup" },
];

const PakaiHalaman = ({ t }: { t: number }) => (
  <>
    {HALAMAN.map(({ nama, tugas, kumpul }, i) => {
      const n = maju(t, 500 + i * 900, 350);
      const x = 16 + i * 112;
      return (
        <g key={nama[0]} opacity={0.35 + n * 0.65}>
          <rect x={x} y={34} width={104} height={136} rx={3} fill="#fff" className="stroke-garis-tegas" />
          <text x={x + 52} y={52} fontSize={10.5} fontWeight={700} textAnchor="middle" fill="#0a0a0a">
            {nama.map((baris, b) => (
              <tspan key={baris} x={x + 52} dy={b ? 13 : 0}>
                {baris}
              </tspan>
            ))}
          </text>
          {BARIS_KECIL.map(([y, lebar]) => (
            <rect key={y} x={x + 14} y={y + 38} width={lebar + 20} height={3.4} rx={1.7} fill="#d3d9e0" />
          ))}
          <Teks x={x + 52} y={187} besar={10} tengah warna="fill-redup">
            Halaman {i + 1}
          </Teks>
          <rect x={x + 4} y={197} width={96} height={26} rx={13} className={i ? "fill-kunci" : "fill-utama"} />
          <text x={x + 52} y={214} fontSize={10.5} fontWeight={700} textAnchor="middle" className={i ? "fill-tinta" : "fill-atas-utama"}>
            {tugas}
          </text>
          {kumpul && (
            <g opacity={maju(t, 2300 + i * 900, 350)}>
              <Teks x={x + 52} y={238} besar={10} tengah>
                Dikumpulkan
              </Teks>
              <Teks x={x + 52} y={251} besar={10} tengah tebal>
                {kumpul}
              </Teks>
            </g>
          )}
        </g>
      );
    })}
  </>
);

const buat = (seminar: Seminar): Adegan[] => [
  MASUK_MY_SAMS,
  {
    judul: "Tekan LINK di kolom Status",
    keterangan: "Cari pendaftaranmu di Daftar Layanan. Tautannya muncul kalau statusnya sudah Selesai.",
    lama: 5200,
    Gambar: ({ t }) => <BukaTautan t={t} seminar={seminar} />,
  },
  {
    judul: "Cocokkan isinya",
    keterangan: "Kalau ada nama, judul, jadwal, atau tautan Zoom yang keliru, segera lapor ke admin supaya dikoreksi.",
    lama: 6000,
    Gambar: ({ t }) => <CekUndangan t={t} seminar={seminar} />,
  },
  {
    judul: "Simpan halaman 1 jadi PDF",
    keterangan: "Pilih Save as PDF. Di Pages, pilih Custom dan isi 1, lalu tekan Save. Halaman inilah yang dikirim ke dosen.",
    lama: 7000,
    Gambar: ({ t }) => <SimpanHalaman t={t} seminar={seminar} />,
  },
  {
    judul: "Cetak halaman 2 dan 3",
    keterangan: "Berita acara dikumpulkan lewat MY SAMS setelah seminar. Lembar terima naskah disimpan dulu sampai ujian tutup selesai.",
    lama: 5600,
    Gambar: PakaiHalaman,
  },
];

export const ADEGAN_UNDANGAN = { proposal: buat("proposal"), hasil: buat("hasil") };
