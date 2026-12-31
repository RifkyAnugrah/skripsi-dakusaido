import type { ReactNode } from "react";
import { CONTOH } from "@/lib/contoh";
import { Centang, IkonJam, Isian, KartuStatus, ketik, Kursor, maju, PilihBerkas, Teks, TINGGI, type Adegan } from "./adegan-bagian";

/** Bagian tiruan MY SAMS yang dipakai bersama oleh beberapa peragaan. Semua datanya contoh. */
const SANDI = "••••••••";

/** Warna situsnya, dipakai di kedua tema. */
const ORANYE = "#d8401b";
export const HIJAU = "#2e7d32";
export const JINGGA = "#a85a00";
export const MERAH = "#c62828";

export const sedang = (n: number) => n > 0 && n < 1;

export function TombolWarna({ x, y, lebar, tinggi = 20, besar = 9.4, warna, tekan = false, children }: { x: number; y: number; lebar: number; tinggi?: number; besar?: number; warna: string; tekan?: boolean; children: ReactNode }) {
  return (
    <g>
      <rect x={x} y={y} width={lebar} height={tinggi} rx={5} fill={warna} />
      {tekan && <rect x={x} y={y} width={lebar} height={tinggi} rx={5} fill="#000" opacity={0.25} />}
      <text x={x + lebar / 2} y={y + tinggi / 2 + besar * 0.36} fontSize={besar} fontWeight={700} textAnchor="middle" fill="#fff">
        {children}
      </text>
    </g>
  );
}

const MENU = ["Layanan Akademik", "Bimbingan PA", "Bimbingan Skripsi", "Panduan Skripsi/TA", "Nilai Seminar/Ujian", "Atur Profil"];

