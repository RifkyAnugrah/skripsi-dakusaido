"use client";

import Link from "next/link";
import { DUNIA, type IkonPos } from "@/lib/alur";
import { hitungSemua, hitungTahap, posBerikut, useCentang } from "@/lib/progres";
import { IkonPanah } from "./ikon";
import { IkonCentang, IkonPosPeta } from "./ikon-peta";

/** Pengguna baru memulai dari pos pertama; yang sudah punya centang melanjutkan ke pos berikutnya. */
export function TombolMulai() {
  const centang = useCentang();
  const { selesai, persen } = hitungSemua(centang);
  const berikut = posBerikut(centang);
  return (
    <Link
      href={berikut ? `/alur#${berikut.pos.kode}` : "/alur"}
      className="tombol-3d inline-flex min-h-14 items-center gap-3 rounded-2xl bg-emas px-6 py-2.5 text-lg font-bold text-arang [--tebal:6px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta"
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
    </Link>
  );
}

const IKON_DUNIA: Record<string, IkonPos> = {
  judul: "pensil",
  proposal: "folder",
  hasil: "telusur",
  tutup: "panggung",
  wisuda: "toga",
  penyebaran: "kirim",
};

/** Cuplikan peta di Beranda; tiap tahap membuka petanya. */
export function CuplikanPeta() {
  const centang = useCentang();
  return (
    <nav aria-label="Enam tahap di peta" className="stiker mx-auto max-w-5xl lg:max-w-310 rounded-3xl bg-latar px-2 pt-6 pb-5 sm:px-6">
      <ol className="grid grid-cols-3 gap-y-5 lg:grid-cols-6">
        {DUNIA.map((d, i) => {
          const { tuntas, persen } = hitungTahap(d, centang);
          return (
            <li key={d.kode} data-dunia={d.kode} className={`relative ${i % 2 ? "translate-y-3" : ""}`}>
              {i < DUNIA.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute top-9 left-full flex -translate-x-1/2 gap-1.5 ${i % 2 ? "-rotate-12" : "rotate-12"} ${i === 2 ? "max-lg:hidden" : ""}`}
                >
                  {[1, 2].map((n) => (
                    <span
                      key={n}
                      className={`size-2.5 rounded-full border-2 border-tepi ${tuntas ? "bg-(--dunia)" : "bg-kartu"}`}
                    />
                  ))}
                </span>
              )}
              <Link
                href={`/alur#${d.kode}`}
                className="group flex flex-col items-center gap-3 rounded-2xl px-1 pb-1 text-center focus-visible:outline-3 focus-visible:outline-fokus"
              >
                <span className="tombol-3d warna-dunia relative grid size-16 place-items-center rounded-full [--tebal:6px] sm:size-20">
                  <IkonPosPeta nama={IKON_DUNIA[d.kode]} className="size-8 sm:size-9" />
                  {tuntas && (
                    <span className="absolute -right-1.5 -bottom-1 grid size-7 place-items-center rounded-full border-2 border-tepi bg-white">
                      <IkonCentang className="size-4" />
                    </span>
                  )}
                </span>
                <span>
                  <span className="block text-sm leading-tight font-extrabold group-hover:underline sm:text-base">
                    {d.nama}
                  </span>
                  {persen > 0 && (
                    <span className="mt-0.5 block text-xs text-redup sm:text-sm">{persen}% selesai</span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
