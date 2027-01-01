"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  adeganPada,
  CONTOH,
  KATA_CARI,
  LAMA_MENGISI,
  lembarSebagian,
  potong,
  type Adegan,
} from "@/lib/contoh";
import { formatNip } from "@/lib/data";
import { useKurangiGerak, useTerlihat } from "@/lib/gerak";
import { PRODI } from "@/lib/pejabat";
import type { Halaman } from "@/lib/tata-letak";
import { JALUR_KURSOR } from "./ikon";
import { IkonGoyang } from "./ikon-goyang";
import { Pratinjau } from "./pratinjau";

const DETAK = 50;
/** Lama hasil akhirnya dibiarkan terlihat sebelum animasi diulang. */
const TAHAN = 3500;
/** Saat tombol simpannya ditekan penunjuk. */
const DITEKAN = LAMA_MENGISI + 250;
const SELESAI = LAMA_MENGISI + TAHAN;

/** Waktu animasi dalam milidetik, berulang. Sebelum pernah berjalan, lembarnya tampil sudah terisi. */
function useWaktu(jalan: boolean) {
  const [waktu, setWaktu] = useState(SELESAI + 1);
  useEffect(() => {
    if (!jalan) return;
    const detak = setInterval(() => setWaktu((w) => (w > SELESAI ? 0 : w + DETAK)), DETAK);
    return () => clearInterval(detak);
  }, [jalan]);
  return waktu;
}

/** Tiruan formulir yang mengisi sendiri, berdampingan dengan lembar yang ikut terisi. */
export function PeragaanPengisian({ halaman, children }: { halaman: Halaman; children: ReactNode }) {
  const panggung = useRef<HTMLDivElement>(null);
  const terlihat = useTerlihat(panggung, 0.3);
  const [pilihan, setPilihan] = useState<boolean>();
  const kurangiGerak = useKurangiGerak();
  const jalan = pilihan ?? !kurangiGerak;
  const waktu = useWaktu(jalan && terlihat);
  const adegan = adeganPada(waktu);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <div className="max-w-2xl">{children}</div>
        <button
          type="button"
          onClick={() => setPilihan(!jalan)}
          className="min-h-11 cursor-pointer rounded-md py-2 font-semibold text-tautan underline underline-offset-4 hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus"
        >
          {jalan ? "Jeda animasi" : "Putar animasi"}
        </button>
      </div>
      <div
        ref={panggung}
        aria-hidden
        className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:gap-10"
      >
        <FormulirTiruan adegan={adegan} waktu={waktu} />
        {/* Di HP cukup bagian atas lembar, supaya formulir dan lembarnya terlihat bersamaan. */}
        <div className="aspect-[595/330] overflow-hidden bg-white shadow-[0_1px_2px_rgb(0_0_0/0.18),0_14px_30px_-12px_rgb(0_0_0/0.35)] sm:aspect-[595/400] lg:aspect-auto">
          <Pratinjau halaman={lembarSebagian(halaman, adegan.terisi)} aktif={adegan.aktif} peraga />
        </div>
      </div>
    </section>
  );
}

