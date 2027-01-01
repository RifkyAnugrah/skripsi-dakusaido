import type { ReactNode } from "react";
import { JALUR_KURSOR } from "./ikon";

/**
 * Bagian gambar untuk tiruan situs kampus di dalam peragaan. Tiap adegan digambar dari
 * waktunya saja (milidetik sejak adegan dimulai), jadi bisa dijeda dan diulang dari mana pun.
 */
export const LEBAR = 360;
export const TINGGI = 262;

/** `alamat` diisi bila adegannya di situs lain daripada adegan-adegan di sekitarnya. */
export type Adegan = { judul: string; keterangan: string; lama: number; alamat?: string; Gambar: (p: { t: number }) => ReactNode };

/** 0 sebelum `mulai`, lalu naik sampai 1 selama `lama`. */
export const maju = (t: number, mulai: number, lama: number) => Math.min(Math.max((t - mulai) / lama, 0), 1);
export const halus = (n: number) => n * n * (3 - 2 * n);
export const ketik = (teks: string, n: number) => teks.slice(0, Math.round(teks.length * n));

export function Teks({
  x,
  y,
  besar = 10.5,
  tebal = false,
  tengah = false,
  warna = "fill-tinta",
  children,
}: {
  x: number;
  y: number;
  besar?: number;
  tebal?: boolean;
  tengah?: boolean;
  warna?: string;
  children: ReactNode;
}) {
  return (
    <text x={x} y={y} fontSize={besar} fontWeight={tebal ? 700 : 500} textAnchor={tengah ? "middle" : "start"} className={warna}>
      {children}
    </text>
  );
}

