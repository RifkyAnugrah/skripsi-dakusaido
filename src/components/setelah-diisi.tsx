"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTerlihat } from "@/lib/gerak";

/** Lebih lama dari gerakan terpanjangnya, supaya tidak terulang sebelum selesai. */
const LAMA = 3600;

/** Gambarnya bergerak sekali saat terlihat, dan diulang saat kartunya disentuh. */
export function KartuHasil({ gambar, judul, keterangan, urut }: { gambar: ReactNode; judul: string; keterangan: string; urut: number }) {
  const kartu = useRef<HTMLLIElement>(null);
  const terlihat = useTerlihat(kartu, 0.5);
  const [putaran, setPutaran] = useState(0);
  const terakhir = useRef(0);

  return (
    <li
      ref={kartu}
      data-main={terlihat}
      onPointerEnter={(e) => {
        if (e.timeStamp - terakhir.current < LAMA) return;
        terakhir.current = e.timeStamp;
        setPutaran((n) => n + 1);
      }}
      style={{ "--tunda": putaran > 0 ? "0s" : `${urut * 0.35}s` } as CSSProperties}
      className="hasil flex overflow-hidden rounded-kartu border border-garis bg-kartu sm:flex-col"
    >
      <div key={putaran} aria-hidden className="w-2/5 shrink-0 bg-utama/10 sm:w-full">
        {gambar}
      </div>
      <div className="self-center p-4 sm:self-auto">
        <h3 className="font-extrabold">{judul}</h3>
        <p className="mt-0.5 text-sm text-pretty text-redup">{keterangan}</p>
      </div>
    </li>
  );
}
