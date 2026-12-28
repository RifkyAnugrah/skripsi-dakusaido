import type { ReactNode } from "react";
import { setelahDicetak, syaratParafSekjur, type Lembar } from "@/lib/lembar";
import { sapaKamu } from "@/lib/sapaan";
import type { Ukur } from "@/lib/tata-letak";
import { PanduanTandaTangan } from "./panduan-tanda-tangan";

/** Guna lembar yang dipilih. Rinciannya dilipat supaya isian pertama terlihat di layar HP. */
export function PenjelasanLembar({ lembar, ukur, children }: { lembar: Lembar; ukur?: Ukur; children?: ReactNode }) {
  const paraf = syaratParafSekjur(lembar);
  const rincian = [
    ["Kapan dipakai", lembar.kapan],
    ["Setelah dicetak", setelahDicetak(lembar)],
    ...(paraf ? [["Paraf Sekjur", paraf]] : []),
  ];
  return (
    <div aria-live="polite">
      <section key={lembar.kode} className="masuk">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-extrabold leading-snug">{lembar.namaBerkas}</h2>
          {lembar.jenis === "pengesahan" && <PanduanTandaTangan lembar={lembar} ukur={ukur} />}
        </div>
        <p className="mt-1 text-pretty">{sapaKamu(lembar.guna)}</p>
        <details className="text-sm">
          <summary className="flex min-h-11 w-fit cursor-pointer items-center font-semibold text-tautan underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus">
            Cara pakai lembar ini
          </summary>
          <dl className="mt-1 grid gap-x-4 gap-y-0.5 text-sm sm:grid-cols-[7.5rem_1fr] sm:gap-y-2">
            {rincian.map(([judul, isi]) => (
              <div key={judul} className="contents">
                <dt className="font-extrabold max-sm:not-first:mt-2">{judul}</dt>
                <dd className="text-pretty max-sm:mb-2">{sapaKamu(isi)}</dd>
              </div>
            ))}
          </dl>
          {children}
        </details>
      </section>
    </div>
  );
}
