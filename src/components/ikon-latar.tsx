import { IkonGoyang } from "./ikon-goyang";
import { IkonPosPeta } from "./ikon-peta";

export type NamaHias = "buku" | "toga" | "pensil" | "lembar" | "map" | "ide" | "piala" | "kalender";

/**
 * Ikon garis samar di ruang kosong; induknya harus `relative`. `className` mengatur letak,
 * ukuran, dan kemiringannya. Jangan ditaruh di belakang teks, isian, atau lembar.
 */
export const IkonLatar = ({ nama, className }: { nama: NamaHias; className: string }) => (
  <span aria-hidden data-hias className={`pointer-events-none absolute -z-10 text-tinta opacity-7 ${className}`}>
    {nama === "toga" || nama === "pensil" ? (
      <IkonPosPeta nama={nama} className="hias block size-full" />
    ) : (
      <IkonGoyang nama={nama} className="hias block size-full *:size-full" />
    )}
  </span>
);
