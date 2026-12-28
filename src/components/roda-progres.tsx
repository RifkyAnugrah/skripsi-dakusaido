import type { CSSProperties, ReactNode } from "react";

/** Jarak puncak dan dasar gigi dari garis kait; satuannya jari-jari dibagi jumlah gigi. */
const PUNCAK = 1.1;
const DASAR = 2;
/** Ruang di luar puncak gigi, supaya garisnya tidak terpotong. */
const TEPI = 0.7;

const titik = (r: number, derajat: number) => {
  const a = (derajat * Math.PI) / 180;
  return `${(r * Math.cos(a)).toFixed(3)} ${(r * Math.sin(a)).toFixed(3)}`;
};

/** Satu gigi pendek berujung bulat yang menghadap `arah`. */
function jalurGigi(gigi: number, arah: number, tinggi: number) {
  const langkah = 360 / gigi;
  const puncak = gigi + PUNCAK * tinggi;
  const dasar = gigi - DASAR * tinggi;
  const [bawah, bahu, atas] = [0.26, 0.15, 0.125].map((x) => x * langkah);
  const r = puncak - 0.75 * tinggi;
  return (
    `${titik(dasar, arah - bawah)} L${titik(r, arah - bahu)} ` +
    `Q${titik(puncak, arah - atas)} ${titik(puncak, arah - atas * 0.3)} ` +
    `L${titik(puncak, arah + atas * 0.3)} Q${titik(puncak, arah + atas)} ${titik(r, arah + bahu)} ` +
    `L${titik(dasar, arah + bawah)}`
  );
}

/**
 * Roda gigi bergaya garis dengan ikon tegak di tengahnya. Hanya hiasan yang mengikuti progres.
 * Dua roda bersatuan `--u` sama bisa saling mengait; lihat `.roda-kait` di globals.css.
 */
export function RodaProgres({
  gigi,
  sudut,
  nyala = 0,
  tinggi = 1,
  jariJari = 6,
  ikon,
  kunciIkon,
  className = "",
  kelasRoda = "",
  style,
}: {
  gigi: number;
  /** Putaran dalam derajat; ditambah `--arah` bila rodanya berpasangan. */
  sudut: number;
  /** Banyaknya gigi yang berwarna biru, dihitung dari yang sampai di atas. */
  nyala?: number;
  /** Tinggi gigi; kurang dari 1 untuk roda bergigi sedikit supaya tetap pendek. */
  tinggi?: number;
  jariJari?: number;
  ikon: ReactNode;
  /** Ikon yang berganti kuncinya muncul dengan gerakan kecil. */
  kunciIkon?: string;
  /** Mengatur letak, ukuran, dan ukuran ikonnya (`--ikon`). */
  className?: string;
  kelasRoda?: string;
  style?: CSSProperties;
}) {
  const langkah = 360 / gigi;
  const dasar = gigi - DASAR * tinggi;
  const pelek = dasar * 0.86;
  const poros = dasar * (gigi > 16 ? 0.44 : 0.64);
  const luar = gigi + PUNCAK * tinggi + TEPI;
  // Gigi pertama tepat di arah nol derajat; urutannya mundur supaya yang baru menyala datang ke atas.
  const semua = Array.from({ length: gigi }, (_, i) => i * langkah);
  return (
    <div
      aria-hidden
      data-roda={gigi}
      className={`pointer-events-none grid place-items-center text-tautan ${className}`}
      style={{ "--gigi": gigi, ...style } as CSSProperties}
    >
      <svg
        viewBox={`${-luar} ${-luar} ${2 * luar} ${2 * luar}`}
        className="roda-garis col-start-1 row-start-1 size-full overflow-visible"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <g
          className={`roda ${kelasRoda}`}
          style={{ transform: `rotate(calc(var(--arah, 0deg) + ${Number(sudut.toFixed(3))}deg))` }}
        >
          <path
            className="roda-badan"
            d={
              semua
                .map((a, i) => {
                  const ke = i === 0 ? "M" : `A${dasar} ${dasar} 0 0 1 `;
                  return ke + jalurGigi(gigi, a, tinggi);
                })
                .join(" ") + `A${dasar} ${dasar} 0 0 1 ${titik(dasar, -0.26 * langkah)}Z`
            }
          />
          {semua.slice(0, nyala).map((_, i) => (
            <path key={i} className="roda-nyala" d={`M${jalurGigi(gigi, -(i + 1) * langkah, tinggi)}Z`} />
          ))}
          <circle r={pelek} />
          {Array.from({ length: jariJari }, (_, i) => (
            <path
              key={i}
              d={`M${titik(poros, ((i + 0.5) * 360) / jariJari)} L${titik(pelek, ((i + 0.5) * 360) / jariJari)}`}
            />
          ))}
          <circle r={poros} />
        </g>
      </svg>
      <span
        key={kunciIkon}
        className="ikon-roda col-start-1 row-start-1 grid size-(--ikon) place-items-center *:size-full"
      >
        {ikon}
      </span>
    </div>
  );
}
