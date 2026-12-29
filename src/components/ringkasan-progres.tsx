"use client";

import type { CSSProperties, ReactNode } from "react";
import { DUNIA, posMilik, SEMUA_POS } from "@/lib/alur";
import { hitungSemua, hitungTahap, useCentang, type Centang } from "@/lib/progres";
import { BarProgres } from "./bar-progres";
import { IKON_TAHAP, IkonCentang, IkonPosPeta } from "./ikon-peta";
import { RodaProgres } from "./roda-progres";
import { gayaTombol, TautanTombol } from "./tombol";

/**
 * Dua roda yang mengait di pojok kartu; ikonnya tahap dan langkah dari tugas di kartu itu.
 * Tiap tugas selesai memajukan keduanya satu gigi, dengan arah berlawanan. Di HP hanya roda kecil.
 */
export function RodaDashboard({ posSelesai }: { posSelesai: boolean }) {
  const centang = useCentang();
  const maju = hitungSemua(centang).selesai;
  const { dunia, pos } = tugasBerikut(centang);
  const tahap = dunia?.kode ?? DUNIA[DUNIA.length - 1].kode;
  const ikonKecil = posSelesai || !pos ? "centang" : pos.ikon;
  return (
    <div aria-hidden className="roda-kait roda-dashboard" style={{ "--jumlah-gigi": 36 } as CSSProperties}>
      <RodaProgres
        gigi={24}
        sudut={-15 * maju}
        kunciIkon={tahap}
        ikon={<IkonPosPeta nama={IKON_TAHAP[tahap]} aktif />}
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

export function tugasBerikut(centang: Centang) {
  const dunia = DUNIA.find((d) => !hitungTahap(d, centang).tuntas);
  const tugas = dunia?.tugas.find((t) => !centang[t.id]);
  const kode = tugas && posMilik(tugas.id);
  return { dunia, tugas, kode, pos: SEMUA_POS.find((x) => x.pos.kode === kode)?.pos };
}

/** Kartu paling atas di Peta: tugas berikutnya dan tombol untuk membukanya. */
export function KartuLanjutkan({ children }: { children: ReactNode }) {
  const centang = useCentang();
  const { selesai, persen } = hitungSemua(centang);
  const { tugas, kode, pos } = tugasBerikut(centang);
  // Tugas pertama cukup diisi di web, jadi tombolnya langsung ke formulirnya.
  const formulir = tugas === DUNIA[0].tugas[0] ? tugas.lembar?.[0] : undefined;
  const gayaBuka = "col-start-2 row-start-2 lg:row-start-1";
  return (
    <section
      aria-labelledby="judul-lanjutkan"
      className="relative isolate grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 overflow-hidden rounded-kartu border border-utama/45 bg-utama/8 px-4 py-3 lg:gap-y-3 lg:py-4 lg:min-h-40 lg:pr-72 lg:pl-6"
    >
      {children}
      <div className="col-span-2 min-h-13 pr-15 lg:col-span-1 lg:min-h-0 lg:pr-0">
        <h2 id="judul-lanjutkan" className="truncate text-sm font-bold text-tautan">
          {!tugas ? "Selesai" : selesai === 0 ? "Mulai dari sini" : "Lanjutkan"}
          {/* Di HP nama langkahnya sebaris, supaya kartunya pendek. */}
          {pos && <span className="font-normal text-redup lg:hidden"> · {pos.nama}</span>}
        </h2>
        <p className="huruf-judul mt-0.5 text-xl leading-tight text-balance lg:text-2xl">
          {tugas?.judul ?? "Semua tahap selesai"}
        </p>
        {pos && <p className="mt-1 truncate text-sm text-redup max-lg:hidden">{pos.nama}</p>}
      </div>
      {formulir && (
        <TautanTombol href={`/isi/${formulir}?tugas=${tugas!.id}`} jenis="utama" ukuran="md" className={gayaBuka}>
          Buka
        </TautanTombol>
      )}
      {kode && !formulir && (
        // Tautan biasa, supaya peta di halaman yang sama ikut membuka posnya.
        <a
          href={`#${kode}`}
          className={`${gayaTombol({ jenis: "utama", ukuran: "md" })} ${gayaBuka}`}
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
