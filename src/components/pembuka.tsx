"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { DUNIA } from "@/lib/alur";
import { hitungSemua, hitungTahap, useAkun, useCentang } from "@/lib/progres";
import { BarProgres } from "./bar-progres";
import { IKON_TAHAP, IkonCentang, IkonPosPeta } from "./ikon-peta";
import { gayaKartu } from "./kartu";
import { PilihTahap } from "./pilih-tahap";
import { tugasBerikut } from "./ringkasan-progres";
import { gayaTombol, TautanTombol } from "./tombol";

/** Di layar lebar kedua bagiannya menyatu jadi satu panel; di layar sempit masing-masing satu kartu. */
const gayaBagian =
  "min-w-0 p-4 sm:p-5 max-lg:rounded-kartu max-lg:border max-lg:border-garis max-lg:bg-kartu";
const gayaTautan =
  "flex min-h-11 w-fit items-center text-sm font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus";
const BANYAK_TUGAS = 5;

/** Panel samping Beranda: langkah berikutnya dan tugas di tahap yang sedang berjalan. */
export function PanelProgres() {
  const centang = useCentang();
  // Progresnya baru diketahui setelah halaman aktif di browser.
  const siap = useAkun() !== undefined;
  const { selesai, persen } = hitungSemua(centang);
  const { dunia, tugas, kode, pos } = tugasBerikut(centang);

  if (selesai === 0) {
    // Di layar sempit cukup tautan "pilih tahapku" di bawah peta.
    return (
      <aside aria-labelledby="judul-ajakan" className={`${gayaKartu} p-5 max-lg:hidden ${siap ? "" : "invisible"}`}>
        <h2 id="judul-ajakan" className="font-extrabold">
          Sudah sampai tahap mana?
        </h2>
        <p className="mt-1 mb-4 text-sm text-pretty text-redup">
          Pilih tahapmu, lalu langkah berikutnya dan daftar tugasnya tampil di sini.
        </p>
        <PilihTahap className={`${gayaTombol({ jenis: "kedua" })} w-full`}>Pilih tahap</PilihTahap>
      </aside>
    );
  }

  // Dimulai dari satu tugas sebelum tugas berikutnya, supaya yang baru selesai ikut terlihat.
  const daftar = dunia?.tugas ?? [];
  const awal = Math.max(0, Math.min(daftar.findIndex((t) => t === tugas) - 1, daftar.length - BANYAK_TUGAS));
  return (
    <aside
      aria-label="Progres skripsimu"
      className="max-lg:contents lg:rounded-kartu lg:border lg:border-garis lg:bg-kartu"
    >
      <section aria-labelledby="judul-langkah" className={`${gayaBagian} max-lg:order-first`}>
        <h2 id="judul-langkah" className="text-sm font-bold text-tautan">
          Langkah berikutnya
        </h2>
        <p className="mt-0.5 leading-snug font-extrabold text-balance">{tugas?.judul ?? "Semua tahap selesai"}</p>
        {dunia && (
          <p className="mt-0.5 text-sm text-redup">
            {dunia.nama} · {pos?.nama}
          </p>
        )}
        <div className="mt-3 flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="mb-1.5 text-sm text-redup tabular-nums">{persen}% selesai</p>
            <BarProgres persen={persen} label="Progres keseluruhan" />
          </div>
          <TautanTombol href={kode ? `/alur#${kode}` : "/alur"} className="shrink-0">
            Buka
          </TautanTombol>
        </div>
      </section>
      {dunia && (
        <section aria-labelledby="judul-tugas" className={`${gayaBagian} pb-2! max-lg:order-last lg:border-t lg:border-garis`}>
          <h2 id="judul-tugas" className="font-extrabold">
            Tugas tahap ini
          </h2>
          <ul className="mt-3 grid gap-3">
            {daftar.slice(awal, awal + BANYAK_TUGAS).map((t) => {
              const beres = !!centang[t.id];
              return (
                <li key={t.id} className="flex gap-2.5 text-sm">
                  <span
                    aria-hidden
                    className={`grid size-5 shrink-0 place-items-center rounded-md border-2 ${beres ? "border-utama bg-utama text-atas-utama" : "border-garis-tegas"}`}
                  >
                    {beres && <IkonCentang className="size-3.5" />}
                  </span>
                  <span className={beres ? "text-redup line-through" : ""}>
                    {t.judul}
                    <span className="sr-only">{beres ? " (selesai)" : " (belum)"}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <Link href={`/alur#${dunia.kode}`} className={`${gayaTautan} mt-1`}>
            Lihat semua
          </Link>
        </section>
      )}
    </aside>
  );
}

/** Cuplikan peta di Beranda; tiap tahap membuka petanya. */
export function CuplikanPeta() {
  const centang = useCentang();
  const kini = DUNIA.find((d) => !hitungTahap(d, centang).tuntas);
  return (
    <nav aria-label="Enam tahap di peta" className={`${gayaKartu} px-2 py-4 sm:px-6 lg:px-2 xl:px-6`}>
      <ol className="grid grid-cols-3 gap-y-4 lg:grid-cols-6">
        {DUNIA.map((d, i) => {
          const { tuntas } = hitungTahap(d, centang);
          return (
            <li key={d.kode} className="relative">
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
                className="group flex flex-col items-center gap-2.5 rounded-2xl px-1 pb-1 text-center lg:px-0 xl:px-1 focus-visible:outline-3 focus-visible:outline-fokus"
              >
                <span className="relative">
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
