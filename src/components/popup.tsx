"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { IkonTutup } from "./ikon-peta";

/** Naik dari bawah di HP, di tengah layar mulai dari tablet. */
export function Popup({
  terbuka,
  saatTutup,
  idJudul,
  dunia,
  className = "sm:max-w-lg",
  children,
}: {
  terbuka: boolean;
  /** Dipanggil setelah pop-up benar-benar tertutup. */
  saatTutup: () => void;
  idJudul: string;
  /** Kode tahap yang warnanya dipakai di dalamnya. */
  dunia?: string;
  className?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Ditutup juga saat pindah halaman, supaya halaman berikutnya tidak ikut terkunci.
  useEffect(() => {
    if (!terbuka) return;
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, [terbuka]);

  return (
    <dialog
      ref={dialog}
      data-dunia={dunia}
      aria-labelledby={idJudul}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      onClose={(e) => {
        // Peristiwa tertunda dari penutupan sebelumnya, padahal pop-up sudah dibuka lagi.
        if (!e.currentTarget.open) saatTutup();
      }}
      className={`panel mx-0 mt-auto mb-0 max-h-[88dvh] w-full max-w-none flex-col overflow-hidden rounded-t-kartu border-2 border-garis bg-latar p-0 text-left text-tinta backdrop:bg-black/60 open:flex max-sm:border-x-0 max-sm:border-b-0 sm:m-auto sm:max-h-[85dvh] sm:rounded-kartu ${className}`}
    >
      {terbuka && children}
    </dialog>
  );
}

export const TombolTutup = ({ saatTutup, className = "text-redup hover:bg-lembut hover:text-tinta" }: { saatTutup: () => void; className?: string }) => (
  <button
    type="button"
    onClick={saatTutup}
    aria-label="Tutup"
    className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl transition-colors focus-visible:outline-3 focus-visible:outline-current ${className}`}
  >
    <IkonTutup />
  </button>
);
