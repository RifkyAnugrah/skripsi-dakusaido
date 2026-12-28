"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DUNIA, type Dunia } from "@/lib/alur";
import { tandaiSemua, useCentang } from "@/lib/progres";
import { IkonTutup } from "./ikon-peta";

const gayaTombol =
  "tombol-3d min-h-12 cursor-pointer rounded-xl px-5 py-2 font-bold " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus";

/** Untuk pengguna yang skripsinya sudah berjalan: pilih tahap, lalu tandai tahap sebelumnya. */
export function PilihTahap() {
  const router = useRouter();
  const centang = useCentang();
  const dialog = useRef<HTMLDialogElement>(null);
  const [tujuan, setTujuan] = useState<Dunia>();

  // Ditutup juga saat pindah halaman, supaya halaman berikutnya tidak ikut terkunci.
  useEffect(() => {
    const d = dialog.current;
    return () => d?.close();
  }, []);

  const belum = (d: Dunia) => d.tugas.filter((t) => !centang[t.id]).map((t) => t.id);
  const sebelumnya = tujuan ? DUNIA.slice(0, tujuan.nomor - 1).filter((d) => belum(d).length > 0) : [];
  const jumlah = sebelumnya.flatMap(belum).length;

  const buka = (d: Dunia) => router.push(`/alur#${d.kode}`);

  function pilih(d: Dunia) {
    if (DUNIA.slice(0, d.nomor - 1).some((x) => belum(x).length > 0)) setTujuan(d);
    else buka(d);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setTujuan(undefined);
          dialog.current?.showModal();
        }}
        className="min-h-11 cursor-pointer rounded-lg px-2 font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-tinta"
      >
        Aku sudah jalan, pilih tahapku
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="judul-tahap"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="panel stiker mx-0 mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-kartu p-0 text-left text-tinta backdrop:bg-black/60 sm:m-auto sm:max-w-lg sm:rounded-3xl"
      >
        <div className="p-4 pb-6 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id="judul-tahap" className="huruf-judul text-2xl text-balance">
              {tujuan ? `Tandai ${jumlah} tugas sebelumnya sebagai selesai?` : "Kamu sampai di tahap mana?"}
            </h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Tutup"
              className="tombol-3d grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-kartu focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus"
            >
              <IkonTutup />
            </button>
          </div>
          {tujuan ? (
            <>
              <p className="mt-3">
                Kamu memilih <strong>{tujuan.nama}</strong>. Tugas yang akan ditandai:
              </p>
              <ul className="mt-2 list-disc pl-5">
                {sebelumnya.map((d) => (
                  <li key={d.kode}>
                    {d.nama}: {belum(d).length} tugas
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-redup">
                Centang yang sudah ada tidak berubah, dan ini bisa dibatalkan di peta.
              </p>
              <div className="mt-5 grid gap-3">
                <button
                  type="button"
                  autoFocus
                  data-dunia={tujuan.kode}
                  onClick={() => {
                    tandaiSemua(sebelumnya.flatMap(belum));
                    buka(tujuan);
                  }}
                  className={`${gayaTombol} warna-dunia`}
                >
                  Ya, tandai {jumlah} tugas
                </button>
                <button type="button" onClick={() => buka(tujuan)} className={`${gayaTombol} bg-kartu`}>
                  Jangan tandai, buka petanya saja
                </button>
                <button
                  type="button"
                  onClick={() => setTujuan(undefined)}
                  className="min-h-11 cursor-pointer rounded-lg font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus"
                >
                  Pilih tahap lain
                </button>
              </div>
            </>
          ) : (
            <ul className="mt-4 grid gap-3">
              {DUNIA.map((d) => (
                <li key={d.kode} data-dunia={d.kode}>
                  <button
                    type="button"
                    onClick={() => pilih(d)}
                    className={`${gayaTombol} flex w-full items-center gap-3 bg-kartu px-3! text-left`}
                  >
                    <span className="warna-dunia grid size-9 shrink-0 place-items-center rounded-full border-2 border-tepi">
                      {d.nomor}
                    </span>
                    {d.nama}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
