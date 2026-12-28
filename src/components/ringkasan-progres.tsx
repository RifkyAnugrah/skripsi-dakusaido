"use client";

import Link from "next/link";
import { DUNIA, posMilik } from "@/lib/alur";
import { hitungDunia, hitungSemua, hitungSemuaBintang, hitungTahap, useCentang } from "@/lib/progres";
import { BatangProgres } from "./batang-progres";
import { IkonPanah } from "./ikon";
import { IkonCentang, SatuBintang } from "./ikon-peta";

export function RingkasanProgres() {
  const centang = useCentang();
  const semua = hitungSemua(centang);
  const { bintang, maks } = hitungSemuaBintang(centang);
  const kini = DUNIA.find((d) => !hitungTahap(d, centang).tuntas);
  const berikutnya = kini?.tugas.filter((t) => !centang[t.id]).slice(0, 3) ?? [];

  return (
    <div className="grid gap-5 md:grid-cols-[2fr_3fr]">
      <section className="stiker rounded-kartu bg-kartu p-5 sm:p-6">
        <h2 className="huruf-judul text-xl">Perjalananmu</h2>
        <p className="huruf-judul mt-2 text-6xl tabular-nums">{semua.persen}%</p>
        <div className="mt-4 [--dunia:var(--color-emas)]">
          <BatangProgres persen={semua.persen} label="Progres keseluruhan" />
        </div>
        <p className="mt-4 text-redup">
          {semua.selesai} dari {semua.jumlah} tugas dan {semua.tahapTuntas} dari {DUNIA.length} tahap selesai
        </p>
        <div className="mt-6 flex items-center gap-4 border-t-2 border-garis pt-6 max-lg:hidden">
          <SatuBintang className="size-16" />
          <p>
            <span className="huruf-judul block text-4xl tabular-nums">
              {bintang}/{maks}
            </span>
            <span className="text-redup">bintang terkumpul</span>
          </p>
        </div>
      </section>

      <section data-dunia={kini?.kode ?? "penyebaran"} className="stiker warna-dunia rounded-kartu p-5 sm:p-6">
        {kini ? (
          <>
            <p className="font-bold">Kamu di tahap {kini.nomor}</p>
            <h2 className="huruf-judul text-3xl leading-tight">{kini.nama}</h2>
            <p className="mt-5 font-bold">Kerjakan berikutnya</p>
            <ul className="mt-2 grid gap-2">
              {berikutnya.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/alur#${posMilik(t.id)}`}
                    className="block rounded-xl border-2 border-tepi bg-white px-4 py-2.5 font-semibold hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-arang"
                  >
                    {t.judul}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={`/alur#${kini.kode}`}
              className="tombol-3d mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-arang"
            >
              Lanjut di peta <IkonPanah />
            </Link>
          </>
        ) : (
          <>
            <h2 className="huruf-judul text-3xl">Semua tahap selesai!</h2>
            <p className="mt-2 font-semibold">Selamat atas kelulusanmu!</p>
          </>
        )}
      </section>

      <section className="stiker rounded-kartu bg-kartu p-4 sm:p-6 md:col-span-2">
        <h2 className="huruf-judul px-2 text-xl">Semua tahap</h2>
        <ol className="mt-3 grid gap-1">
          {DUNIA.map((d) => {
            const h = hitungDunia(d, centang);
            return (
              <li key={d.kode} data-dunia={d.kode}>
                <Link
                  href={`/alur#${d.kode}`}
                  className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-latar focus-visible:outline-3 focus-visible:outline-fokus"
                >
                  <span className="warna-dunia grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] border-tepi text-lg font-bold">
                    {h.tuntas ? <IkonCentang className="size-6" /> : d.nomor}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="huruf-judul leading-tight">{d.nama}</span>
                      <span className="flex shrink-0 items-center gap-1 text-sm font-bold tabular-nums">
                        <SatuBintang className="size-5" />
                        <span className="sr-only">Bintang: </span>
                        {h.bintang}/{h.bintangMaks}
                      </span>
                    </span>
                    <span className="mt-1.5 block">
                      <BatangProgres persen={h.persen} label={`Progres ${d.nama}`} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
