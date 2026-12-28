import type { ReactNode } from "react";

export const gayaIsian =
  "w-full scroll-mt-24 scroll-mb-64 min-h-12 rounded-2xl border border-garis-tegas bg-kartu px-3.5 py-2.5 text-base text-tinta outline-none " +
  "transition-[border-color,box-shadow] duration-200 hover:border-tinta " +
  "focus-visible:border-tautan focus-visible:ring-3 focus-visible:ring-utama/40 " +
  "aria-invalid:border-galat";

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
  galat,
  catatan,
  children,
}: {
  id: string;
  label: string;
  labelTersembunyi?: boolean;
  galat?: string;
  catatan?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid content-start gap-1.5">
      <label id={`${id}-label`} htmlFor={id} className={labelTersembunyi ? "sr-only" : "text-sm font-bold text-tinta"}>
        {label}
      </label>
      {children}
      {(galat || catatan) && (
        <p id={`${id}-pesan`} className={`text-sm ${galat ? "text-galat" : "text-redup"}`}>
          {galat ?? catatan}
        </p>
      )}
    </div>
  );
}
