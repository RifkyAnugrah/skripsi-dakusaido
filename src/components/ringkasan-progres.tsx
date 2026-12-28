"use client";

import { DUNIA, posMilik } from "@/lib/alur";
import { hitungSemua, hitungSemuaBintang, hitungTahap, useCentang } from "@/lib/progres";
import { BarProgres } from "./bar-progres";
import { IkonPanah } from "./ikon";
import { SatuBintang } from "./ikon-peta";
import { Kartu } from "./kartu";

/** Satu baris kecil di atas peta; hanya di HP dan tablet. */
export function RingkasanHp() {
  const centang = useCentang();
  const { persen } = hitungSemua(centang);
  const { bintang, maks } = hitungSemuaBintang(centang);
  const gaya =
    "flex flex-1 items-center justify-center gap-1.5 rounded-2xl border-2 border-garis bg-kartu px-2.5 py-2 text-sm font-extrabold tabular-nums shadow-[0_2px_0_var(--color-bibir)]";
  return (
    <div className="mb-4 flex gap-2 lg:hidden">
      <p className={gaya}>{persen}% selesai</p>
      <p className={gaya}>
        <SatuBintang className="size-4.5" />
        {bintang}/{maks}
        <span className="sr-only"> bintang</span>
      </p>
    </div>
  );
}

/** Kartu di kanan peta; hanya di layar lebar. */
export function RingkasanSamping() {
  const centang = useCentang();
  const { persen } = hitungSemua(centang);
  const { bintang, maks } = hitungSemuaBintang(centang);
  const kini = DUNIA.find((d) => !hitungTahap(d, centang).tuntas);
  const berikutnya = kini?.tugas.filter((t) => !centang[t.id]).slice(0, 3) ?? [];

  return (
    <aside aria-label="Ringkasan progres" className="sticky top-8 grid w-70 shrink-0 gap-4 self-start max-lg:hidden xl:w-92">
      <Kartu className="p-5">
        <div className="mb-3 flex items-end justify-between gap-3">
          <p className="text-[2.125rem] leading-none font-black tracking-tight tabular-nums">{persen}%</p>
          <p className="flex items-center gap-1.5 text-base leading-none font-extrabold tabular-nums">
            <SatuBintang className="size-6" />
            {bintang}/{maks}
            <span className="sr-only"> bintang</span>
          </p>
        </div>
        <BarProgres persen={persen} label="Progres keseluruhan" />
      </Kartu>

      <Kartu className="p-5">
        <h2 className="text-sm font-extrabold">{kini ? "Tugas berikutnya" : "Semua tahap selesai!"}</h2>
        {kini ? (
          <ul data-dunia={kini.kode} className="mt-1 divide-y divide-garis">
            {berikutnya.map((t) => (
              <li key={t.id}>
                {/* Tautan biasa, supaya peta di halaman yang sama ikut membuka posnya. */}
                <a
                  href={`#${posMilik(t.id)}`}
                  className="group flex min-h-12 items-center gap-3 rounded-xl py-2 text-sm leading-snug font-semibold hover:text-tautan focus-visible:outline-3 focus-visible:outline-fokus"
                >
                  <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-(--dunia)" />
                  <span className="min-w-0 flex-1">{t.judul}</span>
                  <span className="text-redup transition-[translate] group-hover:translate-x-0.5">
                    <IkonPanah />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-redup">Selamat atas kelulusanmu.</p>
        )}
      </Kartu>
    </aside>
  );
}
