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
import { useKurangiGerak } from "@/lib/gerak";
import { PRODI } from "@/lib/pejabat";
import type { Halaman } from "@/lib/tata-letak";
import { IkonGoyang } from "./ikon-goyang";
import { Pratinjau } from "./pratinjau";

const DETAK = 50;
/** Lama hasil akhirnya dibiarkan terlihat sebelum animasi diulang. */
const TAHAN = 3500;

/** Waktu animasi dalam milidetik, berulang. Sebelum pernah berjalan, lembarnya tampil sudah terisi. */
function useWaktu(jalan: boolean) {
  const [waktu, setWaktu] = useState(LAMA_MENGISI + TAHAN + 1);
  useEffect(() => {
    if (!jalan) return;
    const detak = setInterval(
      () => setWaktu((w) => (w > LAMA_MENGISI + TAHAN ? 0 : w + DETAK)),
      DETAK,
    );
    return () => clearInterval(detak);
  }, [jalan]);
  return waktu;
}

/** Tiruan formulir yang mengisi sendiri, berdampingan dengan lembar yang ikut terisi. */
export function PeragaanPengisian({ halaman, children }: { halaman: Halaman; children: ReactNode }) {
  const panggung = useRef<HTMLDivElement>(null);
  const [terlihat, setTerlihat] = useState(false);
  const [pilihan, setPilihan] = useState<boolean>();
  const kurangiGerak = useKurangiGerak();
  const jalan = pilihan ?? !kurangiGerak;
  const waktu = useWaktu(jalan && terlihat);
  const adegan = adeganPada(waktu);

  useEffect(() => {
    if (!panggung.current) return;
    const pengamat = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting), {
      threshold: 0.3,
    });
    pengamat.observe(panggung.current);
    return () => pengamat.disconnect();
  }, []);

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
        className="mt-7 grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:gap-10"
      >
        <FormulirTiruan adegan={adegan} selesai={waktu >= LAMA_MENGISI} />
        {/* Di HP cukup bagian atas lembar, supaya formulir dan lembarnya terlihat bersamaan. */}
        <div className="aspect-[595/330] overflow-hidden bg-white shadow-[0_1px_2px_rgb(0_0_0/0.18),0_14px_30px_-12px_rgb(0_0_0/0.35)] sm:aspect-[595/400] xl:aspect-auto">
          <Pratinjau halaman={lembarSebagian(halaman, adegan.terisi)} aktif={adegan.aktif} peraga />
        </div>
      </div>
    </section>
  );
}

function FormulirTiruan({ adegan, selesai }: { adegan: Adegan; selesai: boolean }) {
  const { terisi, aktif, mencari } = adegan;
  const dosen = terisi.pembimbing1Nama ? CONTOH.pembimbing1Nama : "";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 kartu-3d rounded-kartu bg-kartu p-4 sm:gap-5 sm:p-6">
      <div className="grid grid-cols-[8fr_7fr] gap-3 sm:grid-cols-[3fr_2fr] sm:gap-4">
        <KolomTiruan label="Nama lengkap" aktif={aktif === "nama"} mengetik>
          {potong(CONTOH.nama, terisi.nama)}
        </KolomTiruan>
        <KolomTiruan label="NIM" aktif={aktif === "nim"} mengetik>
          <span className="tabular-nums">{potong(CONTOH.nim, terisi.nim)}</span>
        </KolomTiruan>
      </div>
      <KolomTiruan label="Program studi" aktif={aktif === "prodi"} pilihan>
        {terisi.prodi ? PRODI.ptik.nama : "Pilih program studi"}
      </KolomTiruan>
      <KolomTiruan label="Judul" aktif={aktif === "judul"} mengetik tinggi>
        {potong(CONTOH.judul, terisi.judul)}
      </KolomTiruan>
      <div className="relative min-w-0">
        <KolomTiruan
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
          <div className="absolute inset-x-0 top-full z-1 -mt-5 rounded-2xl border-2 border-garis bg-kartu p-1.5 shadow-tebal">
            {[
              [CONTOH.pembimbing1Nama, CONTOH.pembimbing1Nip],
              [CONTOH.pembimbing2Nama, CONTOH.pembimbing2Nip],
            ].map(([nama, nip], i) => (
              <div
                key={nip}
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
        className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl font-extrabold transition-colors duration-500 ${selesai ? "bg-utama text-atas-utama shadow-[0_4px_0_var(--color-utama-bibir)]" : "bg-kunci text-redup shadow-[0_4px_0_var(--color-kunci-bibir)]"}`}
      >
        <IkonGoyang nama="unduh" ukuran={20} /> Simpan PDF
      </div>
    </div>
  );
}

function KolomTiruan({
  label,
  aktif,
  mengetik = false,
  pilihan = false,
  tinggi = false,
  children,
}: {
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
        className={`flex items-start gap-2 rounded-2xl border-2 bg-latar px-3 py-2.5 transition-[border-color,box-shadow] duration-200 sm:px-3.5 ${tinggi ? "min-h-23 sm:min-h-19" : "min-h-11.5"} ${aktif ? "border-utama ring-4 ring-utama/25" : "border-garis"}`}
      >
        <p className={`min-w-0 flex-1 ${tinggi ? "" : "truncate"}`}>
          {children}
          {aktif && mengetik && <span className="kursor" />}
        </p>
        {pilihan && (
          <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </div>
  );
}
