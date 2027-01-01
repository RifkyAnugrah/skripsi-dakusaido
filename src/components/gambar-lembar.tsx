import type { ReactNode } from "react";

/** Lembar kecil berisi garis-garis. Tetap putih di kedua tema, seperti hasil cetaknya. Titik nolnya di tengah sisi bawah. */
export const Kertas = ({ children }: { children?: ReactNode }) => (
  <>
    <rect x={-33} y={-94} width={66} height={94} rx={2} className="fill-white stroke-garis-tegas" strokeWidth={1} />
    <g className="stroke-arang" fill="none" strokeLinecap="round">
      <circle cx={-23} cy={-84.5} r={4.5} strokeWidth={1.4} />
      <path d="M-13 -87H24M-8 -82H19" strokeWidth={2} />
      <path d="M-27 -75.5H27" strokeWidth={1} />
      <path d="M-17 -69H17" strokeWidth={2.8} />
      <path d="M-26 -61H26M-26 -56H24M-26 -51H26M-26 -46H8M2 -39H20" strokeWidth={1.5} opacity={0.4} />
      <path d="M2 -9.5H26" strokeWidth={2} />
    </g>
    {children}
  </>
);

/** Titik nolnya di ujung mata pena. */
export const Pena = () => (
  <g transform="rotate(38)" strokeLinejoin="round">
    <path d="M0 0-3.6 -10H3.6Z" className="fill-arang stroke-arang" strokeWidth={1} />
    <path d="M-3.6 -10V-45Q-3.6 -48.5 0 -48.5T3.6 -45V-10Z" className="fill-utama stroke-aksi" strokeWidth={1.6} />
    <path d="M-3.6 -37H3.6M6.6 -46V-33" className="stroke-aksi" strokeWidth={1.6} strokeLinecap="round" />
  </g>
);
