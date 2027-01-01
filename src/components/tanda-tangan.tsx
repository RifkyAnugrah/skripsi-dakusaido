"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { bidikLangkah, PINDAH, saatIni, type AdeganTinta } from "@/lib/adegan-tinta";
import { useKurangiGerak, useTerlihat } from "@/lib/gerak";
import { KERTAS, type Halaman } from "@/lib/kanvas";
import type { Goresan } from "@/lib/tinta";
import { Pena } from "./gambar-lembar";
import { gayaMeja, Kamera } from "./kamera";
import { Pratinjau } from "./pratinjau";
import { Tinta } from "./tinta";
import { TombolJeda } from "./tombol-jeda";

export type LembarContoh = {
  kode: string;
  label: string;
  keterangan: string;
  halaman: Halaman;
  adegan: AdeganTinta;
};

/** Lembar yang sudah dicetak ditandatangani satu per satu; kameranya mengikuti siapa yang sedang menulis. */
export function PeragaanTandaTangan({ lembar, children }: { lembar: LembarContoh[]; children: ReactNode }) {
  const meja = useRef<HTMLDivElement>(null);
  const jam = useRef<HTMLSpanElement>(null);
  const pena = useRef<SVGGElement>(null);
  const terlihat = useTerlihat(meja, 0.4);
  const kurangiGerak = useKurangiGerak();
  const [dijeda, setDijeda] = useState(false);
  const [dipilih, setDipilih] = useState(false);
  /** `dari` waktu mulainya; `putaran` bertambah tiap kali animasinya dimulai lagi. */
  const [{ lalu, ke, dari, putaran }, setPutar] = useState({ lalu: 0, ke: 0, dari: 0, putaran: 0 });
  const [saat, setSaat] = useState({ ke: -1, selesai: 0 });
  const { adegan } = lembar[ke];
  const jalan = terlihat && !dijeda && !kurangiGerak;

  const putar = (i: number, mulai = 0) => {
    setPutar({ lalu: ke, ke: i, dari: mulai, putaran: putaran + 1 });
    setSaat(saatIni(lembar[i].adegan, mulai));
  };
  const pilih = (i: number, mulai?: number) => {
    setDipilih(true);
    setDijeda(false);
    putar(i, mulai);
  };

  // Waktunya dibaca dari animasi CSS yang sama-sama dijeda dengan goresannya, jadi tidak pernah berselisih.
  useEffect(() => {
    if (!jalan) return;
    let bingkai = 0;
    let lama = { ke: NaN, selesai: NaN };
    const ikuti = penaMengikuti(pena.current!, adegan.tinta);
    const detak = () => {
      bingkai = requestAnimationFrame(detak);
      const waktu = jam.current?.getAnimations()[0]?.currentTime;
      if (typeof waktu !== "number") return;
      const baru = saatIni(adegan, waktu + dari);
      if (baru.ke !== lama.ke || baru.selesai !== lama.selesai) setSaat((lama = baru));
      ikuti(waktu + dari);
    };
    detak();
    return () => cancelAnimationFrame(bingkai);
  }, [jalan, adegan, dari, putaran]);

  return (
    <section data-jeda={!jalan} className="panggung-ttd">
      <div className="flex items-start justify-between gap-4">
        <div className="max-w-2xl">{children}</div>
        <TombolJeda dijeda={dijeda} onClick={() => setDijeda(!dijeda)} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {lembar.map((l, i) => (
          <button
            key={l.kode}
            type="button"
            aria-pressed={i === ke}
            onClick={() => pilih(i)}
            className={`relative min-h-11 cursor-pointer overflow-hidden rounded-xl border px-3 py-2 text-sm leading-tight font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus ${
              i === ke ? "border-utama/60 bg-utama/12" : "border-garis bg-kartu text-redup hover:bg-lembut hover:text-tinta"
            }`}
          >
            {l.label}
            {i === ke && !kurangiGerak && (
              <span
                key={putaran}
                ref={jam}
                aria-hidden
                onAnimationEnd={() => putar(dipilih ? ke : (ke + 1) % lembar.length)}
                className="hitung-maju absolute inset-x-0 bottom-0 h-1 origin-left bg-utama"
                style={{ animationDuration: `${adegan.lama}ms`, animationDelay: `${-dari}ms` }}
              />
            )}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center">
        <div ref={meja} aria-hidden className={`${gayaMeja} aspect-4/3`}>
          {(lalu === ke ? [ke] : [lalu, ke]).map((i) => {
            const { kode, halaman, adegan } = lembar[i];
            const utama = i === ke;
            return (
              <div key={kode} className="lembar-datang absolute inset-0">
                <Kamera bidik={bidikLangkah(adegan, utama ? saat.ke : -1)}>
                  <Pratinjau halaman={halaman} />
                  <Tinta
                    key={utama ? putaran : "lalu"}
                    goresan={adegan.tinta}
                    tunda={-dari}
                    keadaan={utama && !kurangiGerak ? "tulis" : "selesai"}
                  />
                  {utama && !kurangiGerak && (
                    <svg viewBox={`0 0 ${KERTAS.lebar} ${KERTAS.tinggi}`} className="absolute inset-0 size-full overflow-visible">
                      <g ref={pena} className="pena-menulis">
                        <g transform="scale(1.6)">
                          <Pena />
                        </g>
                      </g>
                    </svg>
                  )}
                </Kamera>
              </div>
            );
          })}
        </div>
        {/* Semua daftarnya ditumpuk, supaya tingginya tetap saat lembarnya berganti. */}
        <div className="grid *:col-start-1 *:row-start-1">
          {lembar.map((l, i) => (
            <div key={l.kode} className={i === ke ? "" : "invisible"}>
              <p className="text-sm text-pretty text-redup">{l.keterangan}</p>
              <ol className="mt-2 -ml-2 grid gap-0.5">
                {l.adegan.langkah.map(({ nama, mulai }, j) => {
                  const sudah = kurangiGerak || j < saat.selesai;
                  const kini = j === saat.ke;
                  return (
                    <li key={nama}>
                      <button
                        type="button"
                        onClick={() => pilih(i, mulai - PINDAH)}
                        className={`flex min-h-9 w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-1 text-left text-sm leading-snug transition-colors focus-visible:outline-3 focus-visible:outline-fokus ${
                          kini ? "bg-utama/12 font-bold" : "font-semibold hover:bg-lembut"
                        } ${kini || sudah ? "" : "text-redup"}`}
                      >
                        <span
                          className={`grid size-6 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold transition-colors ${
                            sudah ? "border-utama bg-utama text-atas-utama" : kini ? "border-utama" : "border-garis-tegas"
                          }`}
                        >
                          {sudah ? <Centang /> : j + 1}
                        </span>
                        {nama}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const Centang = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="centang size-3.5" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

/** Menggerakkan penanya ke ujung goresan yang sedang ditulis, atau melayang ke goresan berikutnya. */
function penaMengikuti(pena: SVGGElement, goresan: Goresan[]) {
  const jalur = pena.ownerSVGElement!.parentElement!.querySelector(".tinta")!.children;
  let [x, y] = [NaN, NaN];
  return (waktu: number) => {
    const i = goresan.findIndex((g) => waktu < g.mulai + g.lama);
    const g = goresan[i];
    // Stempel dan lingkaran penunjuk tidak ditulis dengan pena.
    const dipakai = !!g?.d && waktu > g.mulai - PINDAH;
    pena.style.opacity = dipakai ? "1" : "0";
    if (!dipakai) return;
    const garis = jalur[i] as SVGPathElement;
    const menulis = waktu >= g.mulai;
    const panjang = menulis ? 1 - parseFloat(getComputedStyle(garis).strokeDashoffset) : 0;
    const ujung = garis.getPointAtLength(panjang * garis.getTotalLength());
    const [tujuX, tujuY] = [g.x + ujung.x * g.skala, g.y + ujung.y * g.skala];
    // Dari luar kertas bila baru mulai, lalu makin dekat tiap bingkai.
    if (Number.isNaN(x)) [x, y] = menulis ? [tujuX, tujuY] : [tujuX + 90, tujuY - 60];
    const laju = menulis ? 1 : 0.16;
    x += (tujuX - x) * laju;
    y += (tujuY - y) * laju;
    pena.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  };
}
