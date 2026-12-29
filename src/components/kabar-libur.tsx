"use client";

import { useHariIni } from "@/lib/hari-ini";
import { bagianTanggal, kondisiHari, sebutBimbingan, type Libur } from "@/lib/kalender";
import { logoLibur } from "@/lib/logo-kalender";
import { sudahLulus, useCentang } from "@/lib/progres";
import { LogoKalender } from "./logo-kalender";

/** Tampil hanya saat hari ini kampus libur, beserta hari bimbingan berikutnya. */
export function KabarLibur({ libur, className = "" }: { libur: Libur[]; className?: string }) {
  const hari = useHariIni();
  const lulus = sudahLulus(useCentang());
  if (hari === undefined || lulus || kondisiHari(libur, hari) !== "libur") return null;

  const { tanggal, bulan, namaHari } = bagianTanggal(hari);
  const [kapan, bimbingan] = sebutBimbingan(libur, hari);
  const nama = libur.findLast((l) => l.hari <= hari)?.nama ?? "";
  const logo = logoLibur(nama);
  return (
    <section
      aria-labelledby="judul-libur"
      className={`muncul relative isolate flex items-center gap-4 overflow-hidden rounded-kartu border border-utama bg-utama/12 p-4 lg:gap-6 lg:p-6 ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-3 -bottom-4 -z-10 text-tinta opacity-7 max-sm:hidden lg:right-6"
      >
        <LogoKalender nama={logo} className="size-28 lg:size-32" />
      </span>
      {/* Lembar kalender sobek; tanggalnya sudah dibacakan di teks. */}
      <div
        aria-hidden
        className="w-18 shrink-0 self-start overflow-hidden rounded-2xl border border-utama bg-kartu text-center lg:w-22"
      >
        <p className="bg-utama py-1 text-xs font-extrabold tracking-wider text-atas-utama uppercase">
          {bulan.slice(0, 3)}
        </p>
        <p className="huruf-judul pt-1.5 text-3xl leading-none tabular-nums lg:text-4xl">{tanggal}</p>
        <p className="pt-1 pb-1.5 text-xs font-bold text-redup">{namaHari}</p>
      </div>
      <div className="min-w-0">
        <h2 id="judul-libur" className="huruf-judul text-xl leading-tight lg:text-2xl">
          Hari ini kampus libur
        </h2>
        <p className="mt-0.5 flex gap-1.5 text-sm font-bold text-pretty text-tautan">
          <LogoKalender nama={logo} className="size-5" /> {nama}
        </p>
        <p className="mt-2 leading-snug text-pretty">
          Silahkan melakukan bimbingan {kapan} <strong className="font-extrabold">{bimbingan}</strong>.
        </p>
      </div>
    </section>
  );
}
