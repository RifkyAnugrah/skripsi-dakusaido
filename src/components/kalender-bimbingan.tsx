"use client";

import { useMenitIni } from "@/lib/hari-ini";
import {
  bagianTanggal,
  kabarBimbingan,
  kondisiHari,
  liburanBerikut,
  MENIT_SEHARI,
  nomorHari,
  SEMESTER,
  tanggalBerhari,
  tanggalRentang,
  type Kondisi,
  type Libur,
} from "@/lib/kalender";
import { logoLibur } from "@/lib/logo-kalender";
import { IkonGoyang } from "./ikon-goyang";
import { KalenderAkademik } from "./kalender-akademik";
import { Kartu } from "./kartu";
import { LogoKalender } from "./logo-kalender";
import { SambungGoogle } from "./sambung-google";

const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const ARTI: Record<Kondisi, string> = { bisa: "bisa bimbingan", libur: "libur", tutup: "akhir pekan" };

/** Minggu ini dan minggu depan. Barnya berjalan mengikuti hari dan jam di Makassar. */
export function KalenderBimbingan({ libur }: { libur: Libur[] }) {
  const menit = useMenitIni();
  // Sebelum halaman aktif di browser, tempatnya saja yang disediakan supaya halaman tidak melompat.
  const kini = menit === undefined ? nomorHari(SEMESTER[0].mulai) : menit / MENIT_SEHARI;
  const hari = Math.floor(kini);
  const senin = hari - ((bagianTanggal(hari).urutHari + 6) % 7);
  const liburan = liburanBerikut(libur, hari);
  // Tautan kalender akademik mengisi tempat kosong di bawah akhir pekan minggu depan, kecuali di sana ada bar libur.
  const kosong = [senin + 12, senin + 13].every((h) => kondisiHari(libur, h) === "tutup");

  return (
    <Kartu
      aria-labelledby="judul-kalender"
      className={`mt-4 grid gap-x-10 gap-y-3 px-4 py-3 lg:grid-cols-2 lg:grid-rows-[1fr_auto] lg:px-6 lg:py-4 ${menit === undefined ? "invisible" : ""}`}
    >
      <div>
        <h2 id="judul-kalender" className="flex items-center gap-1.5 text-sm font-bold text-redup">
          <IkonGoyang nama="kalender" ukuran={18} /> Kalender bimbingan
        </h2>
        <p className="huruf-judul mt-0.5 text-lg leading-tight text-balance lg:text-xl">{kabarBimbingan(libur, hari)}</p>
        {liburan && (
          <p className="mt-1 flex gap-1.5 text-sm text-pretty">
            <LogoKalender nama={logoLibur(liburan.nama)} className="size-5 text-tautan" />
            <span>
              Libur <strong className="font-extrabold">{tanggalRentang(liburan)}</strong>, {liburan.nama}.
            </span>
          </p>
        )}
      </div>
      <div className="@container relative lg:row-span-2">
        <div aria-hidden className="grid grid-cols-7 text-center text-xs font-bold text-redup">
          {HARI.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
        {[senin, senin + 7].map((awal) => (
          <Minggu key={awal} awal={awal} kini={kini} libur={libur} />
        ))}
        <KalenderAkademik
          libur={libur}
          className={`mt-1 ml-auto block min-h-11 px-1 ${kosong ? "@lg:absolute @lg:right-0 @lg:-bottom-2.5 @lg:min-h-0 @lg:w-2/7" : ""}`}
        />
      </div>
      <div>
        <SambungGoogle libur={libur} hari={hari} />
      </div>
    </Kartu>
  );
}

function Minggu({ awal, kini, libur }: { awal: number; kini: number; libur: Libur[] }) {
  const minggu = HARI.map((_, i) => ({ hari: awal + i, kondisi: kondisiHari(libur, awal + i) }));
  // Hari berurutan dengan kondisi yang sama dijadikan satu bar, seperti acara di Google Calendar.
  const bar: { kolom: number; panjang: number; kondisi: Kondisi }[] = [];
  minggu.forEach(({ kondisi }, kolom) => {
    const akhir = bar.at(-1);
    if (akhir?.kondisi === kondisi) akhir.panjang++;
    else bar.push({ kolom, panjang: 1, kondisi });
  });

  return (
    <div className="mt-1.5">
      <ol className="grid grid-cols-7 text-center text-sm tabular-nums">
        {minggu.map(({ hari, kondisi }) => {
          const { tanggal, bulan } = bagianTanggal(hari);
          const hariIni = hari === Math.floor(kini);
          return (
            <li key={hari} aria-current={hariIni ? "date" : undefined}>
              <span className="sr-only">
                {tanggalBerhari(hari)}: {ARTI[kondisi]}
              </span>
              <span
                aria-hidden
                className={`mx-auto grid h-7 place-items-center rounded-full font-extrabold ${
                  hariIni ? "w-7 bg-utama text-atas-utama" : kondisi === "bisa" ? "" : "text-redup"
                }`}
              >
                {tanggal === 1 && !hariIni ? `1 ${bulan.slice(0, 3)}` : tanggal}
              </span>
            </li>
          );
        })}
      </ol>
      <div aria-hidden className="mt-1 grid min-h-6.5 grid-cols-7 text-center text-xs leading-none font-bold">
        {bar.map(({ kolom, panjang, kondisi }) => {
          if (kondisi === "tutup") return null;
          const lewat = Math.min(Math.max((kini - awal - kolom) / panjang, 0), 1);
          const bisa = kondisi === "bisa";
          const dari = awal + kolom;
          const logo = new Set(libur.filter((l) => l.hari >= dari && l.hari < dari + panjang).map((l) => logoLibur(l.nama)));
          return (
            <div key={kolom} className="min-w-0 px-0.5" style={{ gridColumn: `${kolom + 1} / span ${panjang}` }}>
              <div className={`h-2 overflow-hidden rounded-full ${bisa ? "bg-utama/25" : "arsir-libur"}`}>
                <div
                  className={`h-full rounded-full transition-transform duration-500 ${bisa ? "bg-utama" : "bg-garis-tegas"} ${
                    lewat > 0 && lewat < 1 ? "bar-berjalan" : ""
                  }`}
                  style={{ transform: `translateX(${lewat * 100 - 100}%)` }}
                />
              </div>
              <p className={`mt-1.5 flex items-center justify-center gap-1 ${bisa ? "text-tautan" : ""}`}>
                {/* Kotak sehari di HP hanya muat tulisannya. */}
                {[...logo].map((nama) => (
                  <LogoKalender key={nama} nama={nama} className={`-my-1 size-4.5 ${panjang === 1 ? "hidden @md:block" : ""}`} />
                ))}
                {!bisa ? "Libur" : panjang > 2 ? "Bisa bimbingan" : panjang === 2 ? "Bimbingan" : ""}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
