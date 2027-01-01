import { useState } from "react";
import type { Tugas } from "@/lib/alur";
import { cariBerkas } from "@/lib/berkas";
import { goyangkanSekali } from "@/lib/gerak";
import { cariLembar } from "@/lib/lembar";
import { tautanPesan } from "@/lib/pesan-tugas";
import { PeragaanDenah } from "./denah-jurusan";
import { IkonPanah, IkonWa } from "./ikon";
import { IkonGoyang } from "./ikon-goyang";
import { IkonCentang } from "./ikon-peta";
import { PeragaanSitus } from "./peragaan-situs";
import { gayaTombol, TautanTombol } from "./tombol";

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
            className={`size-7 ${selesai && barusan ? "pantul" : ""} cursor-pointer appearance-none rounded-lg border-2 border-garis-tegas bg-kartu checked:border-utama checked:bg-utama focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus`}
          />
          {selesai && (
            <IkonCentang gambar={barusan} className="pointer-events-none absolute size-5 text-atas-utama" />
          )}
          {selesai && barusan && (
            <span
              aria-hidden
              className="percik pointer-events-none absolute inset-0 rounded-full border-4 border-utama"
            />
          )}
        </span>
        <span className={`font-bold ${selesai ? "text-redup line-through" : ""}`}>{tugas.judul}</span>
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
        {(unduhan || tugas.lembar || tugas.isiLembar || tugas.pesan || tugas.tautan || tugas.format || tugas.peragaan || tugas.denah) && (
          <div className="flex flex-wrap gap-x-2 gap-y-3 pt-1 pb-1">
            {tugas.lembar?.map((kode) => (
              <TautanTombol key={kode} href={`/isi/${kode}?tugas=${tugas.id}`} jenis={selesai ? "kedua" : "utama"} ukuran="md" className="w-full">
                Isi di web
                {tugas.lembar!.length > 1 && `: ${cariLembar(kode)?.label.toLowerCase()}`} <IkonPanah />
              </TautanTombol>
            ))}
            {unduhan && (
              <a
                href={unduhan.lokasi}
                download
                onClick={goyangkanSekali}
                className={gayaTombol({ jenis: selesai || tugas.lembar ? "kedua" : "utama" })}
              >
                <IkonGoyang nama="unduh" ukuran={20} /> Unduh {unduhan.jenis === "Word" ? "Word" : "berkas"}
              </a>
            )}
            {tugas.isiLembar && (
              <TautanTombol
                href={`/isi/${tugas.isiLembar}?tugas=${tugas.id}`}
                aria-label={`Isi di web: ${cariLembar(tugas.isiLembar)?.namaBerkas.replace(/^Lembar /, "")}`}
              >
                Isi di web
              </TautanTombol>
            )}
            {tugas.format && (
              <TautanTombol href={`/format?fase=${tugas.format}`} jenis={selesai ? "kedua" : "utama"}>
                Buat format Word <IkonPanah />
              </TautanTombol>
            )}
            {tugas.pesan && (
              <TautanTombol href={tautanPesan(tugas)}>
                <IkonWa /> Buat pesan
              </TautanTombol>
            )}
            {tugas.peragaan && <PeragaanSitus kode={tugas.peragaan} utama={!selesai} />}
            {tugas.contohBerkas && <PeragaanSitus kode={tugas.contohBerkas} utama={false} />}
            {tugas.denah && <PeragaanDenah kode={tugas.denah} />}
            {tugas.tautan && (
              <a
                href={tugas.tautan.url}
                target="_blank"
                rel="noopener noreferrer"
                className={gayaTombol()}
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
