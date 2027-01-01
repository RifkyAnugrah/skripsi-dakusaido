import type { ReactNode } from "react";
import { Kertas } from "./gambar-lembar";
import { JALUR_PESAWAT } from "./ikon";

/** Gambar di tiga kartu "Setelah diisi". Tanpa animasi, yang tampil keadaan akhirnya. */
const Bingkai = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 260 150" className="block h-full w-full max-sm:object-cover" preserveAspectRatio="xMidYMid slice">
    <g className="stroke-tautan" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  </svg>
);

const Lencana = ({ x, y, className }: { x: number; y: number; className: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={className}>
      <circle r={12} className="fill-utama" stroke="none" />
      <path d="m-5.5 .5 3.8 3.8L5.5 -4" fill="none" className="stroke-atas-utama" strokeWidth={2.8} />
    </g>
  </g>
);

/** Salinan lembarnya melompat masuk ke map. */
export const GambarSimpan = () => (
  <Bingkai>
    <g transform="translate(80 126)">
      <Kertas />
    </g>
    <path d="M142 62Q142 56 148 56H168L176 64H206Q212 64 212 70V122H142Z" className="fill-kartu" />
    <g transform="translate(177 116)">
      <g className="hasil-lompat">
        <g transform="scale(.72)">
          <Kertas />
        </g>
      </g>
    </g>
    <path d="M136 84H218L212 122Q211 127 206 127H148Q143 127 142 122Z" className="fill-kartu" />
    <path d="M136 84H218L212 122Q211 127 206 127H148Q143 127 142 122Z" className="fill-utama/25" />
    <text x={177} y={111} textAnchor="middle" className="fill-tautan" stroke="none" fontSize={15} fontWeight={800}>
      PDF
    </text>
    <Lencana x={214} y={56} className="hasil-lencana" />
  </Bingkai>
);

/** Pesawat kertas menjadi pesan berisi PDF, lalu centangnya membiru dan dibalas. */
export const GambarWa = () => (
  <Bingkai>
    <rect x={84} y={14} width={104} height={170} rx={15} className="fill-kartu" />
    <circle cx={102} cy={31} r={7} className="fill-utama/25" strokeWidth={1.5} />
    <path d="M115 31H148" strokeWidth={3} opacity={0.5} />
    <path d="M84 45H188" strokeWidth={1.2} opacity={0.5} />
    <g transform="translate(180 56)">
      <g className="hasil-pesan">
        <path d="M-72 0H-6Q0 0 0 6V40Q0 46 -6 46H-66Q-72 46 -72 40Z" className="fill-utama/25" strokeWidth={1.5} />
        <rect x={-65} y={7} width={20} height={25} rx={2.5} className="fill-white" strokeWidth={1.3} />
        <path d="M-60 14H-50M-60 19H-50M-60 24H-54" strokeWidth={1.4} />
        <path d="M-38 13H-9M-38 21H-18" strokeWidth={3} opacity={0.55} />
        <path className="hasil-dibaca" d="m-25 37 2.8 2.8 5.5-6M-16 39.8l5.5-6" fill="none" strokeWidth={1.9} />
      </g>
    </g>
    <g transform="translate(94 112)">
      <g className="hasil-balasan">
        <path d="M6 0H52Q58 0 58 6V18Q58 24 52 24H0V6Q0 0 6 0Z" className="fill-lembut" strokeWidth={1.5} />
        <path d="M10 9H46M10 16H32" strokeWidth={3} opacity={0.55} />
      </g>
    </g>
    <g className="hasil-terbang">
      <path d={JALUR_PESAWAT} transform="translate(22 84) scale(1.5)" className="fill-white" strokeWidth={1.3} />
    </g>
  </Bingkai>
);

/** Lembarnya keluar sebaris demi sebaris. */
export const GambarCetak = () => (
  <Bingkai>
    <clipPath id="celah-cetak">
      <rect x={80} y={84} width={100} height={66} />
    </clipPath>
    <path d="M100 48V18H160V48" className="fill-white" />
    <rect x={66} y={44} width={128} height={52} rx={11} className="fill-kartu" />
    <rect x={66} y={44} width={128} height={52} rx={11} className="fill-utama/12" />
    <circle cx={82} cy={60} r={3} className="hasil-lampu fill-utama" stroke="none" />
    <circle cx={92} cy={60} r={3} className="fill-garis-tegas" stroke="none" />
    <path d="M154 60H178" strokeWidth={4} opacity={0.45} />
    <g clipPath="url(#celah-cetak)">
      <g transform="translate(130 142)">
        <g className="hasil-cetak">
          <Kertas />
        </g>
      </g>
    </g>
    <path d="M88 84H172" className="stroke-tinta" strokeWidth={5} />
    <g transform="translate(206 112)">
      <g className="hasil-lencana">
        <rect x={-23} y={-25} width={46} height={44} rx={10} className="fill-utama" stroke="none" />
        {["A4", "100%"].map((teks, i) => (
          <text key={teks} y={-8 + i * 17} textAnchor="middle" className="fill-atas-utama" stroke="none" fontSize={14} fontWeight={800}>
            {teks}
          </text>
        ))}
      </g>
    </g>
  </Bingkai>
);
