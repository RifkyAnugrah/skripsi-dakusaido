"use client";

import { useState, type CSSProperties } from "react";
import { useHariIni } from "@/lib/hari-ini";
import type { Libur } from "@/lib/kalender";
import {
  bulanSemester,
  JENIS_KEGIATAN,
  jumlahHari,
  kabarKegiatan,
  KALENDER_AKADEMIK,
  keadaanKegiatan,
  liburSemester,
  rentangKegiatan,
  semesterAkademikKini,
  semuaKegiatan,
  SUMBER_KALENDER,
  TAHUN_KALENDER,
  waktuKegiatan,
  waktuSingkat,
  type Bulan,
  type JenisKegiatan,
  type Keadaan,
  type Kegiatan,
  type SemesterAkademik,
} from "@/lib/kalender-akademik";
import { PenandaSegmen, WadahGeser } from "./geser";
import { gayaSegmen, gayaWadahSegmen } from "./isian";
import { KotakLogo, LogoKalender } from "./logo-kalender";
import { Popup, TombolTutup } from "./popup";

/** Mulai dari tablet nama kegiatan di kiri dan garis waktunya di kanan; di HP garis waktunya di bawah nama. */
const KOLOM = "sm:grid sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] sm:gap-x-5";

/** Tautan yang membuka seluruh isi kalender akademik. */
export function KalenderAkademik({ libur, className = "" }: { libur: Libur[]; className?: string }) {
  const [terbuka, setTerbuka] = useState(false);
  const tutup = () => setTerbuka(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setTerbuka(true)}
        className={`cursor-pointer rounded-lg text-xs leading-tight font-bold text-balance text-tautan underline underline-offset-2 hover:no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus ${className}`}
      >
        Lihat seluruh kalender akademik {TAHUN_KALENDER}
      </button>
      {/* Tingginya tetap supaya pop-up tidak melompat saat semesternya diganti. */}
      <Popup terbuka={terbuka} saatTutup={tutup} idJudul="judul-akademik" className="h-[88dvh] sm:h-[min(85dvh,50rem)] sm:max-w-3xl">
        <IsiKalender libur={libur} saatTutup={tutup} />
      </Popup>
    </>
  );
}

function IsiKalender({ libur, saatTutup }: { libur: Libur[]; saatTutup: () => void }) {
  const hari = useHariIni() ?? 0;
  // Kosong berarti mengikuti semester yang sedang berjalan.
  const [pilihan, setPilihan] = useState<string>();
  const semester = KALENDER_AKADEMIK.find((s) => s.kode === pilihan) ?? semesterAkademikKini(hari);

  return (
    <>
      <div className="flex items-start justify-between gap-3 px-4 pt-3 sm:px-6 sm:pt-4">
        <h2 id="judul-akademik" className="huruf-judul pt-2 text-xl leading-tight text-balance">
          Kalender akademik UNM {TAHUN_KALENDER}
        </h2>
        <TombolTutup saatTutup={saatTutup} />
      </div>
      <div className="px-4 pt-2 pb-3 sm:px-6">
        <WadahGeser kunci={semester.kode} role="group" aria-label="Semester" className={`grid grid-cols-3 ${gayaWadahSegmen}`}>
          {KALENDER_AKADEMIK.map((s) => (
            <button
              key={s.kode}
              type="button"
              aria-pressed={s === semester}
              onClick={() => setPilihan(s.kode)}
              className={gayaSegmen}
            >
              {s === semester && <PenandaSegmen />}
              {s.singkat} <span className="max-sm:sr-only">{s.tahun}</span>
            </button>
          ))}
        </WadahGeser>
      </div>
      <IsiSemester key={semester.kode} semester={semester} libur={libur} hari={hari} />
    </>
  );
}

