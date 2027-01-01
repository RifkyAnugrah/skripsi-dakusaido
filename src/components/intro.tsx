"use client";

import { lazy, Suspense, useState, type ComponentType } from "react";
import { bukaTirai, tandaiIntro, useSudahIntro } from "@/lib/intro";

export type AngkaIntro = { tugas: number; tahap: number; lembar: number; jenis: number; animasi: number; rujukan: number };

/** Dimuat hanya bila akan diputar. Bila gagal dimuat, Beranda langsung ditampilkan. */
const IsiIntro = lazy<ComponentType<{ angka: AngkaIntro; saatTutup: () => void }>>(() =>
  import("./isi-intro").catch(() => {
    bukaTirai();
    return { default: () => null };
  }),
);

/** Perkenalan yang tampil sendiri pada kunjungan pertama, dan tombol untuk memutarnya lagi. */
export function Intro({ angka }: { angka: AngkaIntro }) {
  const sudah = useSudahIntro();
  const [diputar, setDiputar] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setDiputar(true)}
        className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl px-2 font-bold text-tautan underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-fokus"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="currentColor">
          <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-2.2 6.3c0-.6.7-1 1.2-.7l5.5 3.7c.5.3.5 1.1 0 1.4L11 16.4c-.5.3-1.2 0-1.2-.7z" />
        </svg>
        Putar intro
      </button>
      {(!sudah || diputar) && (
        <Suspense fallback={null}>
          <IsiIntro
            angka={angka}
            saatTutup={() => {
              tandaiIntro();
              setDiputar(false);
            }}
          />
        </Suspense>
      )}
    </>
  );
}
