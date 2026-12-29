import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { TAHAP, type KodeLembar } from "@/lib/lembar";
import { WadahGeser } from "./geser";
import { Baris } from "./isian";
import { Pilihan } from "./pilihan";

const PILIHAN_LEMBAR = TAHAP.map((t) => t.lembar.map((l) => [l.kode, l.namaBerkas.replace(/^Lembar /, "")] as const));

/** Bayangan tipis di ujung deretan tab, tanda bahwa deretannya masih bisa digeser. */
const gayaSisa =
  "pointer-events-none absolute inset-y-0 w-7 from-arang/25 to-transparent transition-opacity duration-200 dark:from-black/70";

/** Tab tahap, lalu kotak pilihan berisi lembar di tahap itu. Tabnya mengikuti lembar yang dipilih. */
export function PilihLembar({ kode, onPilih }: { kode: KodeLembar; onPilih: (kode: KodeLembar) => void }) {
  const wadah = useRef<HTMLDivElement>(null);
  /** Sisi deretan tab yang masih menyimpan tab di luar layar. */
  const [sisa, setSisa] = useState({ kiri: false, kanan: false });
  const aktif = TAHAP.findIndex((t) => t.lembar.some((l) => l.kode === kode));

  // Di layar sempit deretan tab digeser sampai tab aktif terlihat, tanpa menggulir halaman.
  useEffect(() => {
    const d = wadah.current?.querySelector<HTMLElement>('[role="tablist"]');
    const tab = d?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (d && tab) d.scrollLeft = tab.offsetLeft - (d.clientWidth - tab.offsetWidth) / 2;
  }, [aktif]);

  useEffect(() => {
    const d = wadah.current?.querySelector<HTMLElement>('[role="tablist"]');
    if (!d) return;
    const ukur = () => {
      const kiri = d.scrollLeft > 2;
      const kanan = d.scrollLeft + d.clientWidth < d.scrollWidth - 2;
      setSisa((s) => (s.kiri === kiri && s.kanan === kanan ? s : { kiri, kanan }));
    };
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(d);
    // Lebar tab berubah setelah fonnya selesai dimuat.
    for (const tab of d.children) pengamat.observe(tab);
    d.addEventListener("scroll", ukur, { passive: true });
    return () => {
      pengamat.disconnect();
      d.removeEventListener("scroll", ukur);
    };
  }, []);

  /** Menekan tab yang sudah aktif tidak mengganti lembarnya. */
  const pilihTahap = (i: number) => i !== aktif && onPilih(TAHAP[i].lembar[0].kode);

  function saatTombol(e: KeyboardEvent) {
    const akhir = TAHAP.length - 1;
    const tujuan: Record<string, number> = {
      ArrowRight: aktif === akhir ? 0 : aktif + 1,
      ArrowLeft: aktif === 0 ? akhir : aktif - 1,
      Home: 0,
      End: akhir,
    };
    if (!(e.key in tujuan)) return;
    e.preventDefault();
    pilihTahap(tujuan[e.key]);
    wadah.current?.querySelectorAll<HTMLElement>('[role="tab"]')[tujuan[e.key]].focus({ preventScroll: true });
  }

  return (
    <div ref={wadah} className="grid min-w-0 gap-4">
      <div className="relative -mx-4 min-w-0 lg:-mx-1.5">
        <WadahGeser
          kunci={aktif}
          role="tablist"
          aria-label="Tahap skripsi"
          onKeyDown={saatTombol}
          className="relative flex justify-between overflow-x-auto px-2.5 shadow-[inset_0_-1px_0_var(--color-garis)] [scrollbar-width:none] sm:justify-start sm:gap-4 lg:px-0"
        >
          {TAHAP.map((t, i) => (
            <button
              key={t.nama}
              type="button"
              role="tab"
              aria-selected={i === aktif}
              aria-controls="pilih-lembar"
              tabIndex={i === aktif ? 0 : -1}
              onClick={() => pilihTahap(i)}
              className="relative min-h-11 shrink-0 cursor-pointer px-1.5 text-[0.8125rem] font-medium whitespace-nowrap text-redup transition-colors hover:text-tinta focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fokus aria-selected:font-bold aria-selected:text-tinta sm:text-base"
            >
              {t.nama}
              {i === aktif && <span aria-hidden data-penanda className="absolute inset-x-1.5 bottom-0 h-[3px] bg-tinta" />}
            </button>
          ))}
      </WadahGeser>
        <span aria-hidden data-sisa="kiri" className={`${gayaSisa} left-0 bg-linear-to-r ${sisa.kiri ? "" : "opacity-0"}`} />
        <span aria-hidden data-sisa="kanan" className={`${gayaSisa} right-0 bg-linear-to-l ${sisa.kanan ? "" : "opacity-0"}`} />
      </div>
      <div id="pilih-lembar" role="tabpanel" aria-label={TAHAP[aktif].nama}>
        <Baris id="lembar" label="Pilih lembar">
          <Pilihan id="lembar" nilai={kode} opsi={PILIHAN_LEMBAR[aktif]} onPilih={onPilih} />
        </Baris>
      </div>
    </div>
  );
}
