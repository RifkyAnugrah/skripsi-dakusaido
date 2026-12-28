"use client";

import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { gayaIsian } from "./isian";

/** Dipakai juga oleh `PilihDosen`, supaya semua daftar pilihan tampil sama. */
export const gayaPanelPilihan =
  "absolute inset-x-0 top-full z-10 mt-1.5 scroll-mb-64 overflow-hidden rounded-2xl border border-garis-tegas bg-kartu shadow-lg lg:scroll-mb-6";
export const gayaDaftarPilihan = "max-h-68 overflow-y-auto overscroll-contain p-1 empty:hidden";
export const gayaOpsi =
  "cursor-pointer rounded-xl border border-transparent px-3 py-2 not-aria-disabled:hover:bg-lembut aria-disabled:cursor-not-allowed aria-disabled:text-redup aria-selected:bg-lembut data-[terpilih=true]:border-garis-tegas";

export const PanahPilihan = ({ buka }: { buka: boolean }) => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    className={`size-5 shrink-0 transition-transform duration-200 ${buka ? "rotate-180" : ""}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/** Jeda antarhuruf saat mengetik awal nama pilihan. */
const JEDA_KETIK = 600;

/** Pengganti `select` bawaan browser. Labelnya dari `Baris` dengan `id` yang sama. */
export function Pilihan<N extends string>({
  id,
  nilai,
  opsi,
  placeholder = "",
  salah = false,
  idPesan,
  onPilih,
}: {
  id: string;
  nilai: N | "";
  /** Pilihan dengan `kelompok` yang sama harus berurutan. */
  opsi: readonly (readonly [nilai: N, nama: string, kelompok?: string])[];
  placeholder?: string;
  salah?: boolean;
  /** Elemen yang menjelaskan galat atau catatannya. */
  idPesan?: string;
  onPilih: (nilai: N) => void;
}) {
  const [buka, setBuka] = useState(false);
  const [sorot, setSorot] = useState(-1);
  const wadah = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const ketikan = useRef({ teks: "", waktu: 0 });
  const terpilih = opsi.findIndex(([n]) => n === nilai);

  useEffect(() => {
    if (!buka) return;
    panel.current?.querySelector("[data-terpilih=true]")?.scrollIntoView({ block: "nearest" });
    panel.current?.scrollIntoView({ block: "nearest" });
    // Di Safari, menyentuh ruang kosong tidak selalu melepas fokus tombolnya.
    const diLuar = (e: PointerEvent) => {
      if (!wadah.current?.contains(e.target as Node)) setBuka(false);
    };
    document.addEventListener("pointerdown", diLuar);
    return () => document.removeEventListener("pointerdown", diLuar);
  }, [buka]);

  function bukaDaftar(i = Math.max(terpilih, 0)) {
    setBuka(true);
    setSorot(i);
  }

  function pilih(i: number) {
    if (opsi[i]) onPilih(opsi[i][0]);
    setBuka(false);
  }

  function sorotKe(i: number) {
    setSorot(i);
    document.getElementById(`${id}-opsi-${i}`)?.scrollIntoView({ block: "nearest" });
  }

  function cariAwalan(huruf: string) {
    const kini = Date.now();
    const lanjut = kini - ketikan.current.waktu < JEDA_KETIK;
    const teks = (lanjut ? ketikan.current.teks : "") + huruf.toLowerCase();
    ketikan.current = { teks, waktu: kini };
    const i = opsi.findIndex(([, nama]) => nama.toLowerCase().startsWith(teks));
    if (i < 0) return;
    if (buka) sorotKe(i);
    else bukaDaftar(i);
  }

  function saatTombol(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const akhir = opsi.length - 1;
    const tujuan: Record<string, number> = {
      ArrowDown: Math.min(sorot + 1, akhir),
      ArrowUp: Math.max(sorot - 1, 0),
      Home: 0,
      End: akhir,
    };
    if (e.key in tujuan) {
      e.preventDefault();
      if (buka) sorotKe(tujuan[e.key]);
      else bukaDaftar();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (buka) pilih(sorot);
      else bukaDaftar();
    } else if (e.key === "Escape") {
      setBuka(false);
    } else if (e.key.length === 1) {
      cariAwalan(e.key);
    }
  }

  const kelompok = [...new Set(opsi.map(([, , k]) => k))];
  const isiKelompok = (milik?: string) =>
    opsi.map(
      ([n, nama, k], i) =>
        k === milik && (
          <div
            key={n}
            id={`${id}-opsi-${i}`}
            role="option"
            aria-selected={i === sorot}
            data-terpilih={i === terpilih}
            onClick={() => pilih(i)}
            className={gayaOpsi}
          >
            {nama}
          </div>
        ),
    );

  return (
    <div ref={wadah} className="relative min-w-0">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-controls={`${id}-daftar`}
        aria-activedescendant={buka && sorot >= 0 ? `${id}-opsi-${sorot}` : undefined}
        aria-invalid={salah}
        aria-describedby={idPesan}
        onClick={(e) => {
          // Safari tidak memfokuskan tombol yang diklik.
          e.currentTarget.focus();
          if (buka) setBuka(false);
          else bukaDaftar();
        }}
        onBlur={() => setBuka(false)}
        onKeyDown={saatTombol}
        // Firefox tetap mengeklik tombol saat spasi dilepas.
        onKeyUp={(e) => e.key === " " && e.preventDefault()}
        className={`${gayaIsian} flex cursor-pointer items-center gap-2 text-left`}
      >
        <span className={`min-w-0 flex-1 leading-snug ${terpilih < 0 ? "text-redup" : ""}`}>
          {opsi[terpilih]?.[1] ?? placeholder}
        </span>
        <span className="text-redup">
          <PanahPilihan buka={buka} />
        </span>
      </button>
      <div ref={panel} hidden={!buka} className={gayaPanelPilihan}>
        <div
          id={`${id}-daftar`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          // Fokus tetap di tombolnya, dan bilah gulir tidak menutup daftar.
          onMouseDown={(e) => e.preventDefault()}
          className={gayaDaftarPilihan}
        >
          {kelompok.map((k, n) =>
            k ? (
              <div key={k} role="group" aria-labelledby={`${id}-kelompok-${n}`}>
                <p id={`${id}-kelompok-${n}`} className="px-3 pt-3 pb-1 text-sm font-bold text-redup">
                  {k}
                </p>
                {isiKelompok(k)}
              </div>
            ) : (
              <Fragment key="">{isiKelompok(k)}</Fragment>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
