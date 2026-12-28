"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { IkonLatar } from "./ikon-latar";

/** Dipakai hanya sampai halaman terbuka di browser; setelah itu tahunnya dari perangkat. */
const TAHUN_AWAL = 2026;

function dengarkan(ulang: () => void) {
  // Halaman yang dibiarkan terbuka melewati tahun baru ikut diperbarui saat dilihat lagi.
  document.addEventListener("visibilitychange", ulang);
  return () => document.removeEventListener("visibilitychange", ulang);
}

export function HakCipta({ className = "" }: { className?: string }) {
  const tahun = useSyncExternalStore(
    dengarkan,
    () => new Date().getFullYear(),
    () => TAHUN_AWAL,
  );
  return (
    <footer
      className={`relative overflow-x-clip border-t border-garis px-4 pt-8 text-center text-xs text-balance text-redup ${className}`}
    >
      <IkonLatar nama="buku" className="top-15 left-4 size-14 -rotate-12 sm:top-5 sm:left-[8%] sm:size-22" />
      <IkonLatar nama="toga" className="top-15 right-4 size-14 rotate-12 sm:top-5 sm:right-[8%] sm:size-24" />
      Dikembangkan oleh Admin Dakusaido © {tahun}
      <Link
        href="/privasi"
        className="mx-auto mt-1 flex min-h-11 w-fit items-center px-2 text-tautan underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus"
      >
        Privasi
      </Link>
    </footer>
  );
}
