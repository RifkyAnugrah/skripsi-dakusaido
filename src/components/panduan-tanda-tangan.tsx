"use client";

import { useMemo, useState } from "react";
import { CONTOH, samarkanPejabat } from "@/lib/contoh";
import { syaratParafSekjur, type Lembar } from "@/lib/lembar";
import { sapaKamu } from "@/lib/sapaan";
import { KERTAS, susunLembar, type Ukur } from "@/lib/tata-letak";
import { tintaUntuk } from "@/lib/tinta";
import { Pratinjau } from "./pratinjau";
import { Popup } from "./popup";
import { Tinta } from "./tinta";
import { Tombol } from "./tombol";

/** Jeda sebelum tanda tangan pertama, dan kecepatannya dibanding animasi di beranda. */
const TUNDA = 500;
const LAJU = 0.75;

/** Tombol "?" yang membuka peragaan siapa saja yang menandatangani, memaraf, dan memberi stempel di lembar ini. */
export function PanduanTandaTangan({ lembar, ukur }: { lembar: Lembar; ukur?: Ukur }) {
  const [buka, setBuka] = useState(false);
  const [putaran, setPutaran] = useState(0);

  const tutup = () => setBuka(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        aria-label="Lihat contoh tanda tangan, paraf, dan stempel di lembar ini"
        title="Lihat contoh tanda tangan, paraf, dan stempel"
        className="tombol-3d grid size-11 shrink-0 cursor-pointer place-items-center rounded-2xl bg-utama text-lg font-extrabold text-atas-utama [--bibir:var(--color-utama-bibir)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus"
      >
        ?
      </button>
      <Popup terbuka={buka} saatTutup={tutup} idJudul="judul-ttd" className="sm:max-w-2xl">
          <div aria-live="off" className="overflow-y-auto p-4 pb-6 sm:p-6">
            <h2 id="judul-ttd" className="huruf-judul text-xl text-balance">
              Tanda tangan, paraf, dan stempel
            </h2>
            <p className="mt-1 text-redup">{lembar.namaBerkas}</p>
            {ukur ? (
              <Peragaan key={putaran} lembar={lembar} ukur={ukur} />
            ) : (
              <p className="py-10 text-center text-redup">Memuat contoh lembar…</p>
            )}
            <p className="mt-5 rounded-2xl bg-lembut p-4 text-pretty">
              {sapaKamu(syaratParafSekjur(lembar) ?? "")}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Tombol ukuran="md" className="flex-auto" onClick={() => setPutaran((n) => n + 1)}>
                Ulangi animasi
              </Tombol>
              <Tombol jenis="utama" ukuran="md" className="flex-auto" onClick={tutup}>
                Tutup
              </Tombol>
            </div>
          </div>
      </Popup>
    </>
  );
}

function Peragaan({ lembar, ukur }: { lembar: Lembar; ukur: Ukur }) {
  const { halaman, goresan, atas, tinggi, penanda } = useMemo(() => {
    const halaman = samarkanPejabat(susunLembar(lembar, CONTOH, ukur)[0]);
    const goresan = tintaUntuk(lembar, halaman);
    // Cukup bagian tanda tangan, dari baris tanggal sampai NIP terbawah.
    const teks = halaman.filter((e) => e.k === "teks");
    const atas = (teks.find((e) => e.teks.startsWith("Makassar,"))?.y ?? 0) - 19;
    const bawah = Math.max(...teks.map((e) => e.y)) + 20;
    const penanda = new Map<string, number>();
    for (const g of goresan) if (g.oleh) penanda.set(g.oleh, g.mulai + g.lama);
    return { halaman, goresan, atas, tinggi: bawah - atas, penanda: [...penanda] };
  }, [lembar, ukur]);

  return (
    <>
      <div
        aria-hidden
        className="relative mt-4 overflow-hidden rounded-lg border border-garis bg-white sm:[--besar:1]"
        style={{ aspectRatio: `${KERTAS.lebar} / ${tinggi}` }}
      >
        <div className="absolute inset-x-0" style={{ top: `${(-atas / tinggi) * 100}%` }}>
          <Pratinjau halaman={halaman} />
          <Tinta goresan={goresan} tunda={TUNDA} laju={LAJU} />
        </div>
      </div>
      <h3 className="mt-5 font-bold">Yang perlu kamu minta</h3>
      <ul className="mt-2 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {penanda.map(([nama, selesai]) => (
          <li key={nama} className="flex items-center gap-2.5">
            <span className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-utama">
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="centang size-6 rounded-full bg-utama p-1 text-atas-utama"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ animationDelay: `${TUNDA + selesai / LAJU}ms` }}
              >
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </span>
            {nama}
          </li>
        ))}
      </ul>
    </>
  );
}
