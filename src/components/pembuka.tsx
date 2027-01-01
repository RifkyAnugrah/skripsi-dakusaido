"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { DUNIA } from "@/lib/alur";
import { hitungSemua, hitungTahap, useCentang } from "@/lib/progres";
import { JALUR_PESAWAT } from "./ikon";
import { garisIkon, IKON_TAHAP, IkonCentang, IkonPosPeta } from "./ikon-peta";
import { gayaKartu } from "./kartu";
import { tugasBerikut } from "./ringkasan-progres";
import { TautanTombol } from "./tombol";

/** Tampil di atas Beranda bagi yang sudah punya progres, baik sudah masuk maupun belum. */
export function LangkahBerikut() {
  const centang = useCentang();
  const { selesai, persen } = hitungSemua(centang);
  const { tugas, kode, pos } = tugasBerikut(centang);
  if (selesai === 0 || !tugas) return null;
  return (
    <section
      aria-labelledby="judul-langkah"
      className="mb-6 flex items-center justify-between gap-4 border-b border-garis pb-5"
    >
      <div className="min-w-0">
        <h2 id="judul-langkah" className="text-sm font-bold text-tautan">
          Langkah berikutnya
        </h2>
        <p className="mt-0.5 leading-snug font-extrabold text-balance">{tugas.judul}</p>
        <p className="mt-0.5 text-sm text-redup">
          {pos?.nama} · {persen}% selesai
        </p>
      </div>
      <TautanTombol href={`/alur#${kode}`} className="shrink-0">
        Buka
      </TautanTombol>
    </section>
  );
}

/**
 * Pesawat dari mesin lembar melintas di belakang bulatan tahap. Di layar lebar satu lintasan untuk
 * enam tahap; di HP dua baris, dan pesawatnya pindah ke baris kedua setelah baris pertama selesai.
 */
const Lintasan = ({ baris }: { baris: 1 | 2 }) => (
  <span
    aria-hidden
    data-baris={baris}
    className={`lintasan pointer-events-none absolute -top-1 left-0 block h-14 w-[300%] overflow-hidden ${
      baris === 1 ? "lg:w-[600%]" : "lg:hidden"
    }`}
  >
    <span className="melintas flex h-full items-center justify-end">
      <span className="h-0.5 w-20 rounded-full bg-linear-to-l from-utama to-transparent" />
      <svg {...garisIkon} className="size-7 rotate-45 fill-kartu text-tautan">
        <path d={JALUR_PESAWAT} />
      </svg>
    </span>
  </span>
);

/** Cuplikan peta di Beranda; tiap tahap membuka petanya. */
export function CuplikanPeta() {
  const centang = useCentang();
  const kini = DUNIA.find((d) => !hitungTahap(d, centang).tuntas);
  return (
    <nav aria-label="Enam tahap di peta" className={`${gayaKartu} px-2 py-4 sm:px-6`}>
      <ol className="grid grid-cols-3 gap-y-4 lg:grid-cols-6">
        {DUNIA.map((d, i) => {
          const { tuntas } = hitungTahap(d, centang);
          return (
            <li key={d.kode} className="relative">
              {i % 3 === 0 && <Lintasan baris={i === 0 ? 1 : 2} />}
              {i < DUNIA.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute top-5 left-full flex -translate-x-1/2 gap-1.5 ${i === 2 ? "max-lg:hidden" : ""}`}
                >
                  {[1, 2].map((n) => (
                    <span
                      key={n}
                      style={{ "--urut": i * 2 + n } as CSSProperties}
                      className={`titik-muncul size-2 rounded-full ${tuntas ? "bg-utama" : "bg-jalur"}`}
                    />
                  ))}
                </span>
              )}
              <Link
                href={`/alur#${d.kode}`}
                className="group flex flex-col items-center gap-2.5 rounded-2xl px-1 pb-1 text-center focus-visible:outline-3 focus-visible:outline-fokus"
              >
                <span className="dilewati relative" style={{ "--urut": i } as CSSProperties}>
                {d === kini && <span aria-hidden className="denyut absolute -inset-1 rounded-full bg-utama" />}
                <span
                  className={`timbul relative grid size-12 place-items-center rounded-full [--tebal:4px] ${
                    tuntas ? "pos-selesai" : d === kini ? "pos-berikut" : "pos-lain"
                  }`}
                >
                  {tuntas ? (
                    <IkonCentang gambar className="size-6" />
                  ) : (
                    <IkonPosPeta nama={IKON_TAHAP[d.kode]} aktif={d === kini} className="size-6" />
                  )}
                </span>
                </span>
                <span className="text-sm leading-tight font-extrabold group-hover:underline">
                  {d.nomor}. {d.nama}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
