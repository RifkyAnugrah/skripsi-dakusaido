import type { ReactNode } from "react";

/** Kabar singkat setelah tugas dicentang, dengan tombol untuk membatalkannya. */
export const Urungkan = ({ saatUrung, children = "Tersimpan." }: { saatUrung: () => void; children?: ReactNode }) => (
  <>
    {children}{" "}
    <button
      type="button"
      onClick={saatUrung}
      className="-my-3 min-h-11 cursor-pointer rounded px-1 font-extrabold text-tautan underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus"
    >
      Urungkan
    </button>
  </>
);
