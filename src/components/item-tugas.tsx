import Link from "next/link";
import { useState } from "react";
import type { Tugas } from "@/lib/alur";
import { cariBerkas } from "@/lib/berkas";
import { cariLembar } from "@/lib/lembar";
import { IkonPanah, IkonWa } from "./ikon";
import { IkonGoyang } from "./ikon-goyang";
import { IkonCentang } from "./ikon-peta";

const gayaTombol =
  "tombol-3d inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus";

/** Satu tugas di dalam pos, beserta catatan, langkah, berkas, dan tombolnya. */
export function ItemTugas({
  tugas,
  selesai,
  saatUbah,
}: {
  tugas: Tugas;
  selesai: boolean;
  saatUbah: (selesai: boolean) => void;
}) {
  // Percikan hanya untuk centang yang baru ditekan, bukan yang sudah tersimpan.
  const [barusan, setBarusan] = useState(false);
  const adaRincian = tugas.langkah || tugas.berkas;
  const unduhan = tugas.unduh && cariBerkas(tugas.unduh);
  return (
    <li className="py-3">
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <span className="relative grid size-7 shrink-0 place-items-center">
          <input
            type="checkbox"
            checked={selesai}
            onChange={(e) => {
              setBarusan(e.target.checked);
              saatUbah(e.target.checked);
            }}
            className="size-7 cursor-pointer appearance-none rounded-lg border-[2.5px] border-redup bg-kartu checked:border-tepi checked:bg-(--dunia) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus"
          />
          {selesai && (
            <IkonCentang
              className={`pointer-events-none absolute size-5 text-arang ${barusan ? "bintang-muncul" : ""}`}
            />
          )}
          {selesai && barusan && (
            <span
              aria-hidden
              className="percik pointer-events-none absolute inset-0 rounded-full border-4 border-(--dunia)"
            />
          )}
        </span>
        <span className={`font-semibold ${selesai ? "text-redup line-through" : ""}`}>{tugas.judul}</span>
      </label>
      <div className="ml-10 grid gap-2">
        {tugas.catatan && <p className="text-sm text-pretty text-redup">{tugas.catatan}</p>}
        {adaRincian && (
          <details className="text-sm">
            <summary className="flex min-h-11 w-fit cursor-pointer items-center font-semibold text-tautan underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus">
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
          <div className="flex flex-wrap gap-x-2 gap-y-3 pt-1 pb-1">
            {unduhan && (
              <a href={unduhan.lokasi} download className={`${gayaTombol} bg-biru text-arang`}>
                <IkonGoyang nama="unduh" ukuran={20} /> Unduh formulir
              </a>
            )}
            {tugas.lembar?.map((kode) => (
              <Link key={kode} href={`/isi/${kode}?tugas=${tugas.id}`} className={`${gayaTombol} min-h-13! w-full justify-center bg-biru text-base! text-arang`}>
                Buat lembarnya
                {tugas.lembar!.length > 1 && `: ${cariLembar(kode)?.label.toLowerCase()}`} <IkonPanah />
              </Link>
            ))}
            {tugas.pesan && (
              <Link href={`/pesan#${tugas.pesan}`} className={`${gayaTombol} bg-wa text-white`}>
                <IkonWa /> Buat pesan
              </Link>
            )}
            {tugas.tautan && (
              <a
                href={tugas.tautan.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${gayaTombol} bg-kartu text-tinta`}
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