export const Centang = ({ x, y, n = 1, r = 6 }: { x: number; y: number; n?: number; r?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${(halus(n) * r) / 6})`}>
    <circle r={6} className="fill-utama" />
    <path d="m-2.8 .2 2 2L3-2" fill="none" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="stroke-atas-utama" />
  </g>
);

export const Tombol = ({ x, y, lebar, tekan = false, children }: { x: number; y: number; lebar: number; tekan?: boolean; children: ReactNode }) => (
  <g>
    <rect x={x} y={y} width={lebar} height={26} rx={7} className={tekan ? "fill-aksi-sorot" : "fill-aksi"} />
    <text x={x + lebar / 2} y={y + 17} fontSize={11} fontWeight={700} textAnchor="middle" fill="#fff">
      {children}
    </text>
  </g>
);

/** Letak kursor pada waktu tertentu: [waktu sampai, x, y]. */
type Titik = [number, number, number];

function letakKursor(jalur: Titik[], t: number): [number, number] {
  const i = jalur.findIndex(([sampai]) => sampai > t);
  if (i === 0) return [jalur[0][1], jalur[0][2]];
  if (i < 0) return [jalur[jalur.length - 1][1], jalur[jalur.length - 1][2]];
  const [[t0, x0, y0], [t1, x1, y1]] = [jalur[i - 1], jalur[i]];
  const n = halus((t - t0) / (t1 - t0));
  return [x0 + (x1 - x0) * n, y0 + (y1 - y0) * n];
}

export function Kursor({ t, jalur, klik = [] }: { t: number; jalur: Titik[]; klik?: number[] }) {
  const [x, y] = letakKursor(jalur, t);
  const terakhir = klik.findLast((k) => t >= k);
  const riak = terakhir === undefined ? 1 : maju(t, terakhir, 450);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {riak < 1 && <circle r={4 + riak * 14} fill="none" strokeWidth={2.5} opacity={1 - riak} className="stroke-utama" />}
      <path
        d={JALUR_KURSOR}
        transform={riak < 0.35 ? "scale(.86)" : undefined}
        fill="#fff"
        stroke="#14181e"
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
    </g>
  );
}

export function Isian({ x, y, lebar, label, isi, aktif = false, terkunci = false, tinggi = 24 }: { x: number; y: number; lebar: number; label: string; isi: string[]; aktif?: boolean; terkunci?: boolean; tinggi?: number }) {
  return (
    <g>
      <Teks x={x} y={y} tebal>
        {label}
      </Teks>
      <rect x={x} y={y + 6} width={lebar} height={tinggi} rx={6} strokeWidth={aktif ? 1.8 : 1} className={`${terkunci ? "fill-kunci" : "fill-latar"} ${aktif ? "stroke-tautan" : "stroke-garis"}`} />
      {isi.map((baris, i) => (
        <Teks key={i} x={x + 8} y={y + 22 + i * 14}>
          {baris}
        </Teks>
      ))}
    </g>
  );
}

/** Penjelasan satu status pengajuan; yang sedang berlaku tampil menyala. */
export const KartuStatus = ({ x, aktif, judul, isi, children }: { x: number; aktif: boolean; judul: string; isi: string[]; children: ReactNode }) => (
  <g opacity={aktif ? 1 : 0.55}>
    <rect x={x} y={150} width={148} height={88} rx={10} strokeWidth={aktif ? 1.8 : 1} className={aktif ? "fill-utama/20 stroke-tautan" : "fill-kartu stroke-garis"} />
    {children}
    <Teks x={x + 32} y={174} besar={12} tebal>
      {judul}
    </Teks>
    {isi.map((baris, i) => (
      <Teks key={baris} x={x + 12} y={196 + i * 14} besar={10}>
        {baris}
      </Teks>
    ))}
  </g>
);

export const IkonJam = ({ x, y }: { x: number; y: number }) => (
  <path d={`M${x - 6} ${y}a6 6 0 1 0 12 0a6 6 0 1 0-12 0M${x} ${y - 3.4}v3.6l2.4 1.5`} fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="stroke-tinta" />
);

/** Jendela pemilih berkas; berkas pertama yang dipilih. `tampak`: 0 sampai 1. */
export function PilihBerkas({ x, y, berkas, dipilih, tampak }: { x: number; y: number; berkas: [nama: string, ukuran: string][]; dipilih: boolean; tampak: number }) {
  if (tampak <= 0) return null;
  return (
    <g opacity={tampak} transform={`translate(${x} ${y})`}>
      <rect width={236} height={122} rx={10} strokeWidth={1.2} className="fill-popup stroke-garis-tegas" />
      <Teks x={14} y={20} besar={11.5} tebal>
        Pilih berkas
      </Teks>
      {dipilih && <rect x={8} y={28} width={220} height={26} rx={6} className="fill-utama/25" />}
      {berkas.map(([nama, ukuran], i) => (
        <g key={nama}>
          <path d={`M18 ${34 + i * 28}h7l4 4v10h-11Z`} fill="none" strokeWidth={1.3} strokeLinejoin="round" className="stroke-tautan" />
          <Teks x={38} y={45 + i * 28}>{nama}</Teks>
          <text x={220} y={45 + i * 28} fontSize={9.8} textAnchor="end" className="fill-redup">
            {ukuran}
          </text>
        </g>
      ))}
    </g>
  );
}

const PanahBawah = ({ x, y }: { x: number; y: number }) => (
  <path d={`m${x} ${y} 4 4 4-4`} fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="stroke-redup" />
);

/**
 * Jendela cetak browser di atas halamannya. Isinya kertas yang digambar 160 x 212.
 * `hanya`: nomor halaman yang diketik setelah Custom dipilih di Pages.
 */
export function JendelaCetak({ tampak, sorotTujuan = false, hanya, simpan, tersimpan, pesan, children }: { tampak: number; sorotTujuan?: boolean; hanya?: string; simpan: boolean; tersimpan: number; pesan: string; children: ReactNode }) {
  if (tampak <= 0) return null;
  return (
    <g opacity={tampak}>
      <rect y={20} width={360} height={TINGGI - 20} fill="#0c0f13" opacity={0.6} />
      <rect x={14} y={28} width={332} height={228} rx={8} className="fill-popup stroke-garis-tegas" />
      <path d="M22 28h184v228h-184a8 8 0 0 1-8-8v-212a8 8 0 0 1 8-8" fill="#5f666e" />
      <g transform="translate(30 36)">{children}</g>
      <Teks x={218} y={50} besar={13} tebal>
        Print
      </Teks>
      <Teks x={218} y={72} besar={9.8} warna="fill-redup">
        Destination
      </Teks>
      <rect x={218} y={78} width={116} height={26} rx={6} strokeWidth={sorotTujuan ? 1.8 : 1} className={`fill-latar ${sorotTujuan ? "stroke-tautan" : "stroke-garis"}`} />
      <Teks x={226} y={95} tebal>
        Save as PDF
      </Teks>
      <PanahBawah x={320} y={89} />
      <Teks x={218} y={124} besar={9.8} warna="fill-redup">
        Pages
      </Teks>
      {hanya === undefined ? (
        <>
          <rect x={218} y={130} width={116} height={26} rx={6} className="fill-latar stroke-garis" />
          <Teks x={226} y={147}>All</Teks>
        </>
      ) : (
        <>
          <rect x={218} y={130} width={70} height={26} rx={6} className="fill-latar stroke-garis" />
          <Teks x={226} y={147}>Custom</Teks>
          <PanahBawah x={274} y={141} />
          <rect x={294} y={130} width={40} height={26} rx={6} strokeWidth={1.8} className="fill-latar stroke-tautan" />
          <Teks x={314} y={147} besar={11.5} tebal tengah>
            {hanya}
          </Teks>
        </>
      )}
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
            {pesan}
          </Teks>
        </g>
      )}
    </g>
  );
}

/** Kode QR hiasan; tidak berisi apa-apa. */
const QR = ["1110111", "1010101", "1110011", "0001100", "1110101", "1011010", "1110111"];

export const KodeQr = ({ x, y, besar }: { x: number; y: number; besar: number }) => (
  <g transform={`translate(${x} ${y}) scale(${besar / 7})`} fill="#0a0a0a">
    {QR.flatMap((baris, b) => [...baris].map((k, i) => k === "1" && <rect key={`${b}-${i}`} x={i} y={b} width={1.02} height={1.02} />))}
  </g>
);

/** Kolom kode captcha dengan gambarnya di sebelah kanan. `n`: seberapa banyak yang sudah diketik. */
export function Captcha({ x, y, lebar = 158, kode, n }: { x: number; y: number; lebar?: number; kode: string; n: number }) {
  const kolom = lebar - 74;
  return (
    <g>
      <rect x={x} y={y} width={kolom} height={26} rx={6} strokeWidth={n > 0 && n < 1 ? 1.8 : 1} className={`fill-latar ${n > 0 && n < 1 ? "stroke-tautan" : "stroke-garis"}`} />
      <Teks x={x + 8} y={y + 17} warna={n > 0 ? "fill-tinta" : "fill-redup"}>
        {n > 0 ? ketik(kode, n) : "Kode captcha"}
      </Teks>
      <rect x={x + kolom + 6} y={y} width={68} height={26} rx={6} className="fill-kunci" />
      {[...kode].map((huruf, i) => (
        <text
          key={i}
          transform={`translate(${x + kolom + 16 + i * 14} ${y + 18 + (i % 2) * 2}) rotate(${[-14, 10, -8, 16][i % 4]})`}
          fontSize={14}
          fontWeight={800}
          className="fill-tautan"
        >
          {huruf}
        </text>
      ))}
      <path d={`M${x + kolom + 10} ${y + 17}q16-14 30-3t30-6`} fill="none" strokeWidth={1.2} className="stroke-redup" />
    </g>
  );
}

/** Bingkai gambarnya; bilah alamat browser hanya tampil bila `alamat` diisi. */
export const Jendela = ({ alamat, children }: { alamat?: string; children: ReactNode }) => (
  <svg viewBox={`0 0 ${LEBAR} ${TINGGI}`} aria-hidden className="block w-full">
    <rect width={LEBAR} height={TINGGI} className="fill-latar" />
    {children}
    {alamat && (
      <>
        <rect width={LEBAR} height={20} className="fill-kunci" />
        {[12, 22, 32].map((x) => (
          <circle key={x} cx={x} cy={10} r={3} className="fill-garis-tegas" />
        ))}
        <rect x={44} y={4} width={200} height={12} rx={6} className="fill-kartu" />
        <Teks x={52} y={13} besar={8.6} warna="fill-redup">
          {alamat}
        </Teks>
      </>
    )}
  </svg>
);
