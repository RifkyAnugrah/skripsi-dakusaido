"use client";

import type { CSSProperties, ReactNode } from "react";
import { DUNIA, posMilik, SEMUA_POS, type Dunia, type IkonPos, type Pos } from "@/lib/alur";
import { hitungSemua, hitungTahap, useCentang, type Centang } from "@/lib/progres";
import { BarProgres } from "./bar-progres";
import { IKON_TAHAP, IkonCentang, IkonPosPeta } from "./ikon-peta";
import { RodaProgres } from "./roda-progres";
import { gayaTombol } from "./tombol";

/** Gigi yang dilewati tiap berpindah satu tahap, supaya rodanya ikut berputar. */
const GIGI_PER_TAHAP = 3;

const gigiMaju = (dunia: Dunia, centang: Centang) => hitungSemua(centang).selesai + dunia.nomor * GIGI_PER_TAHAP;

/** Roda di kepala pop-up pos; putarannya sama dengan roda kecil di Dashboard. */
export const RodaPos = ({ dunia, pos, centang }: { dunia: Dunia; pos: Pos; centang: Centang }) => (
  <RodaProgres
    gigi={12}
    sudut={195 + 30 * gigiMaju(dunia, centang)}
    jariJari={4}
    kunciIkon={pos.kode}
    ikon={<IkonPosPeta nama={pos.ikon} aktif />}
    // Ukurannya 48px, tetapi hanya memakan tempat 32px supaya judulnya tidak bergeser.
    className="-m-2 size-12 shrink-0 [--ikon:1.125rem]"
  />
);

/**
 * Dua roda yang mengait di pojok kartu: 24 gigi dengan ikon tahap, 12 gigi dengan ikon pos.
 * Tiap tugas selesai memajukan keduanya satu gigi, dengan arah berlawanan.
 */
export function RodaDashboard({ dunia, sorot, posSelesai }: { dunia: Dunia; sorot?: IkonPos; posSelesai: boolean }) {
  const centang = useCentang();
  const maju = gigiMaju(dunia, centang);
  const pos = tugasBerikut(centang).pos;
  const ikonKecil = sorot ?? (posSelesai || !pos ? "centang" : pos.ikon);
  return (
    <div aria-hidden className="roda-kait roda-dashboard" style={{ "--jumlah-gigi": 36 } as CSSProperties}>
      <RodaProgres
        gigi={24}
        sudut={-15 * maju}
        kunciIkon={dunia.kode}
        ikon={<IkonPosPeta nama={IKON_TAHAP[dunia.kode]} aktif />}
        className="[--ikon:1.375rem] lg:[--ikon:2.75rem]"
      />
      <RodaProgres
        gigi={12}
        // Setengah gigi lebih maju, supaya giginya masuk ke sela roda besar.
        sudut={195 + 30 * maju}
        jariJari={4}
        kunciIkon={ikonKecil}
        ikon={ikonKecil === "centang" ? <IkonCentang /> : <IkonPosPeta nama={ikonKecil} aktif />}
        className="[--ikon:1.125rem] lg:[--ikon:2.125rem]"
      />
    </div>
  );
}

function tugasBerikut(centang: Centang) {
  const tugas = DUNIA.find((d) => !hitungTahap(d, centang).tuntas)?.tugas.find((t) => !centang[t.id]);
  const kode = tugas && posMilik(tugas.id);
  return { tugas, kode, pos: SEMUA_POS.find((x) => x.pos.kode === kode)?.pos };
}

/** Kartu paling atas di Dashboard: tugas berikutnya dan tombol untuk membukanya. */
export function KartuLanjutkan({ children }: { children: ReactNode }) {
  const centang = useCentang();
  const { selesai, persen } = hitungSemua(centang);
  const { tugas, kode, pos } = tugasBerikut(centang);
  return (
    <section
      aria-labelledby="judul-lanjutkan"
      className="relative isolate grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 overflow-hidden rounded-kartu border border-utama/45 bg-utama/8 p-4 lg:min-h-40 lg:pr-72 lg:pl-6"
    >
      {children}
      <div className="col-span-2 min-h-28 pr-23 max-[22.5rem]:min-h-16 max-[22.5rem]:pr-16 lg:col-span-1 lg:min-h-0 lg:pr-0">
        <h2 id="judul-lanjutkan" className="text-sm font-bold text-tautan">
          {!tugas ? "Selamat!" : selesai === 0 ? "Mulai dari sini" : "Lanjutkan"}
        </h2>
        <p className="huruf-judul mt-0.5 text-xl leading-tight text-balance lg:text-2xl">
          {tugas?.judul ?? "Semua tahap selesai"}
        </p>
        {pos && <p className="mt-1 truncate text-sm text-redup">{pos.nama}</p>}
      </div>
      {kode && (
        // Tautan biasa, supaya peta di halaman yang sama ikut membuka posnya.
        <a
          href={`#${kode}`}
          className={`${gayaTombol({ jenis: "utama", ukuran: "md" })} col-start-2 row-start-2 lg:row-start-1`}
        >
          Buka
        </a>
      )}
      <div
        className={`row-start-2 flex items-center gap-3 lg:col-span-2 ${kode ? "" : "col-span-2"}`}
      >
        <div className="flex-1">
          <BarProgres persen={persen} label="Progres keseluruhan" />
        </div>
        <p className="text-xs font-bold text-redup tabular-nums">{persen}%</p>
      </div>
    </section>
  );
}
