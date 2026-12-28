"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ALUR, type Tugas } from "@/lib/alur";
import { cariBerkas } from "@/lib/berkas";
import { cariLembar } from "@/lib/lembar";
import { hitungSemua, hitungTahap, ubahCentang, useCentang } from "@/lib/progres";
import { BatangProgres } from "./batang-progres";
import { IkonPanah, IkonSimpan, IkonWa } from "./ikon";

export function AlurSkripsi() {
  const centang = useCentang();
  // Tahap yang dibuka atau ditutup pengguna; sisanya mengikuti tahap saat ini.
  const [pilihan, setPilihan] = useState<Record<string, boolean>>({});
  // Tahap saat ini dibekukan saat halaman dibuka, supaya tidak menutup sendiri ketika tuntas.
  const [awal, setAwal] = useState<string>();

  useEffect(() => {
    // Tautan seperti /alur#hasil langsung membuka tahap itu.
    const buka = () => {
      const kode = window.location.hash.slice(1);
      if (!ALUR.some((t) => t.kode === kode)) return;
      setPilihan((p) => ({ ...p, [kode]: true }));
      requestAnimationFrame(() => document.getElementById(kode)?.scrollIntoView());
    };
    buka();
    window.addEventListener("hashchange", buka);
    return () => window.removeEventListener("hashchange", buka);
  }, []);

  const kini = awal ?? hitungSemua(centang).tahapKini?.kode;

  return (
    <ol className="grid gap-4">
      {ALUR.map((tahap, i) => {
        const h = hitungTahap(tahap, centang);
        const terbuka = pilihan[tahap.kode] ?? tahap.kode === kini;
        return (
          <li key={tahap.kode} id={tahap.kode} className="scroll-mt-4 rounded-2xl bg-kartu">
            <h2>
              <button
                type="button"
                aria-expanded={terbuka}
                aria-controls={`isi-${tahap.kode}`}
                onClick={() => setPilihan((p) => ({ ...p, [tahap.kode]: !terbuka }))}
                className="flex w-full items-center gap-4 rounded-2xl p-4 text-left focus-visible:outline-3 focus-visible:outline-oranye-tua sm:p-6"
              >
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-full font-bold ${
                    h.tuntas ? "bg-wa text-white" : "bg-oranye text-navy"
                  }`}
                >
                  {h.tuntas ? "✓" : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-bold sm:text-xl">{tahap.nama}</span>
                  <span className="block text-sm text-redup">{tahap.keterangan}</span>
                </span>
                <span className="shrink-0 text-right text-sm font-semibold tabular-nums">
                  {h.selesai}/{h.jumlah}
                </span>
                <span
                  aria-hidden
                  className={`shrink-0 transition-transform motion-reduce:transition-none ${terbuka ? "-rotate-90" : "rotate-90"}`}
                >
                  <IkonPanah />
                </span>
              </button>
            </h2>
            <div id={`isi-${tahap.kode}`} hidden={!terbuka} className="px-4 pb-4 sm:px-6 sm:pb-6">
              <BatangProgres persen={h.persen} label={`Progres ${tahap.nama}`} />
              <ul className="mt-3 divide-y divide-garis">
                {tahap.tugas.map((t) => (
                  <ItemTugas
                    key={t.id}
                    tugas={t}
                    selesai={!!centang[t.id]}
                    saatUbah={(nilai) => {
                      setAwal(kini);
                      ubahCentang(t.id, nilai);
                    }}
                  />
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function ItemTugas({
  tugas,
  selesai,
  saatUbah,
}: {
  tugas: Tugas;
  selesai: boolean;
  saatUbah: (selesai: boolean) => void;
}) {
  const adaRincian = tugas.langkah || tugas.berkas;
  const unduhan = tugas.unduh && cariBerkas(tugas.unduh);
  return (
    <li className="py-3">
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={selesai}
          onChange={(e) => saatUbah(e.target.checked)}
          className="size-6 shrink-0 accent-oranye-tua"
        />
        <span className={`font-semibold ${selesai ? "text-redup line-through" : ""}`}>{tugas.judul}</span>
      </label>
      <div className="ml-9 grid gap-2">
        {tugas.catatan && <p className="text-sm text-pretty text-redup">{tugas.catatan}</p>}
        {adaRincian && (
          <details className="text-sm">
            <summary className="w-fit cursor-pointer py-1.5 font-semibold text-tautan">
              {tugas.langkah && tugas.berkas ? "Langkah dan berkas" : tugas.langkah ? "Langkah" : "Yang disiapkan"}
            </summary>
            {tugas.langkah && (
              <ol className="mt-1 list-decimal space-y-1 pl-5">
                {tugas.langkah.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ol>
            )}
            {tugas.berkas && (
              <>
                {tugas.langkah && <p className="mt-3 font-semibold">Berkas wajib</p>}
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {tugas.berkas.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </>
            )}
          </details>
        )}
        {(unduhan || tugas.lembar || tugas.pesan || tugas.tautan) && (
          <div className="flex flex-wrap gap-2 pt-1">
            {unduhan && (
              <a
                href={unduhan.lokasi}
                download
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-oranye px-4 text-sm font-bold text-navy hover:bg-oranye-tua focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-oranye-tua"
              >
                <IkonSimpan /> Unduh formulir
              </a>
            )}
            {tugas.lembar?.map((kode) => (
              <Link
                key={kode}
                href={`/isi/${kode}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-oranye px-4 text-sm font-bold text-navy hover:bg-oranye-tua focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-oranye-tua"
              >
                Isi {cariLembar(kode)?.label.toLowerCase()} <IkonPanah />
              </Link>
            ))}
            {tugas.pesan && (
              <Link
                href={`/pesan#${tugas.pesan}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-wa px-4 text-sm font-bold text-white hover:bg-wa-tua focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-wa"
              >
                <IkonWa /> Buat pesan
              </Link>
            )}
            {tugas.tautan && (
              <a
                href={tugas.tautan.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-lg border border-garis px-4 text-sm font-semibold text-tautan hover:bg-latar"
              >
                {tugas.tautan.label}
              </a>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
