"use client";

import Link from "next/link";
import { ALUR } from "@/lib/alur";
import { hitungSemua, hitungTahap, useCentang } from "@/lib/progres";
import { BatangProgres } from "./batang-progres";
import { IkonPanah } from "./ikon";

export function RingkasanProgres() {
  const centang = useCentang();
  const semua = hitungSemua(centang);
  const kini = semua.tahapKini;
  const berikutnya = kini?.tugas.filter((t) => !centang[t.id]).slice(0, 3) ?? [];

  return (
    <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
      <section className="rounded-2xl bg-kartu p-6">
        <h2 className="font-bold text-redup">Progres keseluruhan</h2>
        <p className="huruf-lebar mt-2 text-6xl font-extrabold tabular-nums">{semua.persen}%</p>
        <div className="mt-4">
          <BatangProgres persen={semua.persen} label="Progres keseluruhan" />
        </div>
        <p className="mt-4 text-redup">
          {semua.selesai} dari {semua.jumlah} tugas, {semua.tahapTuntas} dari {ALUR.length} tahap selesai
        </p>
      </section>

      <section className="rounded-2xl bg-navy p-6 text-white">
        {kini ? (
          <>
            <h2 className="font-bold text-white/80">Tahap saat ini</h2>
            <p className="huruf-lebar mt-1 text-2xl font-extrabold">{kini.nama}</p>
            <p className="mt-5 font-semibold">Kerjakan berikutnya</p>
            <ul className="mt-2 grid gap-2">
              {berikutnya.map((t) => (
                <li key={t.id} className="rounded-lg bg-white/10 px-4 py-3">
                  {t.judul}
                </li>
              ))}
            </ul>
            <Link
              href={`/alur#${kini.kode}`}
              className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-oranye px-5 font-bold text-navy hover:bg-oranye-tua focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Buka tahap ini <IkonPanah />
            </Link>
          </>
        ) : (
          <>
            <h2 className="huruf-lebar text-2xl font-extrabold">Semua tahap selesai</h2>
            <p className="mt-2 text-white/80">Selamat atas kelulusan Anda.</p>
          </>
        )}
      </section>

      <section className="rounded-2xl bg-kartu p-4 sm:p-6 md:col-span-2">
        <h2 className="px-2 text-xl font-bold">Semua tahap</h2>
        <ol className="mt-3 grid gap-1">
          {ALUR.map((t, i) => {
            const h = hitungTahap(t, centang);
            return (
              <li key={t.kode}>
                <Link
                  href={`/alur#${t.kode}`}
                  className="block rounded-xl px-2 py-3 hover:bg-latar focus-visible:outline-3 focus-visible:outline-oranye-tua"
                >
                  <span className="mb-2 flex justify-between gap-4 font-semibold">
                    <span>
                      {i + 1}. {t.nama}
                    </span>
                    <span className="tabular-nums text-redup">{h.persen}%</span>
                  </span>
                  <BatangProgres persen={h.persen} label={`Progres ${t.nama}`} />
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
