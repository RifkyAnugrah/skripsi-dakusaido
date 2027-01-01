import type { CSSProperties } from "react";
import { Kertas } from "./gambar-lembar";

/** Mulai pukul 06.00, saat matahari terbit di gambarnya. */
const JAM = Array.from({ length: 24 }, (_, i) => `${String((i + 6) % 24).padStart(2, "0")}.00`);
const BINTANG = [
  [46, 62],
  [96, 30],
  [150, 74],
  [196, 26],
  [262, 48],
  [318, 22],
  [372, 66],
  [428, 34],
  [452, 92],
];

/** Langit berganti siang dan malam, sementara lembarnya tetap terisi di laptop dan HP. Warnanya sama di kedua tema. */
export const LangitSehari = ({ kode = "beranda", className = "" }: { kode?: string; className?: string }) => (
  <svg viewBox="0 0 480 250" aria-hidden className={`sehari fitur ${className}`} preserveAspectRatio="xMidYMax slice">
    <rect width={480} height={250} fill="#cdeafd" />
    <g className="malam">
      <rect width={480} height={250} fill="#16283c" />
      {BINTANG.map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r={i % 3 ? 1.6 : 2.4} fill="#fff" />
      ))}
    </g>
    {/* Mengorbit di belakang cakrawala; matahari di atas saat pukul 12.00. */}
    <g transform="translate(240 226)">
      <g className="langit-putar">
        <g transform="translate(0 -194)">
          <circle r={27} fill="#fff" opacity={0.55} />
          <circle r={18} fill="#40b6fe" stroke="#0b66a0" strokeWidth={2} />
        </g>
        <path d="M6 176A20 20 0 1 0 20 204 17 17 0 0 1 6 176Z" fill="#dcecf8" />
      </g>
    </g>
    <path d="M0 214Q70 186 150 206T310 200 480 210V250H0Z" fill="#8fcdf5" />
    <g className="malam">
      <path d="M0 214Q70 186 150 206T310 200 480 210V250H0Z" fill="#234362" />
    </g>
    <rect y={232} width={480} height={18} fill="#0b4f7d" />

    <g stroke="#0b4f7d" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round">
      <rect x={134} y={112} width={176} height={112} rx={9} fill="#fbfcfe" />
      <path d="M112 224H332L322 234H122Z" fill="#40b6fe" />
      <rect x={346} y={130} width={60} height={104} rx={11} fill="#fbfcfe" />
      <path d="M370 139H382" strokeWidth={3} />
      <g transform="translate(186 214) scale(.94)">
        <Kertas>
          <g className="putaran" stroke="#40b6fe" strokeWidth={3}>
            {["M-26 -61H26", "M-26 -56H24", "M-26 -51H26"].map((d, i) => (
              <path key={d} d={d} className={`panjang n${i + 1}`} style={{ "--dari": "scaleX(0)" } as CSSProperties} />
            ))}
          </g>
        </Kertas>
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M246 ${138 + i * 24}H290`} strokeWidth={5} opacity={0.3} />
      ))}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M374 ${164 + i * 20}H394`} strokeWidth={4} opacity={0.3} />
      ))}
    </g>
    <g className="putaran" strokeLinecap="round" strokeLinejoin="round">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Titik x={232} y={138 + i * 24} className={`n${i * 2 + 2}`} />
          <Titik x={361} y={164 + i * 20} className={`n${i * 2 + 3}`} />
        </g>
      ))}
    </g>

    <g transform="translate(190 67)">
      <rect width={100} height={38} rx={19} fill="#14181e" />
      <clipPath id={`klip-jam-${kode}`}>
        <rect y={6} width={100} height={26} />
      </clipPath>
      <g clipPath={`url(#klip-jam-${kode})`}>
        <g className="jam-geser">
          {JAM.map((jam, i) => (
            <text key={jam} x={50} y={26.5 + i * 26} textAnchor="middle" fill="#fff" fontSize={21} fontWeight={800} className="tabular-nums">
              {jam}
            </text>
          ))}
        </g>
      </g>
    </g>
  </svg>
);

const Titik = ({ x, y, className }: { x: number; y: number; className: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={className}>
      <circle r={8} fill="#40b6fe" />
      <path d="m-3.6 .4 2.6 2.6L3.8 -2.6" fill="none" stroke="#14181e" strokeWidth={2.2} />
    </g>
  </g>
);
