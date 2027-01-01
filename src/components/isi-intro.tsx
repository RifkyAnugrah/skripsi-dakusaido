"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import logoDakusaido from "@/gambar/logo-dakusaido.png";
import { useKurangiGerak } from "@/lib/gerak";
import { bukaTirai, catatIntro } from "@/lib/intro";
import { Confetti } from "./confetti";
import { IkonPanah, JALUR_PESAWAT } from "./ikon";
import type { AngkaIntro } from "./intro";
import { LangitSehari } from "./kapan-saja";
import { MesinLembar } from "./mesin-lembar";
import { TautanTombol, Tombol } from "./tombol";
import "./isi-intro.css";

/** `lama` dalam milidetik; adegan terakhir menunggu pilihan pengguna. */
type Adegan = { lama?: number; judul: string; isi: string };

/** Sama dengan lama `intro-naik` di isi-intro.css. */
const LAMA_TUTUP = 550;

const susunAdegan = (a: AngkaIntro): Adegan[] => [
  {
    lama: 4200,
    judul: "Selamat datang di Skripsi Dakusaido",
    isi: "Teman skripsi mahasiswa JTIK UNM, dari cari judul sampai ambil ijazah.",
  },
  {
    lama: 4600,
    judul: "Skripsi itu banyak urusannya",
    isi: "Lembar, tanda tangan, seminar, bebas lab, sampai bebas pustaka. Gampang ada yang terlewat.",
  },
  {
    lama: 5600,
    judul: "Di sini semuanya sudah diurutkan",
    isi: `${a.tugas} tugas dalam ${a.tahap} tahap. Kerjakan satu per satu, lalu centang.`,
  },
  {
    lama: 7000,
    judul: "Isi sekali, lembarnya siap cetak",
    isi: `Ada ${a.lembar} lembar PDF, format Word untuk ${a.jenis} jenis penelitian, dan ${a.animasi} animasi cara mengurus berkas.`,
  },
  {
    lama: 7000,
    judul: "Buka jam berapa pun",
    isi: `Dari HP atau laptop, tanpa daftar akun. Isinya mengacu ke ${a.rujukan} dokumen dan situs.`,
  },
  { judul: "Yuk, mulai!", isi: "Mau ke mana dulu?" },
];

/** Letak tiap kertas: memencar di sekitar logo, lalu berantakan, lalu urut dalam dua baris. */
const KERTAS: { nama: string; letak: [x: number, y: number, putar: number][] }[] = [
  { nama: "Judul", letak: [[56, 74, -14], [176, 118, -24]] },
  { nama: "SK", letak: [[176, 40, 7], [286, 86, 17]] },
  { nama: "Proposal", letak: [[306, 40, -6], [112, 214, 32]] },
  { nama: "TTD", letak: [[426, 76, 13], [344, 176, -33]] },
  { nama: "Seminar", letak: [[54, 268, 11], [226, 196, 11]] },
  { nama: "Bebas lab", letak: [[178, 304, -8], [388, 262, 24]] },
  { nama: "Ujian", letak: [[304, 304, 6], [176, 276, -14]] },
  { nama: "Ijazah", letak: [[428, 266, -12], [292, 284, -4]] },
];

const gayaKertas = (i: number): CSSProperties => {
  const urut: [number, number, number] = [69 + (i % 4) * 114, 92 + Math.floor(i / 4) * 152, 0];
  return Object.fromEntries([
    ["--urut", i],
    ...[...KERTAS[i].letak, urut].flatMap(([x, y, r], n) => [
      [`--x${n}`, `${x}px`],
      [`--y${n}`, `${y}px`],
      [`--r${n}`, `${r}deg`],
    ]),
  ]);
};

