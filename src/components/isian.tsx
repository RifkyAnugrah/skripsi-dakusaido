import type { ReactNode } from "react";
import { IkonCentang } from "./ikon-peta";

export const gayaIsian =
  "w-full scroll-mt-24 scroll-mb-64 min-h-12 rounded-2xl border border-garis-tegas bg-kartu px-3.5 py-2.5 text-base text-tinta outline-none " +
  "transition-[border-color,box-shadow] duration-200 hover:border-tinta " +
  "focus-visible:border-tautan focus-visible:ring-3 focus-visible:ring-utama/40 " +
  "aria-invalid:border-galat";

/** Tombol pilihan berjajar di dalam `WadahGeser`. Yang aktif memuat `PenandaSegmen`. */
export const gayaWadahSegmen = "isolate gap-1 rounded-2xl bg-lembut p-1 text-sm font-extrabold";
export const gayaSegmen =
  "relative min-h-11 cursor-pointer rounded-xl border border-transparent px-3 text-redup transition-colors hover:text-tinta " +
  "has-checked:text-tinta aria-pressed:text-tinta " +
  "focus-visible:outline-3 focus-visible:outline-fokus has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-fokus";

export function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <fieldset className="masuk min-w-0">
      <legend className="float-left mb-3 w-full font-extrabold">{judul}</legend>
      <div className="clear-both grid gap-4">{children}</div>
    </fieldset>
  );
}

export function Baris({
  id,
  label,
  labelTersembunyi = false,
  beres = false,
  petunjuk,
  galat,
  peringatan,
  catatan,
  children,
}: {
  id: string;
  label: string;
  labelTersembunyi?: boolean;
  /** Isiannya sudah benar dan sedang tidak diketik. */
  beres?: boolean;
  /** Tampil di antara label dan isiannya. */
  petunjuk?: string;
  galat?: string;
  /** Perlu dilihat lagi, tetapi tidak menghalangi lembarnya disimpan. */
  peringatan?: string;
  catatan?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid content-start gap-1.5">
      <label id={`${id}-label`} htmlFor={id} className={labelTersembunyi ? "sr-only" : "flex w-fit items-center gap-1 text-sm font-bold text-tinta"}>
        {label}
        {beres && !labelTersembunyi && <IkonCentang gambar className="size-4 text-tautan" />}
      </label>
      {petunjuk && (
        <p id={`${id}-petunjuk`} className="text-sm text-pretty text-redup">
          {petunjuk}
        </p>
      )}
      {children}
      {(galat || peringatan || catatan) && (
        <p id={`${id}-pesan`} className={`text-sm ${galat || peringatan ? "text-galat" : "text-redup"}`}>
          {galat ?? peringatan ?? catatan}
        </p>
      )}
    </div>
  );
}
