import Link from "next/link";
import type { ComponentProps } from "react";

const JENIS = {
  utama: "timbul bg-utama text-atas-utama disabled:bg-kunci disabled:text-redup",
  kedua: "border border-garis-tegas bg-kartu text-tinta transition-colors hover:bg-lembut disabled:border-transparent disabled:bg-kunci disabled:text-redup",
  bahaya: "border border-galat bg-kartu text-galat transition-colors hover:bg-galat/10 disabled:border-transparent disabled:bg-kunci disabled:text-redup",
} as const;

const UKURAN = {
  sm: "min-h-11 px-4 text-sm",
  md: "min-h-12 px-5 text-base",
  lg: "min-h-14 px-6 text-base",
} as const;

type Gaya = { jenis?: keyof typeof JENIS; ukuran?: keyof typeof UKURAN };

/** Tombol untuk semua halaman; dipakai langsung bila elemennya tautan biasa. */
export const gayaTombol = ({ jenis = "kedua", ukuran = "sm" }: Gaya = {}) =>
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-1.5 text-center leading-tight font-extrabold " +
  "select-none disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus " +
  `${JENIS[jenis]} ${UKURAN[ukuran]}`;

export const Tombol = ({ jenis, ukuran, className = "", ...sisa }: Gaya & ComponentProps<"button">) => (
  <button type="button" className={`${gayaTombol({ jenis, ukuran })} ${className}`} {...sisa} />
);

export const TautanTombol = ({ jenis, ukuran, className = "", ...sisa }: Gaya & ComponentProps<typeof Link>) => (
  <Link className={`${gayaTombol({ jenis, ukuran })} ${className}`} {...sisa} />
);
