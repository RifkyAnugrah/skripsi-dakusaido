"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Bidik, Kotak } from "@/lib/bidik";
import { useKurangiGerak, useTerlihat } from "@/lib/gerak";
import { KERTAS, type Halaman } from "@/lib/kanvas";
import { DaftarMuncul } from "./daftar-muncul";
import { gayaMeja, Kamera } from "./kamera";
import { Pratinjau } from "./pratinjau";
import { TombolJeda } from "./tombol-jeda";

export type LembarBekal = { kode: string; nama: string; halaman: Halaman };

export type Bekal = {
  ikon: ReactNode;
  judul: string;
  keterangan: string;
  /** Lembar yang memuatnya, dan letaknya di situ. Kosong berarti bukan isian, jadi `gambar` yang tampil. */
  letak?: { lembar: string; sorot: Kotak[]; bidik: Bidik };
};

/** Yang perlu disiapkan, dan letaknya di lembar. Berganti sendiri sampai pengguna memilih salah satu. */
export function SiapkanDulu({
  bekal,
  lembar,
  gambar,
  children,
}: {
  bekal: Bekal[];
  lembar: LembarBekal[];
  gambar: ReactNode;
  children: ReactNode;
}) {
  const panggung = useRef<HTMLElement>(null);
  const terlihat = useTerlihat(panggung, 0.3);
  const kurangiGerak = useKurangiGerak();
  const [dijeda, setDijeda] = useState(false);
  const [[lalu, kini], setUrutan] = useState([0, 0]);
  const pilih = (i: number) => i !== kini && setUrutan([kini, i]);

  // Lembar sebelumnya dibiarkan di bawah sampai lembar baru menutupinya.
  const beda = bekal[lalu].letak?.lembar !== bekal[kini].letak?.lembar;
  const lapisan = beda ? [lalu, kini] : [kini];

  return (
    <section ref={panggung} aria-labelledby="judul-siapkan" data-jeda={dijeda || !terlihat}>
      <div className="flex items-start justify-between gap-4">
        <div>{children}</div>
        <TombolJeda dijeda={dijeda} onClick={() => setDijeda(!dijeda)} />
      </div>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
        {/* Di HP jendelanya menempel di atas selama daftarnya digulir. */}
        <div
          aria-hidden
          className="z-1 bg-latar max-lg:sticky max-lg:top-0 max-lg:-mx-4 max-lg:px-4 max-lg:pt-2 max-lg:pb-3 lg:order-last"
        >
          <div className={`${gayaMeja} aspect-4/3`}>
            {lapisan.map((i) => {
              const { letak } = bekal[i];
              const isi = lembar.find((l) => l.kode === letak?.lembar);
              return (
                <div key={letak?.lembar ?? "gambar"} className={`lembar-datang absolute inset-0 ${letak ? "" : "meja"}`}>
                  {letak && isi ? (
                    <>
                      <Kamera bidik={letak.bidik}>
                        <Pratinjau halaman={isi.halaman} />
                        {i === kini && <Stabilo key={i} kotak={letak.sorot} />}
                      </Kamera>
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-arang px-3 py-1 text-xs font-bold text-white">
                        {isi.nama}
                      </span>
                    </>
                  ) : (
                    gambar
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <DaftarMuncul
          className="grid gap-1"
          isi={bekal.map(({ ikon, judul, keterangan }, i) => (
            <button
              key={judul}
              type="button"
              aria-pressed={i === kini}
              onClick={() => {
                pilih(i);
                setDijeda(true);
              }}
              className={`relative flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-2.5 py-2 text-left transition-colors focus-visible:outline-3 focus-visible:outline-fokus ${
                i === kini ? "border-utama/50 bg-utama/12" : "border-transparent hover:bg-lembut"
              }`}
            >
              <span
                className={`ikon-baris grid size-10 shrink-0 place-items-center rounded-xl transition-colors *:size-5 ${
                  i === kini ? "bg-utama text-atas-utama" : "bg-utama/12 text-tautan"
                }`}
              >
                {ikon}
              </span>
              <span className="min-w-0">
                <span className="block leading-snug font-bold text-balance">{judul}</span>
                <span className="block text-sm leading-snug text-pretty text-redup">{keterangan}</span>
              </span>
              {i === kini && !kurangiGerak && !dijeda && (
                <span
                  aria-hidden
                  onAnimationEnd={() => pilih((i + 1) % bekal.length)}
                  className="hitung-maju absolute inset-x-4 bottom-0 h-0.5 origin-left rounded-full bg-utama"
                />
              )}
            </button>
          ))}
        />
      </div>
    </section>
  );
}

/** Sapuan stabilo di atas isiannya, satu per satu. */
const Stabilo = ({ kotak }: { kotak: Kotak[] }) => (
  <svg viewBox={`0 0 ${KERTAS.lebar} ${KERTAS.tinggi}`} className="absolute inset-0 size-full">
    {kotak.map((k, i) => (
      <rect
        key={i}
        x={k.x}
        y={k.y}
        width={k.lebar}
        height={k.tinggi}
        rx={2}
        className="stabilo fill-utama/35"
        style={{ "--urut": i } as CSSProperties}
      />
    ))}
  </svg>
);