function FormulirTiruan({ adegan, waktu }: { adegan: Adegan; waktu: number }) {
  const { terisi, aktif, mencari, tuju } = adegan;
  const selesai = waktu >= LAMA_MENGISI;
  // Sebelum animasinya pernah berjalan, tombolnya masih bertuliskan Simpan PDF.
  const tersimpan = waktu >= DITEKAN && waktu <= SELESAI;
  const dosen = terisi.pembimbing1Nama ? CONTOH.pembimbing1Nama : "";
  return (
    <div className="relative grid grid-cols-[minmax(0,1fr)] gap-4 rounded-kartu border border-garis bg-kartu p-4 sm:gap-5 sm:p-6">
      <div className="grid grid-cols-[8fr_7fr] gap-3 sm:grid-cols-[3fr_2fr] sm:gap-4">
        <KolomTiruan nama="nama" label="Nama lengkap" aktif={aktif === "nama"} mengetik>
          {potong(CONTOH.nama, terisi.nama)}
        </KolomTiruan>
        <KolomTiruan nama="nim" label="NIM" aktif={aktif === "nim"} mengetik>
          <span className="tabular-nums">{potong(CONTOH.nim, terisi.nim)}</span>
        </KolomTiruan>
      </div>
      <KolomTiruan nama="prodi" label="Program studi" aktif={aktif === "prodi"} pilihan>
        {terisi.prodi ? PRODI.ptik.nama : "Pilih program studi"}
      </KolomTiruan>
      <KolomTiruan nama="judul" label="Judul" aktif={aktif === "judul"} mengetik tinggi>
        {potong(CONTOH.judul, terisi.judul)}
      </KolomTiruan>
      <div className="relative min-w-0">
        <KolomTiruan
          nama="pembimbing1Nama"
          label="Pembimbing I"
          aktif={aktif === "pembimbing1Nama"}
          mengetik={mencari !== undefined}
          pilihan
        >
          {dosen || (mencari === undefined ? "" : potong(KATA_CARI, mencari / 0.4))}
        </KolomTiruan>
        <p className="mt-1.5 min-h-5 text-sm text-redup">
          {dosen && `NIP ${formatNip(CONTOH.pembimbing1Nip)} terisi sendiri`}
        </p>
        {mencari !== undefined && mencari > 0.4 && (
          <div className="absolute inset-x-0 top-full z-1 -mt-5 rounded-2xl border border-garis-tegas bg-kartu p-1.5 shadow-lg">
            {[
              [CONTOH.pembimbing1Nama, CONTOH.pembimbing1Nip],
              [CONTOH.pembimbing2Nama, CONTOH.pembimbing2Nip],
            ].map(([nama, nip], i) => (
              <div
                key={nip}
                data-tuju={i === 0 ? "dosen" : undefined}
                className={`rounded-xl px-3 py-1.5 ${i === 0 && mencari > 0.6 ? "bg-lembut" : ""}`}
              >
                <p className="truncate font-semibold">{nama}</p>
                <p className="text-sm tabular-nums text-redup">NIP {formatNip(nip)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <div
        data-tuju="simpan"
        className={`flex min-h-12 items-center justify-center gap-2 rounded-xl font-bold transition-[background-color,color,scale] duration-300 ${selesai ? "bg-aksi text-white" : "bg-kunci text-redup"} ${tersimpan && waktu < DITEKAN + 200 ? "scale-97" : ""}`}
      >
        {tersimpan ? (
          <>
            <svg viewBox="0 0 24 24" className="centang size-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
            PDF tersimpan
          </>
        ) : (
          <>
            <IkonGoyang nama="unduh" ukuran={20} /> Simpan PDF
          </>
        )}
      </div>
      {waktu <= SELESAI && <Penunjuk tuju={(mencari ?? 0) > 0.45 ? "dosen" : (tuju ?? "simpan")} />}
    </div>
  );
}

/** Penunjuk tetikus yang berpindah ke `data-tuju` berikutnya di formulirnya, lalu menekan. */
function Penunjuk({ tuju }: { tuju: string }) {
  const penunjuk = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const { style, parentElement } = penunjuk.current!;
    const sasaran = parentElement!.querySelector(`[data-tuju="${tuju}"]`);
    if (!sasaran) return;
    const a = parentElement!.getBoundingClientRect();
    const b = sasaran.getBoundingClientRect();
    // Agak ke kanan, supaya tidak menutupi tulisannya.
    style.transform = `translate(${b.left - a.left + b.width * 0.72}px, ${b.top - a.top + Math.min(b.height * 0.55, 34)}px)`;
  }, [tuju]);
  return (
    <div ref={penunjuk} className="penunjuk pointer-events-none absolute top-0 left-0 z-2">
      <span
        key={tuju}
        className="tekan absolute -top-3.5 -left-3.5 size-7 rounded-full border-2 border-utama"
        style={{ animationDelay: tuju === "dosen" ? "1.05s" : undefined }}
      />
      <svg viewBox="-1 -1 14 20" className="absolute -top-px -left-px h-7 w-5">
        <path d={JALUR_KURSOR} fill="#fff" stroke="#14181e" strokeWidth={1.1} strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function KolomTiruan({
  nama,
  label,
  aktif,
  mengetik = false,
  pilihan = false,
  tinggi = false,
  children,
}: {
  nama: string;
  label: string;
  aktif: boolean;
  mengetik?: boolean;
  pilihan?: boolean;
  tinggi?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1.5">
      <p className="text-sm font-bold">{label}</p>
      <div
        data-tuju={nama}
        className={`flex items-start gap-2 rounded-2xl border bg-kartu px-3 py-2.5 transition-[border-color,box-shadow] duration-200 sm:px-3.5 ${tinggi ? "min-h-23 sm:min-h-19" : "min-h-11.5"} ${aktif ? "border-tautan ring-3 ring-utama/40" : "border-garis-tegas"}`}
      >
        <p className={`min-w-0 flex-1 ${tinggi ? "" : "truncate"}`}>
          {children}
          {aktif && mengetik && <span className="kursor" />}
        </p>
        {pilihan && (
          <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.25">
            <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </div>
  );
}
