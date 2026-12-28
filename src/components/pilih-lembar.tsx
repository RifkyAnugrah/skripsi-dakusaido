import { INSTRUMEN, TAHAP, type KodeLembar, type Lembar } from "@/lib/lembar";

const gayaTombolPilih =
  "grid min-h-11 cursor-pointer place-items-center rounded-xl px-2 text-center text-sm font-extrabold text-redup transition-colors hover:text-tinta has-checked:bg-utama has-checked:text-atas-utama has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-fokus";

const KOLOM: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
};

const instrumenLembar = (l?: Lembar) => (l?.jenis === "validasi" ? l.instrumen : undefined);

/** Pemilih bertahap: tahap skripsi, jenis lembar, lalu yang divalidasi khusus untuk lembar validasi. */
export function PilihLembar({
  kode,
  onPilih,
}: {
  kode: KodeLembar;
  onPilih: (kode: KodeLembar) => void;
}) {
  const iTahap = TAHAP.findIndex((t) => t.lembar.some((l) => l.kode === kode));
  const tahap = TAHAP[iTahap];
  const kini = tahap.lembar.find((l) => l.kode === kode);
  // Lembar validasi punya versi untuk tiap instrumen; tombolnya cukup satu per jenis.
  const jenis = tahap.lembar.filter((l) => instrumenLembar(l) === instrumenLembar(kini));
  const versi = instrumenLembar(kini) ? tahap.lembar.filter((l) => l.label === kini?.label) : [];

  /** Pindah tahap mempertahankan jenis lembar; skripsi tidak punya lembar revisi. */
  const pilihTahap = (i: number) => {
    const tujuan = TAHAP[i].lembar;
    const cocok = tujuan.find((l) => l.label === kini?.label) ?? tujuan.find((l) => l.jenis === kini?.jenis);
    onPilih((cocok ?? tujuan[0]).kode);
  };

  return (
    <div className="grid gap-3">
      <fieldset>
        <legend className="sr-only">Tahap skripsi</legend>
        <div className="relative grid grid-cols-4 rounded-2xl border border-garis bg-kartu p-1">
          <span
            aria-hidden
            className="absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/4)] rounded-xl bg-utama transition-transform duration-500 ease-gigi"
            style={{ transform: `translateX(${iTahap * 100}%)` }}
          />
          {TAHAP.map((t, i) => (
            <label
              key={t.nama}
              className="relative z-1 grid min-h-11 cursor-pointer place-items-center rounded-xl px-1 py-3 text-center text-sm font-extrabold max-[22.5rem]:text-xs leading-tight text-redup transition-colors duration-300 hover:text-tinta has-checked:text-atas-utama has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-fokus"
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
        <div className={`grid gap-1 rounded-2xl bg-lembut p-1 ${KOLOM[jenis.length]}`}>
          {jenis.map((l) => (
            <label key={l.kode} className={gayaTombolPilih}>
              <input
                type="radio"
                name="lembar"
                className="sr-only"
                aria-label={l.namaBerkas}
                checked={l.kode === kode}
                onChange={() => onPilih(l.kode)}
              />
              {l.label}
            </label>
          ))}
        </div>
      </fieldset>

      {versi.length > 0 && (
        <fieldset className="masuk">
          <legend className="mb-2 text-sm font-extrabold">Yang divalidasi</legend>
          <div className="grid grid-cols-3 gap-1 rounded-2xl bg-lembut p-1">
            {versi.map((l) => {
              const instrumen = instrumenLembar(l);
              return (
                instrumen && (
                  <label
                    key={l.kode}
                    className={gayaTombolPilih}
                  >
                    <input
                      type="radio"
                      name="instrumen"
                      className="sr-only"
                      checked={l.kode === kode}
                      onChange={() => onPilih(l.kode)}
                    />
                    {INSTRUMEN[instrumen].nama}
                  </label>
                )
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
