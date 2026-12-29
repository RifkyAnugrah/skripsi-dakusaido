"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Lebih lama dari jeda baris terakhir ditambah gerakannya. */
const LAMA = 1000;

/** Barisnya muncul berurutan saat daftarnya pertama kali terlihat, dan hanya sekali. */
export function DaftarMuncul({ isi, className = "" }: { isi: ReactNode[]; className?: string }) {
  const daftar = useRef<HTMLUListElement>(null);
  // Yang sudah terlihat sejak halaman dibuka langsung bergerak lewat CSS, tanpa menunggu JavaScript.
  const [keadaan, setKeadaan] = useState<"awal" | "tunggu" | "muncul" | "selesai">("awal");

  useEffect(() => {
    if (keadaan === "selesai") return;
    if (keadaan === "muncul") {
      const jeda = setTimeout(() => setKeadaan("selesai"), LAMA);
      return () => clearTimeout(jeda);
    }
    const pengamat = new IntersectionObserver(([e]) => setKeadaan(e.isIntersecting ? "muncul" : "tunggu"));
    pengamat.observe(daftar.current!);
    return () => pengamat.disconnect();
  }, [keadaan]);

  return (
    <ul ref={daftar} data-keadaan={keadaan} className={`daftar-muncul ${className}`}>
      {isi.map((baris, i) => (
        <li key={i} style={{ "--urut": i } as CSSProperties}>
          {baris}
        </li>
      ))}
    </ul>
  );
}