const TumpukanKertas = () => (
  <svg viewBox="0 0 480 340" className="absolute inset-0 size-full overflow-visible">
    {KERTAS.map(({ nama }, i) => (
      <g key={nama} className="intro-kertas" style={gayaKertas(i)}>
        <g className="intro-goyang">
          <rect x={-46} y={-62} width={92} height={124} rx={4} className="fill-white stroke-garis-tegas" strokeWidth={1.2} />
          <path d="M-46 -58Q-46 -62 -42 -62H42Q46 -62 46 -58V-54H-46Z" fill="#1f6fa8" />
          <text y={-18} textAnchor="middle" fill="#0a0a0a" fontSize={17} fontWeight={800}>
            {nama}
          </text>
          <path d="M-32 4H32M-32 16H32M-32 28H8" stroke="#0a0a0a" strokeWidth={4} strokeLinecap="round" opacity={0.14} />
          <g className="intro-cek">
            <circle cx={34} cy={50} r={17} fill="#40b6fe" stroke="#fff" strokeWidth={3} />
            <path d="m26.5 50.5 5 5L41.5 45" fill="none" stroke="#14181e" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </g>
    ))}
    <g className="intro-tanya fill-tautan" textAnchor="middle" fontWeight={800}>
      {[
        [52, 120, 52],
        [438, 104, 64],
        [60, 322, 40],
      ].map(([x, y, besar], i) => (
        <text key={x} x={x} y={y} fontSize={besar} style={{ "--urut": i } as CSSProperties}>
          ?
        </text>
      ))}
    </g>
  </svg>
);

/** Pesawat kertas mengelilingi logo di adegan terakhir. */
const PesawatKeliling = () => (
  <svg viewBox="0 0 480 340" className="absolute inset-0 size-full overflow-visible">
    <g transform="translate(240 170)">
      <g className="intro-keliling" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 -146A146 146 0 0 0 -146 0" className="stroke-utama" strokeWidth={3} strokeDasharray="1 11" />
        <g transform="translate(6 -146) rotate(45) scale(1.9) translate(-12 -12)">
          <path d={JALUR_PESAWAT} className="fill-white stroke-aksi" strokeWidth={1.4} />
        </g>
      </g>
    </g>
  </svg>
);

const Lapis = ({ tampil, className = "", children }: { tampil: boolean; className?: string; children: ReactNode }) => (
  <div data-tampil={tampil} className={`intro-lapis absolute inset-0 grid place-items-center ${className}`}>
    {children}
  </div>
);

