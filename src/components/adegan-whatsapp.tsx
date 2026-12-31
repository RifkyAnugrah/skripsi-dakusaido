import type { ReactNode } from "react";
import { CONTOH } from "@/lib/contoh";
import { Teks, TINGGI } from "./adegan-bagian";
import type { Seminar } from "./adegan-berita-acara";
import { ketikBaris, MERAH } from "./adegan-my-sams";
import { JADWAL, NAMA_SEMINAR } from "./adegan-undangan";

/** Bagian tiruan WhatsApp yang dipakai bersama oleh beberapa peragaan. Semua isinya contoh. */
const HIJAU_WA = "#0b6b57";
export const WHATSAPP = "web.whatsapp.com";

export function Obrolan({ nama, children }: { nama: string; children: ReactNode }) {
  return (
    <>
      {children}
      <rect y={20} width={360} height={30} fill={HIJAU_WA} />
      <circle cx={22} cy={35} r={10} fill="#fff" opacity={0.25} />
      <path d="M22 35.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2M15 41.6q1.4-4.4 7-4.4t7 4.4" fill="#fff" />
      <text x={40} y={39.5} fontSize={12} fontWeight={700} fill="#fff">
        {nama}
      </text>
    </>
  );
}

/** Kolom mengetik di bawah obrolan. Tingginya mengikuti banyaknya baris. */
export function KolomPesan({ isi, aktif = false, tekan = false }: { isi: string[]; aktif?: boolean; tekan?: boolean }) {
  const tinggi = Math.max(isi.length, 1) * 13 + 11;
  const y = TINGGI - 6 - tinggi;
  return (
    <g>
      <rect y={y - 6} width={360} height={tinggi + 12} className="fill-kunci" />
      <path d={`M20 ${TINGGI - 24}v12M14 ${TINGGI - 18}h12`} strokeWidth={2} strokeLinecap="round" className="stroke-tinta" />
      <rect x={38} y={y} width={280} height={tinggi} rx={10} strokeWidth={aktif ? 1.8 : 1} className={`fill-kartu ${aktif ? "stroke-tautan" : "stroke-garis"}`} />
      {isi.length ? (
        isi.map((baris, i) => (
          <Teks key={i} x={48} y={y + 16 + i * 13} besar={10}>
            {baris}
          </Teks>
        ))
      ) : (
        <Teks x={48} y={y + 16} besar={10} warna="fill-redup">
          Ketik pesan
        </Teks>
      )}
      <circle cx={339} cy={TINGGI - 18} r={12} fill={HIJAU_WA} />
      {tekan && <circle cx={339} cy={TINGGI - 18} r={12} fill="#000" opacity={0.25} />}
      <path d={`m333.5 ${TINGGI - 23.5} 12 5.5-12 5.5 1.8-5.5Z`} fill="#fff" />
    </g>
  );
}

export const Gelembung = ({ x, y, lebar, tinggi, milikku = false }: { x: number; y: number; lebar: number; tinggi: number; milikku?: boolean }) => (
  <>
    <rect x={x} y={y} width={lebar} height={tinggi} rx={9} className="fill-kartu stroke-garis" />
    {milikku && <rect x={x} y={y} width={lebar} height={tinggi} rx={9} fill="#25a35a" opacity={0.26} />}
  </>
);

export const Terkirim = ({ x, y }: { x: number; y: number }) => (
  <path d={`m${x} ${y} 2.6 2.6 5-5.4M${x + 5} ${y + 1.4}l1.2 1.2 5-5.4`} fill="none" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" className="stroke-tautan" />
);

/** Yang sudah diketik saja, supaya kolomnya memanjang mengikuti tulisannya. */
export const sedangDiketik = (baris: string[], n: number) => ketikBaris(baris, n).filter(Boolean);

export const PesanKu = ({ x, y, lebar, isi, n }: { x: number; y: number; lebar: number; isi: string[]; n: number }) =>
  n > 0 && (
    <g opacity={n} transform={`translate(0 ${((1 - n) * 14).toFixed(1)})`}>
      <Gelembung x={x} y={y} lebar={lebar} tinggi={isi.length * 13 + 18} milikku />
      {isi.map((baris, i) => (
        <Teks key={baris} x={x + 10} y={y + 16 + i * 13} besar={10}>
          {baris}
        </Teks>
      ))}
      <Terkirim x={x + lebar - 20} y={y + isi.length * 13 + 10} />
    </g>
  );

export const KartuPdf = ({ x, y, lebar, nama, rincian }: { x: number; y: number; lebar: number; nama: string; rincian: string }) => (
  <g>
    <rect x={x} y={y} width={lebar} height={34} rx={6} className="fill-latar" />
    <rect x={x + 7} y={y + 6} width={22} height={22} rx={3} fill={MERAH} />
    <text x={x + 18} y={y + 20.5} fontSize={8.6} fontWeight={800} textAnchor="middle" fill="#fff">
      PDF
    </text>
    <Teks x={x + 37} y={y + 15} tebal>
      {nama}
    </Teks>
    <Teks x={x + 37} y={y + 27} besar={9.4} warna="fill-redup">
      {rincian}
    </Teks>
  </g>
);

/** Teks undangan dari admin, diringkas. Tautan Zoom selalu di baris terakhir. */
const teksAdmin = (seminar: Seminar) => {
  const { hari, tanggal, jam } = JADWAL[seminar];
  return [
    "Kepada Yth. pembimbing dan penguji,",
    `mengundang untuk mengikuti ${NAMA_SEMINAR[seminar]}:`,
    `Nama: ${CONTOH.nama}, NIM: ${CONTOH.nim}`,
    `Waktu: ${hari}, ${tanggal}, ${jam}`,
    "Tautan Zoom: zoom.us/j/...",
  ];
};

export const TeksAdmin = ({ x, y, seminar }: { x: number; y: number; seminar: Seminar }) =>
  teksAdmin(seminar).map((baris, i, semua) => (
    <Teks key={baris} x={x} y={y + i * 13} besar={10} tebal={i === semua.length - 1} warna={i === semua.length - 1 ? "fill-tautan" : "fill-tinta"}>
      {baris}
    </Teks>
  ));
