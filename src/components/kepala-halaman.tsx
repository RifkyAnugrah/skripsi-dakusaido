import type { ReactNode } from "react";
import { IkonLatar, type NamaHias } from "./ikon-latar";

/** Judul halaman dengan ikon samar di ruang kosong di kanannya. */
export const KepalaHalaman = ({ judul, ikon, children }: { judul: string; ikon: NamaHias; children?: ReactNode }) => (
  <div className="relative mb-5 min-h-14 pr-20 lg:min-h-16">
    <IkonLatar nama={ikon} className="-top-1 right-0 size-16 rotate-12 lg:right-6 lg:size-20" />
    <h1 className="huruf-judul text-xl leading-tight">{judul}</h1>
    {children && <p className="mt-1 text-sm text-pretty text-redup">{children}</p>}
  </div>
);
