import { useState } from "react";
import { garisIkon } from "./ikon-peta";
import { Popup } from "./popup";
import { Tombol } from "./tombol";

export const IkonWajib = ({ className = "" }: { className?: string }) => (
  <svg {...garisIkon} strokeWidth={3} className={className}>
    <path d="M12 5v8.5M12 18.5v.01" />
  </svg>
);

/** Tanda di sudut kiri atas pos yang punya berkas wajib. Isinya muncul saat tandanya ditekan. */
export function TandaWajib({ kode, nama, isi }: { kode: string; nama: string; isi: string }) {
  const [terbuka, setTerbuka] = useState(false);
  const idJudul = `judul-wajib-${kode}`;
  return (
    <>
      {/* Bidang tekannya lebih besar dari gambarnya supaya mudah disentuh di HP. */}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Berkas wajib untuk ${nama}`}
        onClick={() => setTerbuka(true)}
        className="absolute top-0 left-0 grid size-8 cursor-pointer place-items-center rounded-full border-3 border-latar bg-utama text-atas-utama before:absolute before:-inset-2 before:rounded-full focus-visible:outline-3 focus-visible:outline-fokus"
      >
        <IkonWajib className="size-5" />
      </button>
      <Popup terbuka={terbuka} saatTutup={() => setTerbuka(false)} idJudul={idJudul} className="sm:max-w-md">
        <div className="overflow-y-auto p-5 pb-6 sm:p-6">
          <h2 id={idJudul} className="huruf-judul text-xl">
            Berkas wajib
          </h2>
          <p className="text-sm text-redup">{nama}</p>
          <p className="mt-4 text-pretty">{isi}</p>
          <Tombol jenis="utama" ukuran="md" autoFocus onClick={() => setTerbuka(false)} className="mt-6 w-full">
            Oke
          </Tombol>
        </div>
      </Popup>
    </>
  );
}