function IsiSemester({ semester, libur, hari }: { semester: SemesterAkademik; libur: Libur[]; hari: number }) {
  const bulan = bulanSemester(semester);
  const kelompok: Partial<Record<JenisKegiatan, Kegiatan[]>> = { ...semester.kelompok, libur: liburSemester(libur, bulan) };
  const jenisTampil = (Object.keys(JENIS_KEGIATAN) as JenisKegiatan[]).filter((j) => kelompok[j]?.length);
  const semua = semuaKegiatan(semester);
  const penting = semua.filter((k) => k.penting);
  const terdekat = penting.find((k) => keadaanKegiatan(k, hari) !== "lewat");

  return (
    // Bisa difokus supaya isinya dapat digulir dengan keyboard.
    <div
      tabIndex={0}
      role="region"
      aria-label={semester.nama}
      className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-fokus sm:px-6"
    >
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {penting.map((k) => (
          <li
            key={k.nama}
            className={`rounded-2xl border px-2.5 py-2 sm:px-4 sm:py-3 ${
              k === terdekat ? "border-utama/60 bg-utama/12" : "border-garis"
            }`}
          >
            <div className="flex justify-between gap-1 max-sm:flex-col-reverse">
              <p className="text-xs leading-tight font-bold text-redup sm:text-sm">{k.penting}</p>
              <LogoKalender nama={k.logo} className={`size-6 sm:size-7 ${k === terdekat ? "text-tautan" : "text-redup"}`} />
            </div>
            <p className="huruf-judul mt-1 text-base leading-tight text-balance sm:text-xl">{waktuSingkat(k)}</p>
            <p className={`mt-1 text-xs font-bold ${k === terdekat ? "text-tautan" : "text-redup"}`}>{kabarKegiatan(k, hari)}</p>
          </li>
        ))}
      </ul>

      <div className={`sticky -top-px z-10 mt-3 border-b border-garis bg-popup py-2 ${KOLOM}`}>
        <h3 className="text-sm font-extrabold max-sm:mb-1">{semester.nama}</h3>
        <div aria-hidden className="grid text-xs font-bold text-redup" style={kolomBulan(bulan)}>
          {bulan.map((b) => (
            <span key={b.awal} className={hari >= b.awal && hari < b.awal + b.lama ? "text-tautan" : ""}>
              {b.nama.slice(0, 3)}
            </span>
          ))}
        </div>
      </div>

      {jenisTampil.map((jenis) => (
        <section key={jenis} className="mt-3">
          <h4 className="text-sm font-extrabold text-tautan">{JENIS_KEGIATAN[jenis]}</h4>
          <ol className="mt-1 divide-y divide-garis">
            {kelompok[jenis]?.map((k, i) => (
              <BarisKegiatan key={k.nama} kegiatan={k} urut={i} hari={hari} bulan={bulan} />
            ))}
          </ol>
        </section>
      ))}

      <div className="mt-4 grid gap-1 text-sm text-pretty text-redup">
        {memuat(bulan, hari) && <p>Garis biru yang tegak menandai hari ini.</p>}
        {semua.some((k) => k.buram) && <p>* Angkanya kurang jelas di gambar sumber. Pastikan lagi ke prodi.</p>}
        <p>Sumber: {SUMBER_KALENDER} Hari libur dari Google Kalender.</p>
      </div>
    </div>
  );
}

const memuat = (bulan: Bulan[], hari: number) => hari >= bulan[0].awal && hari < bulan[0].awal + jumlahHari(bulan);

/** Lebar tiap bulan mengikuti jumlah harinya, supaya letak barnya tepat. */
const kolomBulan = (bulan: Bulan[]): CSSProperties => ({ gridTemplateColumns: bulan.map((b) => `minmax(0,${b.lama}fr)`).join(" ") });

function warnaBar(keadaan: Keadaan, penting: boolean): string {
  if (keadaan === "sekarang") return "bg-utama bar-berjalan";
  return `${penting ? "bg-tautan" : "bg-tautan/45"} ${keadaan === "lewat" ? "opacity-40" : ""}`;
}

function BarisKegiatan({ kegiatan: k, urut, hari, bulan }: { kegiatan: Kegiatan; urut: number; hari: number; bulan: Bulan[] }) {
  const keadaan = keadaanKegiatan(k, hari);
  const mulai = bulan[0].awal;
  const lama = jumlahHari(bulan);
  // Libur bisa dimulai sebelum bulan pertama atau selesai sesudah bulan terakhir.
  const rentang = rentangKegiatan(k);
  const awal = Math.max(rentang.awal, mulai);
  const akhir = Math.min(rentang.akhir, mulai + lama - 1);
  const persen = (n: number) => `${((n / lama) * 100).toFixed(2)}%`;

  return (
    <li className={KOLOM}>
      <div className={`flex gap-3 pt-2 text-sm leading-snug sm:pb-2 ${keadaan === "lewat" ? "text-redup" : ""}`}>
        <KotakLogo nama={k.logo} redup={keadaan === "lewat"} />
        <div className="min-w-0">
          <p className="font-bold text-pretty">{k.nama}</p>
          <p className="mt-0.5 text-redup">
            {waktuKegiatan(k)}
            {k.buram && "*"}
            {keadaan === "sekarang" && <span className="font-bold text-tautan"> · Sedang berjalan</span>}
          </p>
        </div>
      </div>
      <div aria-hidden className="relative max-sm:mt-1.5 max-sm:mb-2.5 max-sm:h-4">
        <div className="absolute inset-0 grid" style={kolomBulan(bulan)}>
          {bulan.map((b) => (
            <span key={b.awal} className="border-l border-garis" />
          ))}
        </div>
        {memuat(bulan, hari) && (
          <span className="absolute inset-y-0 w-0.5 bg-utama" style={{ left: persen(hari - mulai + 0.5) }} />
        )}
        {/* Kegiatan sehari pun tetap terlihat, sebagai titik. */}
        <div
          className="bar-tumbuh absolute inset-y-0 my-auto h-2.5 min-w-2.5"
          style={{ left: persen(awal - mulai), width: persen(akhir - awal + 1), "--urut": urut } as CSSProperties}
        >
          <div className={`h-full rounded-full ${warnaBar(keadaan, Boolean(k.penting))}`} />
        </div>
      </div>
    </li>
  );
}
