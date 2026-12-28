"use client";

import Link from "next/link";
import { DUNIA } from "@/lib/alur";
import { hitungSemua, hitungTahap, posBerikut, useCentang } from "@/lib/progres";
import { IkonPanah } from "./ikon";
import { IKON_TAHAP, IkonCentang, IkonPosPeta } from "./ikon-peta";
import { gayaKartu } from "./kartu";
import { TautanTombol } from "./tombol";

/** Pengguna baru memulai dari pos pertama; yang sudah punya centang kembali ke Dashboard. */
export function TombolMulai() {
  const centang = useCentang();
  const { selesai, persen } = hitungSemua(centang);
  const berikut = posBerikut(centang);
  return (
    <TautanTombol
      href={selesai === 0 && berikut ? `/alur#${berikut.pos.kode}` : "/alur"}
      jenis="utama"
      ukuran="lg"
      className="gap-3!"
    >
      <span>
        {selesai === 0 ? "Mulai dari judul" : berikut ? "Lanjutkan" : "Lihat petamu"}
        {selesai > 0 && (
          <span className="block text-sm font-semibold">
            {berikut && `${berikut.pos.nama} · `}
            {persen}% selesai
          </span>
        )}
      </span>
      <IkonPanah />
    </TautanTombol>
  );
}

/** Cuplikan peta di Beranda; tiap tahap membuka petanya. */
export function CuplikanPeta() {
  const centang = useCentang();
  const kini = DUNIA.find((d) => !hitungTahap(d, centang).tuntas);
  return (
    <nav aria-label="Enam tahap di peta" className={`${gayaKartu} mx-auto max-w-5xl px-2 py-6 sm:px-6`}>
      <ol className="grid grid-cols-3 gap-y-6 lg:grid-cols-6">
        {DUNIA.map((d, i) => {
          const { tuntas } = hitungTahap(d, centang);
          return (
            <li key={d.kode} className="relative">
              {i < DUNIA.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute top-7 left-full flex -translate-x-1/2 gap-1.5 sm:top-9 ${i === 2 ? "max-lg:hidden" : ""}`}
                >
                  {[1, 2].map((n) => (
                    <span key={n} className={`size-2 rounded-full ${tuntas ? "bg-utama" : "bg-garis"}`} />
                  ))}
                </span>
              )}
              <Link
                href={`/alur#${d.kode}`}
                className="group flex flex-col items-center gap-3 rounded-2xl px-1 pb-1 text-center focus-visible:outline-3 focus-visible:outline-fokus"
              >
                <span
                  className={`timbul grid size-16 place-items-center rounded-full [--tebal:6px] sm:size-20 ${
                    tuntas ? "pos-selesai" : d === kini ? "pos-berikut" : "pos-lain"
                  }`}
                >
                  {tuntas ? (
                    <IkonCentang className="size-8" />
                  ) : (
                    <IkonPosPeta nama={IKON_TAHAP[d.kode]} aktif={d === kini} className="size-7 sm:size-8" />
                  )}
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
