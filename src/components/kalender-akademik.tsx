"use client";

import { useState } from "react";
import { KALENDER_AKADEMIK, SUMBER_KALENDER, TAHUN_KALENDER, waktuKegiatan } from "@/lib/kalender-akademik";
import { Popup, TombolTutup } from "./popup";

/** Tautan yang membuka seluruh isi kalender akademik. */
export function KalenderAkademik({ className = "" }: { className?: string }) {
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
      <Popup terbuka={terbuka} saatTutup={tutup} idJudul="judul-akademik" className="sm:max-w-2xl">
        <div className="flex items-start justify-between gap-3 px-4 pt-3 sm:px-6 sm:pt-4">
          <h2 id="judul-akademik" className="huruf-judul pt-2 text-xl leading-tight text-balance">
            Kalender akademik UNM {TAHUN_KALENDER}
          </h2>
          <TombolTutup saatTutup={tutup} />
        </div>
        {/* Bisa difokus supaya isinya dapat digulir dengan keyboard. */}
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="judul-akademik"
          className="mt-2 flex-1 overflow-y-auto overscroll-contain border-t border-garis px-4 pb-4 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-fokus sm:px-6"
        >
          {KALENDER_AKADEMIK.map(({ nama, kegiatan }) => (
            <section key={nama} className="pb-3">
              <h3 className="sticky top-0 bg-popup py-2.5 text-base font-extrabold text-tautan">{nama}</h3>
              <ol className="divide-y divide-garis border-y border-garis">
                {kegiatan.map((k) => (
                  <li key={k.nama} className="gap-6 py-2.5 text-sm leading-snug sm:flex sm:justify-between">
                    <p className="text-pretty">{k.nama}</p>
                    <p className="font-extrabold max-sm:mt-0.5 sm:shrink-0 sm:text-right">
                      {waktuKegiatan(k)}
                      {k.buram && "*"}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <p className="text-sm text-pretty text-redup">
            * Angkanya kurang jelas di gambar sumber. Pastikan lagi ke prodi.
          </p>
          <p className="mt-1 text-sm text-pretty text-redup">Sumber: {SUMBER_KALENDER}</p>
        </div>
      </Popup>
    </>
  );
}
