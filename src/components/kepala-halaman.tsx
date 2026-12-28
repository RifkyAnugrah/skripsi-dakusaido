import type { ReactNode } from "react";
import { IkonLatar, type NamaHias } from "./ikon-latar";

/** Judul halaman dengan ikon samar di kanannya, atau `hiasan` sebagai gantinya. */
export const KepalaHalaman = ({
  judul,
  ikon,
  hiasan,
  children,
}: {
  judul: string;
  ikon?: NamaHias;
  hiasan?: ReactNode;
  children?: ReactNode;
}) => (
  <div className={`relative mb-5 pr-24 ${hiasan ? "min-h-20 lg:min-h-26" : "min-h-14 lg:min-h-16"}`}>
    {ikon && <IkonLatar nama={ikon} className="-top-1 right-0 size-16 rotate-12 lg:right-6 lg:size-20" />}
    {hiasan}
    <h1 className="huruf-judul text-xl leading-tight">{judul}</h1>
    {children && <p className="mt-1 text-sm text-pretty text-redup">{children}</p>}
  </div>
);
