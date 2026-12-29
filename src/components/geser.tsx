"use client";

import { useLayoutEffect, useRef, type HTMLAttributes } from "react";
import { gerakDikurangi } from "@/lib/gerak";

/**
 * Wadah pilihan berjajar. Pilihan yang aktif memuat elemen `data-penanda`; saat `kunci` berganti,
 * penanda di tempat baru bergeser dari tempat lamanya. Tata letaknya sendiri tidak ikut bergerak.
 */
export function WadahGeser({ kunci, ...sisa }: { kunci: string | number } & HTMLAttributes<HTMLDivElement>) {
  const wadah = useRef<HTMLDivElement>(null);
  const terakhir = useRef<{ x: number; lebar: number; wadah: number }>(undefined);

  useLayoutEffect(() => {
    const w = wadah.current;
    const penanda = w?.querySelector<HTMLElement>("[data-penanda]");
    const a = w?.getBoundingClientRect();
    const b = penanda?.getBoundingClientRect();
    const lama = terakhir.current;
    terakhir.current = undefined;
    if (!w || !penanda || !a || !b?.width) return;
    const kini = { x: b.left - a.left + w.scrollLeft, lebar: b.width, wadah: a.width };
    terakhir.current = kini;
    // Setelah lebar layar berubah, letak lamanya tidak berlaku lagi.
    if (!lama || lama.wadah !== kini.wadah || lama.x === kini.x || gerakDikurangi()) return;
    penanda.animate(
      [
        { transformOrigin: "left", transform: `translateX(${lama.x - kini.x}px) scaleX(${lama.lebar / kini.lebar})` },
        { transformOrigin: "left", transform: "none" },
      ],
      { duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" },
    );
  }, [kunci]);

  return <div ref={wadah} {...sisa} />;
}

/** Latar pilihan yang aktif pada `gayaSegmen`. */
export const PenandaSegmen = () => (
  <span aria-hidden data-penanda className="absolute -inset-px -z-1 rounded-xl border border-garis-tegas bg-kartu" />
);
