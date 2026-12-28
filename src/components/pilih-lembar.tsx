import { useMemo } from "react";
import { DATA_KOSONG } from "@/lib/data";
import { TAHAP, type KodeLembar, type Lembar } from "@/lib/lembar";
import { susunLembar, type Ukur } from "@/lib/tata-letak";
import { Pratinjau } from "./pratinjau";

/** Pemilih dua langkah: tahap skripsi dulu, lalu jenis lembar di tahap itu. */
export function PilihLembar({
  kode,
  ukur,
  onPilih,
}: {
  kode: KodeLembar;
  ukur?: Ukur;
  onPilih: (kode: KodeLembar) => void;
}) {
  const iTahap = TAHAP.findIndex((t) => t.lembar.some((l) => l.kode === kode));
  const tahap = TAHAP[iTahap];
  const label = tahap.lembar.find((l) => l.kode === kode)?.label;

  /** Pindah tahap mempertahankan jenis lembar; skripsi tidak punya lembar revisi. */
  const pilihTahap = (i: number) => {
    const tujuan = TAHAP[i].lembar;
    onPilih((tujuan.find((l) => l.label === label) ?? tujuan[1]).kode);
  };

  return (
    <div className="grid gap-5">
      <fieldset>
        <legend className="sr-only">Tahap skripsi</legend>
        <div className="relative grid grid-cols-3 rounded-2xl bg-lembut p-1.5">
          <span
            aria-hidden
            className="absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/3)] rounded-xl bg-utama transition-transform duration-500 ease-gigi"
            style={{ transform: `translateX(${iTahap * 100}%)` }}
          />
          {TAHAP.map((t, i) => (
            <label
              key={t.nama}
              className="relative z-1 grid cursor-pointer place-items-center rounded-xl px-1 py-3 text-center text-sm font-extrabold max-[22.5rem]:text-xs leading-tight text-redup transition-colors duration-300 hover:text-tinta has-checked:text-atas-utama has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-fokus sm:text-base"
            >
              <input
                type="radio"
                name="tahap"
                className="sr-only"
                checked={i === iTahap}
                onChange={() => pilihTahap(i)}
              />
              {t.nama}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset key={iTahap} className="masuk">
        <legend className="sr-only">Jenis lembar</legend>
        <div
          className={`grid gap-3 ${tahap.lembar.length > 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}
        >
          {tahap.lembar.map((l) => (
            <KartuLembar
              key={l.kode}
              lembar={l}
              ukur={ukur}
              dipilih={l.kode === kode}
              onPilih={() => onPilih(l.kode)}
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function KartuLembar({
  lembar,
  ukur,
  dipilih,
  onPilih,
}: {
  lembar: Lembar;
  ukur?: Ukur;
  dipilih: boolean;
  onPilih: () => void;
}) {
  const halaman = useMemo(() => (ukur ? susunLembar(lembar, DATA_KOSONG, ukur) : []), [lembar, ukur]);
  return (
    <label className="group relative min-w-0 cursor-pointer overflow-hidden rounded-2xl border-2 border-garis bg-lembut shadow-[0_4px_0_var(--color-bibir)] transition-colors duration-300 hover:border-redup has-checked:border-utama has-checked:shadow-[0_4px_0_var(--color-utama-bibir)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-fokus">
      <input
        type="radio"
        name="lembar"
        className="sr-only"
        aria-label={lembar.namaBerkas}
        checked={dipilih}
        onChange={onPilih}
      />
      <span aria-hidden className="block h-24 overflow-hidden px-3 pt-4 sm:h-28">
        <span className="relative mx-auto block aspect-[595/842] w-full max-w-28 translate-y-3 transition-transform duration-500 ease-gigi group-hover:translate-y-1 group-has-checked:translate-y-0">
          {halaman.length > 1 && (
            <span className="absolute inset-0 translate-x-1.5 rotate-3 bg-white shadow-sm" />
          )}
          <span className="absolute inset-0 overflow-hidden bg-white shadow-md">
            {halaman[0] && <Pratinjau halaman={halaman[0]} />}
          </span>
        </span>
      </span>
      <span className="relative flex min-h-13 items-center justify-center border-t-2 border-garis bg-kartu px-2 py-2 text-center text-sm font-extrabold leading-tight transition-colors duration-300 group-has-checked:border-utama group-has-checked:bg-utama group-has-checked:text-atas-utama xl:text-base">
        {lembar.label}
      </span>
    </label>
  );
}
