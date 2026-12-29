"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { DUNIA, type Dunia } from "@/lib/alur";
import { tandaiSemua, useCentang } from "@/lib/progres";
import { IKON_TAHAP, IkonPosPeta } from "./ikon-peta";
import { Popup, TombolTutup } from "./popup";
import { Tombol } from "./tombol";

/** Untuk pengguna yang skripsinya sudah berjalan: pilih tahap, lalu tandai tahap sebelumnya. */
export function PilihTahap({
  className = "min-h-11 cursor-pointer rounded-lg px-2 font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus",
  children = "Aku sudah jalan, pilih tahapku",
}: {
  className?: string;
  children?: ReactNode;
}) {
  const idJudul = useId();
  const router = useRouter();
  const centang = useCentang();
  const [terbuka, setTerbuka] = useState(false);
  const [tujuan, setTujuan] = useState<Dunia>();

  const belum = (d: Dunia) => d.tugas.filter((t) => !centang[t.id]).map((t) => t.id);
  const sebelumnya = tujuan ? DUNIA.slice(0, tujuan.nomor - 1).filter((d) => belum(d).length > 0) : [];
  const jumlah = sebelumnya.flatMap(belum).length;

  const buka = (d: Dunia) => {
    setTerbuka(false);
    router.push(`/alur#${d.kode}`);
  };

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
          setTerbuka(true);
        }}
        className={className}
      >
        {children}
      </button>
      <Popup terbuka={terbuka} saatTutup={() => setTerbuka(false)} idJudul={idJudul}>
        <div className="overflow-y-auto p-4 pb-6 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id={idJudul} className="huruf-judul text-xl text-balance">
              {tujuan ? `Tandai ${jumlah} tugas sebelumnya sebagai selesai?` : "Kamu sampai di tahap mana?"}
            </h2>
            <TombolTutup saatTutup={() => setTerbuka(false)} />
          </div>
          {tujuan ? (
            <div className="muncul">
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
                <Tombol
                  jenis="utama"
                  ukuran="md"
                  autoFocus
                  onClick={() => {
                    tandaiSemua(sebelumnya.flatMap(belum));
                    buka(tujuan);
                  }}
                >
                  Ya, tandai {jumlah} tugas
                </Tombol>
                <Tombol ukuran="md" onClick={() => buka(tujuan)}>
                  Jangan tandai, buka petanya saja
                </Tombol>
                <button
                  type="button"
                  onClick={() => setTujuan(undefined)}
                  className="min-h-11 cursor-pointer rounded-lg font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus"
                >
                  Pilih tahap lain
                </button>
              </div>
            </div>
          ) : (
            <ul className="mt-4 grid gap-3">
              {DUNIA.map((d, i) => (
                <li key={d.kode} className="muncul-urut" style={{ "--urut": i } as CSSProperties}>
                  <Tombol ukuran="md" onClick={() => pilih(d)} className="w-full justify-start! gap-3! px-3!">
                    <IkonPosPeta nama={IKON_TAHAP[d.kode]} className="size-6 shrink-0" />
                    {d.nomor}. {d.nama}
                  </Tombol>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Popup>
    </>
  );
}
