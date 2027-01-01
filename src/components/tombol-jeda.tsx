"use client";

import { useKurangiGerak } from "@/lib/gerak";

/** Tidak tampil bagi yang mengurangi gerakan, karena animasinya memang tidak berjalan. */
export function TombolJeda({ dijeda, onClick }: { dijeda: boolean; onClick: () => void }) {
  if (useKurangiGerak()) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 shrink-0 cursor-pointer rounded-md text-sm font-semibold text-tautan underline underline-offset-4 hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus"
    >
      {dijeda ? "Putar animasi" : "Jeda animasi"}
    </button>
  );
}
