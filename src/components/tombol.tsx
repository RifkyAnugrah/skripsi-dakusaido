import Link from "next/link";
import type { ComponentProps } from "react";
import { mainkan } from "@/lib/mainkan";

const JENIS = {
  utama: "bg-aksi text-white transition-colors hover:bg-aksi-sorot active:bg-aksi-sorot kunci:bg-kunci kunci:text-redup",
  kedua: "border border-garis-tegas bg-kartu text-tinta transition-colors hover:bg-lembut kunci:border-transparent kunci:bg-kunci kunci:text-redup",
  bahaya: "border border-galat bg-kartu text-galat transition-colors hover:bg-galat/10 kunci:border-transparent kunci:bg-kunci kunci:text-redup",
} as const;

const UKURAN = {
  sm: "min-h-11 px-4 text-sm",
  md: "min-h-12 px-5 text-base",
} as const;

type Gaya = { jenis?: keyof typeof JENIS; ukuran?: keyof typeof UKURAN };

/** Tombol untuk semua halaman; dipakai langsung bila elemennya tautan biasa. */
export const gayaTombol = ({ jenis = "kedua", ukuran = "sm" }: Gaya = {}) =>
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl py-1.5 text-center leading-tight font-bold " +
  "select-none kunci:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus " +
  `${JENIS[jenis]} ${UKURAN[ukuran]}`;

/** Untuk tombol yang isiannya belum lengkap. */
export const KUNCI: ComponentProps<"button"> = {
  "aria-disabled": true,
  onClick: (e) => {
    e.preventDefault();
    mainkan(e.currentTarget, "tolak");
  },
};

/** `terkunci`: tampak nonaktif, dan bergoyang sekali bila tetap ditekan. */
export const Tombol = ({
  jenis,
  ukuran,
  className = "",
  terkunci = false,
  ...sisa
}: Gaya & { terkunci?: boolean } & ComponentProps<"button">) => (
  <button type="button" className={`${gayaTombol({ jenis, ukuran })} ${className}`} {...sisa} {...(terkunci && KUNCI)} />
);

export const TautanTombol = ({ jenis, ukuran, className = "", ...sisa }: Gaya & ComponentProps<typeof Link>) => (
  <Link className={`${gayaTombol({ jenis, ukuran })} ${className}`} {...sisa} />
);