export const Kepala = () => (
  <>
    <rect y={20} width={360} height={26} fill={ORANYE} />
    <text x={12} y={37} fontSize={11.5} fontWeight={800} fill="#fff">
      MY-SAMS
    </text>
    <path d="M322 37h9q-1.6-1.6-1.6-5a2.9 2.9 0 0 0-5.8 0q0 3.4-1.6 5M325.5 39.2h2" fill="none" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M343 28.5h6v9h-6M338 33h7m-2.2-2.2 2.2 2.2-2.2 2.2" fill="none" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

/** Kepala dan menu kiri situsnya. Digambar terakhir, supaya isi halaman tergulir di bawahnya. */
export function Bingkai({ aktif }: { aktif: number }) {
  return (
    <>
      <Kepala />
      <rect y={46} width={106} height={TINGGI - 46} className="fill-kartu" />
      <rect y={46} width={106} height={40} fill="#8a1f4d" />
      <text x={10} y={64} fontSize={9.8} fontWeight={700} fill="#fff">
        {CONTOH.nama}
      </text>
      <text x={10} y={77} fontSize={9.4} fill="#fff">
        {CONTOH.nim}
      </text>
      {MENU.map((nama, i) => (
        <g key={nama}>
          {i === aktif && <rect y={94 + i * 26} width={3} height={20} fill={ORANYE} />}
          <Teks x={10} y={107 + i * 26} besar={9.6} tebal={i === aktif} warna={i === aktif ? "fill-tinta" : "fill-redup"}>
            {nama}
          </Teks>
        </g>
      ))}
      <path d="M106 86v176" className="stroke-garis" />
    </>
  );
}

const KARTU = [
  ["SKRIPSI/TA", "Tahap skripsi", ORANYE],
  ["DAFTAR NILAI", "Seminar & Ujian", "#3f4bb0"],
  ["JADWAL KULIAH", "Isi Monitoring", "#8e14a0"],
  ["PENGADUAN", "Ayo Berani Lapor!", "#c40a5a"],
  ["PRESTASI", "Mahasiswa", HIJAU],
  ["PKM FT-UNM", "Kreativitas", "#0b7d68"],
];

/** Halaman depan setelah masuk. `sorot`: yang sudah ditekan. */
export const HalamanDepan = ({ sorot }: { sorot?: "skripsi" | "layanan" }) => (
  <>
    {KARTU.map(([nama, isi, warna], i) => {
      const [x, y] = [114 + (i % 2) * 121, 58 + Math.floor(i / 2) * 50];
      return (
        <g key={nama} opacity={sorot && !(sorot === "skripsi" && i === 0) ? 0.45 : 1}>
          <rect x={x} y={y} width={115} height={42} rx={5} fill={warna} />
          <text x={x + 10} y={y + 18} fontSize={10.2} fontWeight={800} fill="#fff">
            {nama}
          </text>
          <text x={x + 10} y={y + 32} fontSize={9.4} fill="#fff">
            {isi}
          </text>
        </g>
      );
    })}
    {sorot === "skripsi" && <rect x={111.5} y={55.5} width={120} height={47} rx={7} fill="none" strokeWidth={2.4} className="stroke-tautan" />}
    <rect x={114} y={210} width={236} height={70} rx={6} className="fill-kartu stroke-garis" />
    <Teks x={122} y={230} tebal>
      Daftar Layanan
    </Teks>
    <TombolWarna x={224} y={216} lebar={118} warna={JINGGA} tekan={sorot === "layanan"}>
      Ajukan Layanan Baru
    </TombolWarna>
    {sorot === "layanan" && <rect x={221.5} y={213.5} width={123} height={25} rx={7} fill="none" strokeWidth={2.4} className="stroke-tautan" />}
    {[244, 254].map((y, i) => (
      <rect key={y} x={122} y={y} width={i ? 150 : 220} height={4} rx={2} className="fill-kunci" />
    ))}
    <Bingkai aktif={0} />
  </>
);

function KolomMasuk({ y, petunjuk, isi, aktif }: { y: number; petunjuk: string; isi: string; aktif: boolean }) {
  return (
    <g>
      <rect x={106} y={y} width={148} height={26} rx={6} fill={isi ? "#e8eefb" : "#6f7b87"} stroke={aktif ? "#fff" : "#97a1ab"} strokeWidth={aktif ? 1.8 : 1} />
      <text x={115} y={y + 17} fontSize={10.5} fontWeight={500} fill={isi ? "#14181e" : "#fff"}>
        {isi || petunjuk}
      </text>
    </g>
  );
}

function Masuk({ t }: { t: number }) {
  const [nim, sandi] = [maju(t, 700, 700), maju(t, 2000, 600)];
  const berhasil = maju(t, 3500, 300);
  return (
    <>
      <rect y={20} width={360} height={TINGGI - 20} fill="#36424e" />
      <rect x={90} y={32} width={180} height={218} rx={14} fill="#54606c" stroke="#7d8894" />
      <circle cx={180} cy={59} r={14} fill="none" stroke="#fff" strokeWidth={1.8} />
      <path d="M180 54.5v11M180 54.5q-4-2.6-8-1v10.4q4-1.5 8 1.1 4-2.6 8-1.1V53.5q-4-1.6-8 1" fill="none" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
      <text x={180} y={92} fontSize={14} fontWeight={800} textAnchor="middle" fill="#fff">
        MY-SAMS
      </text>
      <text x={180} y={107} fontSize={9.6} fontWeight={500} textAnchor="middle" fill="#fff">
        Fakultas Teknik UNM
      </text>
      <KolomMasuk y={120} petunjuk="Username" isi={ketik(CONTOH.nim, nim)} aktif={sedang(nim)} />
      <KolomMasuk y={154} petunjuk="Password" isi={ketik(SANDI, sandi)} aktif={sedang(sandi)} />
      {berhasil > 0 ? (
        <g opacity={berhasil}>
          <Centang x={136} y={207} n={berhasil} r={7} />
          <text x={149} y={211} fontSize={11.5} fontWeight={700} fill="#fff">
            Berhasil masuk
          </text>
        </g>
      ) : (
        <TombolWarna x={106} y={194} lebar={148} tinggi={26} besar={11} warna="#e0274f" tekan={t > 3100}>
          SIGN IN
        </TombolWarna>
      )}
      <Kursor
        t={t}
        klik={[600, 1900, 3100]}
        jalur={[[0, 330, 242], [500, 226, 136], [1400, 226, 136], [1800, 226, 170], [2600, 226, 170], [2950, 216, 210], [3500, 216, 210], [4100, 310, 236]]}
      />
    </>
  );
}

export const MASUK_MY_SAMS: Adegan = {
  judul: "Masuk ke MY SAMS",
  keterangan: "Isi Username dengan NIM, lalu Password, dan tekan Sign In.",
  lama: 4700,
  Gambar: Masuk,
};

const TambahLayanan = ({ t }: { t: number }) => (
  <>
    <HalamanDepan sorot={t > 2200 ? "layanan" : undefined} />
    <Kursor t={t} klik={[2200]} jalur={[[500, 310, 90], [1800, 296, 230], [2700, 296, 230], [3500, 250, 180]]} />
  </>
);

export const TAMBAH_LAYANAN: Adegan = {
  judul: "Tekan Ajukan Layanan Baru",
  keterangan: "Tombolnya ada di bagian Daftar Layanan, di halaman depan.",
  lama: 4000,
  Gambar: TambahLayanan,
};

export const PanahPilihan = ({ y }: { y: number }) => (
  <path d={`m332 ${y} 4 4 4-4`} fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="stroke-redup" />
);

export const LAYANAN_LAINNYA = "Layanan Lainnya";

/** Diringkas dari daftar aslinya; Layanan Lainnya ada di paling bawah. */
export const SAMPAI_LAYANAN_LAINNYA = [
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
  LAYANAN_LAINNYA,
];

const TERLIHAT = 6;

/** Memilih `layanan`, yang harus termasuk enam nama terakhir di `daftar`, lalu persyaratannya muncul. */
export function PilihLayanan({ t, layanan, daftar, syarat }: { t: number; layanan: string; daftar: string[]; syarat: string[] }) {
  const terbuka = t > 900 && t < 3800;
  const dipilih = t >= 3800;
  const tersembunyi = daftar.length - TERLIHAT;
  const yPilihan = 133 + (daftar.indexOf(layanan) - tersembunyi) * 21;
  const gulir = Math.round(maju(t, 1500, 1300) * tersembunyi);
  const muncul = maju(t, 4100, 300);
  return (
    <>
      <rect x={106} y={46} width={254} height={TINGGI - 46} className="fill-kartu" />
      <Teks x={116} y={65} besar={11.5} tebal>
        Tambah Layanan Baru
      </Teks>
      <Isian x={116} y={85} lebar={232} label="Pilih Jenis Layanan" aktif={terbuka} isi={[dipilih ? layanan : daftar[0]]} />
      <PanahPilihan y={101} />
      {terbuka && (
        <g>
          <rect x={116} y={118} width={232} height={TERLIHAT * 21 + 8} rx={6} strokeWidth={1.2} className="fill-popup stroke-garis-tegas" />
          {daftar.slice(gulir, gulir + TERLIHAT).map((nama, i) => {
            const tuju = nama === layanan;
            return (
              <g key={nama}>
                {tuju && t > 3200 && <rect x={120} y={122 + i * 21} width={216} height={21} rx={4} className="fill-utama/30" />}
                <Teks x={126} y={136 + i * 21} besar={10} tebal={tuju}>
                  {nama}
                </Teks>
              </g>
            );
          })}
          <rect x={340} y={124 + (gulir / tersembunyi) * 56} width={4} height={66} rx={2} className="fill-garis-tegas" />
        </g>
      )}
      {muncul > 0 && (
        <g opacity={muncul}>
          <rect x={116} y={130} width={232} height={40 + syarat.length * 14} rx={4} fill="none" stroke={MERAH} strokeWidth={1.4} />
          <path d="M116 130h232v24h-232Z" fill={MERAH} />
          <text x={125} y={146} fontSize={10} fontWeight={700} fill="#fff">
            Baca persyaratannya
          </text>
          {syarat.map((baris, i) => (
            <Teks key={baris} x={125} y={170 + i * 14}>
              {baris}
            </Teks>
          ))}
        </g>
      )}
      <Bingkai aktif={0} />
      <Kursor t={t} klik={[900, 3800]} jalur={[[200, 250, 180], [750, 300, 104], [1300, 300, 104], [1600, 262, 176], [2800, 262, 176], [3300, 230, yPilihan], [4100, 230, yPilihan], [4900, 318, 232]]} />
    </>
  );
}

/** Mengetik beberapa baris berurutan. */
export function ketikBaris(baris: string[], n: number): string[] {
  let sisa = Math.round(baris.join("").length * n);
  return baris.map((teks) => {
    const isi = teks.slice(0, sisa);
    sisa = Math.max(sisa - teks.length, 0);
    return isi;
  });
}

/** Menulis detail yang panjang, sampai delapan baris. Lanjutannya `FormulirLayanan` mulai dari `DETAIL_TERISI`. */
export function TulisDetail({ t, layanan, detail }: { t: number; layanan: string; detail: string[] }) {
  const n = maju(t, 800, 4800);
  const tinggi = 16 + Math.max(detail.length, 7) * 14;
  return (
    <>
      <rect x={106} y={46} width={254} height={TINGGI - 46} className="fill-kartu" />
      <Isian x={116} y={62} lebar={232} label="Jenis Layanan" isi={[layanan]} />
      <PanahPilihan y={78} />
      <Isian x={116} y={107} lebar={232} tinggi={tinggi} label="Detail Layanan" aktif={sedang(n)} isi={ketikBaris(detail, n)} />
      <Isian x={116} y={129 + tinggi} lebar={232} tinggi={25} label="File Pendukung" isi={[]} />
      <Bingkai aktif={0} />
      <Kursor t={t} klik={[700]} jalur={[[0, 318, 232], [550, 326, 196], [5800, 326, 196], [6500, 290, 238]]} />
    </>
  );
}

type Berkas = [nama: string, ukuran: string];

/** Detailnya sudah terisi pada milidetik ini; sesudahnya tinggal mengunggah dan mengirim. */
export const DETAIL_TERISI = 3800;

/** Menulis detail, mengunggah berkas pertama di `berkas`, lalu menekan Tambah. */
export function FormulirLayanan({ t, layanan, detail: baris, berkas }: { t: number; layanan: string; detail: string[]; berkas: Berkas[] }) {
  const detail = maju(t, 800, 2900);
  const unggah = maju(t, 6000, 600);
  const diajukan = maju(t, 7900, 300);
  return (
    <>
      <rect x={106} y={46} width={254} height={TINGGI - 46} className="fill-kartu" />
      <Isian x={116} y={62} lebar={232} label="Jenis Layanan" isi={[layanan]} />
      <PanahPilihan y={78} />
      <Isian x={116} y={107} lebar={232} tinggi={70} label="Detail Layanan" aktif={sedang(detail)} isi={ketikBaris(baris, detail)} />
      <Isian x={116} y={198} lebar={232} tinggi={25} label="File Pendukung" isi={[]} />
      <text x={348} y={198} fontSize={9.6} textAnchor="end" className="fill-redup">
        PDF, maks. 1 MB
      </text>
      {unggah > 0 ? (
        <>
          <Teks x={124} y={220} tebal>
            {berkas[0][0]}
          </Teks>
          <rect x={116} y={225.5} width={232 * unggah} height={3.5} rx={1.75} className="fill-utama" />
          <Centang x={336} y={215} n={maju(t, 6600, 200)} />
        </>
      ) : (
        <>
          <path d="M122 204h60v25h-60a6 6 0 0 1-6-6v-13a6 6 0 0 1 6-6" className="fill-kunci" />
          <Teks x={122} y={220} besar={9.8} tebal>
            Choose File
          </Teks>
          <Teks x={190} y={220} besar={9.8} warna="fill-redup">
            No file chosen
          </Teks>
        </>
      )}
      <TombolWarna x={116} y={235} lebar={66} tinggi={22} besar={10.2} warna={MERAH} tekan={t > 7700}>
        TAMBAH
      </TombolWarna>
      {diajukan > 0 && (
        <g opacity={diajukan}>
          <Centang x={200} y={246} n={diajukan} r={6.5} />
          <Teks x={212} y={250} besar={11} tebal>
            Berhasil diajukan
          </Teks>
        </g>
      )}
      <Bingkai aktif={0} />
      <PilihBerkas x={112} y={64} berkas={berkas} dipilih={t > 5400} tampak={maju(t, 4600, 200) - maju(t, 5850, 200)} />
      <Kursor
        t={t}
        klik={[700, 4500, 5700, 7700]}
        jalur={[[0, 318, 232], [550, 320, 150], [3800, 320, 150], [4300, 152, 219], [4700, 152, 219], [5500, 250, 108], [5900, 250, 108], [6700, 290, 244], [7000, 290, 244], [7500, 158, 248], [8000, 158, 248], [8600, 318, 236]]}
      />
    </>
  );
}

export const Lencana = ({ x, y, lebar, warna, children }: { x: number; y: number; lebar: number; warna: string; children: string }) => (
  <g>
    <rect x={x} y={y} width={lebar} height={19} rx={5} fill={warna} />
    <text x={x + lebar / 2} y={y + 13} fontSize={10} fontWeight={700} textAnchor="middle" fill="#fff">
      {children}
    </text>
  </g>
);

/** Daftar Layanan di halaman depan, tanpa menu kirinya supaya kolom Status terbaca. */
export const DaftarLayanan = ({ layanan, tinggi }: { layanan: string; tinggi: number }) => (
  <>
    <Kepala />
    <Teks x={16} y={63} besar={12} tebal>
      Daftar Layanan
    </Teks>
    <rect x={16} y={71} width={328} height={tinggi} rx={8} className="fill-kartu stroke-garis" />
    <path d="M16 91h328" className="stroke-garis" />
    <Teks x={26} y={85} besar={9.8} tebal warna="fill-redup">
      Jenis Layanan
    </Teks>
    <Teks x={190} y={85} besar={9.8} tebal warna="fill-redup">
      Status
    </Teks>
    <Teks x={26} y={110} tebal>
      {layanan}
    </Teks>
  </>
);

const SELESAI = 3600;

/** Status pengajuannya berubah dari Menunggu menjadi Selesai. `sesudah`: penjelasan status Selesai. */
export function StatusLayanan({ t, layanan, sesudah }: { t: number; layanan: string; sesudah: string[] }) {
  const selesai = maju(t, SELESAI, 350);
  const panah = maju(t, 1500, SELESAI - 1500);
  return (
    <>
      <DaftarLayanan layanan={layanan} tinggi={54} />
      <g opacity={1 - selesai}>
        <Lencana x={188} y={97} lebar={72} warna={JINGGA}>
          Menunggu
        </Lencana>
      </g>
      <g opacity={selesai}>
        <Lencana x={188} y={97} lebar={58} warna={HIJAU}>
          Selesai
        </Lencana>
      </g>
      <KartuStatus x={16} aktif={t < SELESAI} judul="Menunggu" isi={["Sudah diajukan,", "menunggu diproses", "admin."]}>
        <IkonJam x={34} y={170} />
      </KartuStatus>
      <path d="M170 194h20" strokeWidth={2.6} strokeLinecap="round" className="stroke-kunci" />
      <path d={`M170 194h${(20 * panah).toFixed(1)}`} strokeWidth={2.6} strokeLinecap="round" className="stroke-utama" />
      <KartuStatus x={196} aktif={t >= SELESAI} judul="Selesai" isi={sesudah}>
        <Centang x={214} y={170} r={6.5} />
      </KartuStatus>
      <Kursor t={t} jalur={[[400, 318, 236], [1200, 280, 112], [4100, 280, 112], [5100, 300, 130]]} />
    </>
  );
}