export default function IsiIntro({ angka, saatTutup }: { angka: AngkaIntro; saatTutup: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const tulisan = useRef<HTMLDivElement>(null);
  const kurangiGerak = useKurangiGerak();
  const [ke, setKe] = useState(0);
  const [dijeda, setDijeda] = useState(false);
  const [menutup, setMenutup] = useState(false);
  const adegan = susunAdegan(angka);
  const akhir = adegan.length - 1;
  const pindah = (arah: number) => {
    setKe((n) => Math.min(Math.max(n + arah, 0), akhir));
    setDijeda(false);
  };

  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    tulisan.current!.focus({ preventScroll: true });
    bukaTirai();
    return () => d.close();
  }, []);

  // Memakai waktu, bukan akhir animasi, supaya intronya pasti tertutup juga saat gerakan dikurangi.
  useEffect(() => {
    if (!menutup) return;
    const tunggu = setTimeout(saatTutup, kurangiGerak ? 0 : LAMA_TUTUP);
    return () => clearTimeout(tunggu);
  }, [menutup, kurangiGerak, saatTutup]);

  return (
    <dialog
      ref={dialog}
      aria-label="Perkenalan Skripsi Dakusaido"
      data-adegan={ke}
      data-jeda={dijeda}
      onCancel={(e) => {
        e.preventDefault();
        setMenutup(true);
      }}
      onClose={(e) => {
        if (!e.currentTarget.open) saatTutup();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") pindah(1);
        if (e.key === "ArrowLeft") pindah(-1);
      }}
      className={`intro fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-x-hidden overflow-y-auto overscroll-contain bg-latar p-0 text-tinta ${menutup ? "intro-naik" : ""}`}
    >
      {ke === akhir && <Confetti />}
      <div className="mx-auto flex min-h-full max-w-3xl flex-col px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-5">
        <div className="flex items-center gap-2">
          <div aria-hidden className="grid flex-1 auto-cols-fr grid-flow-col gap-1.5">
            {adegan.map(({ judul, lama }, i) => (
              <span key={judul} className="h-1.5 overflow-hidden rounded-full bg-garis">
                {i <= ke && (
                  <span
                    onAnimationEnd={() => pindah(1)}
                    style={{ animationDuration: `${lama}ms` }}
                    className={`block size-full origin-left rounded-full bg-utama ${i === ke && lama && !kurangiGerak ? "intro-waktu" : ""}`}
                  />
                )}
              </span>
            ))}
          </div>
          {ke < akhir && !kurangiGerak && (
            <button
              type="button"
              onClick={() => setDijeda(!dijeda)}
              aria-label={dijeda ? "Putar intro" : "Jeda intro"}
              className="grid size-11 cursor-pointer place-items-center rounded-xl text-redup hover:bg-lembut hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="currentColor">
                <path d={dijeda ? "M8 5.5v13a1 1 0 0 0 1.5.9l10.5-6.5a1 1 0 0 0 0-1.8L9.5 4.600A1 1 0 0 0 8 5.5Z" : "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"} />
              </svg>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMenutup(true)}
            className="min-h-11 cursor-pointer rounded-xl px-3 font-bold text-redup hover:bg-lembut hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus"
          >
            Lewati
          </button>
        </div>

        <div aria-hidden className="intro-gambar pointer-events-none relative mx-auto mt-auto aspect-[480/340]">
          <TumpukanKertas />
          <Lapis tampil={ke === 0 || ke === akhir}>
            {ke === akhir && <PesawatKeliling />}
            <Image key={ke === akhir ? "akhir" : "awal"} src={logoDakusaido} alt="" loading="eager" sizes="22rem" className="intro-logo relative h-auto w-[62%]" />
          </Lapis>
          <Lapis tampil={ke === 3}>{ke >= 2 && ke <= 4 && <MesinLembar kode="intro" />}</Lapis>
          <Lapis tampil={ke === 4}>
            {ke >= 4 && <LangitSehari kode="intro" className="aspect-[480/250] w-full rounded-kartu border border-garis" />}
          </Lapis>
        </div>

        <div ref={tulisan} tabIndex={-1} aria-live="polite" className="mt-6 mb-auto min-h-36 text-center outline-none sm:min-h-32">
          <div key={ke} className="intro-tulisan mx-auto max-w-xl">
            <h2 className="huruf-judul text-2xl leading-tight text-balance sm:text-3xl">{adegan[ke].judul}</h2>
            <p className="mt-2.5 text-balance text-redup sm:text-lg">{adegan[ke].isi}</p>
          </div>
        </div>

        {ke === akhir ? (
          <div className="intro-tulisan mt-4 grid gap-2.5 sm:grid-cols-3">
            <TautanTombol href="/alur" jenis="utama" ukuran="md" onClick={catatIntro}>
              Mulai dari peta <IkonPanah />
            </TautanTombol>
            <TautanTombol href="/isi" ukuran="md" onClick={catatIntro}>
              Buat lembar
            </TautanTombol>
            <Tombol ukuran="md" onClick={() => setMenutup(true)}>
              Lihat beranda
            </Tombol>
          </div>
        ) : (
          <div className="mt-4 flex items-center justify-between gap-3">
            <Tombol ukuran="md" className={ke === 0 ? "invisible" : ""} onClick={() => pindah(-1)}>
              Kembali
            </Tombol>
            <Tombol jenis="utama" ukuran="md" onClick={() => pindah(1)}>
              Lanjut <IkonPanah />
            </Tombol>
          </div>
        )}
      </div>
    </dialog>
  );
}
