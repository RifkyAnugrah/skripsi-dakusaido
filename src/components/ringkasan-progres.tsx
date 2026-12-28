"use client";

import { DUNIA, posMilik, SEMUA_POS } from "@/lib/alur";
import { hitungSemua, hitungTahap, useCentang } from "@/lib/progres";
import { BarProgres } from "./bar-progres";
import { Kartu } from "./kartu";
import { gayaTombol } from "./tombol";

/** Kartu paling atas di Dashboard: tugas berikutnya dan tombol untuk membukanya. */
export function KartuLanjutkan() {
  const centang = useCentang();
  const { selesai, persen } = hitungSemua(centang);
  const kini = DUNIA.find((d) => !hitungTahap(d, centang).tuntas);
  const tugas = kini?.tugas.find((t) => !centang[t.id]);
  const kode = tugas && posMilik(tugas.id);
  const pos = SEMUA_POS.find((x) => x.pos.kode === kode)?.pos;
  return (
    <Kartu aria-labelledby="judul-lanjutkan" className="p-4 lg:px-6">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <h2 id="judul-lanjutkan" className="text-sm font-bold text-tautan">
            {!tugas ? "Selamat!" : selesai === 0 ? "Mulai dari sini" : "Lanjutkan"}
          </h2>
          <p className="mt-0.5 leading-snug font-extrabold text-balance">{tugas?.judul ?? "Semua tahap selesai"}</p>
          {pos && <p className="mt-0.5 truncate text-sm text-redup">{pos.nama}</p>}
        </div>
        {kode && (
          // Tautan biasa, supaya peta di halaman yang sama ikut membuka posnya.
          <a href={`#${kode}`} className={`${gayaTombol({ jenis: "utama", ukuran: "md" })} shrink-0`}>
            Buka
          </a>
        )}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="flex-1">
          <BarProgres persen={persen} label="Progres keseluruhan" />
        </div>
        <p className="text-xs font-bold text-redup tabular-nums">{persen}%</p>
      </div>
    </Kartu>
  );
}
