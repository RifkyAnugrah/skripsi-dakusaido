import { PARAF } from "@/lib/tinta";
import { Kertas, Pena } from "./gambar-lembar";

/** Naskah asli yang dibawa ke Sekjur, di jendela 4:3 pada "Siapkan dulu". */
export const GambarNaskah = () => (
  <svg viewBox="0 0 400 300" className="absolute inset-0 size-full">
    <g className="naskah-datang">
      <rect x={70} y={52} width={144} height={200} rx={5} className="fill-white stroke-garis-tegas" strokeWidth={1.5} />
      <path d="M210 56V250M206 54V248" className="stroke-garis-tegas" strokeWidth={1} />
      <rect x={62} y={46} width={144} height={200} rx={6} className="fill-aksi" />
      <path d="M78 46V246" stroke="#fff" strokeWidth={1.5} opacity={0.35} />
      <g fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round">
        <circle cx={142} cy={92} r={15} />
        <path d="M135 92l5 5 9-10" strokeLinejoin="round" />
        <path d="M112 190H172M120 200H164M128 222H156" opacity={0.6} />
      </g>
      {["PROPOSAL", "PENELITIAN"].map((teks, i) => (
        <text key={teks} x={142} y={142 + i * 19} textAnchor="middle" fill="#fff" fontSize={15} fontWeight={800}>
          {teks}
        </text>
      ))}
    </g>
    <g transform="translate(300 246) scale(1.75)">
      <Kertas>
        <ellipse className="naskah-lingkar stroke-arang" cx={-8} cy={-24} rx={18} ry={11} fill="none" strokeWidth={1.4} pathLength={1} strokeDasharray="1 1" />
        <path className="naskah-paraf" d={PARAF[1]} transform="translate(-20 -33) scale(.75)" pathLength={1} strokeDasharray="1 1" fill="none" stroke="#1f3fb0" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Kertas>
    </g>
    <g transform="translate(290 204)">
      <g className="naskah-pena">
        <Pena />
      </g>
    </g>
    <g className="naskah-label">
      <rect x={236} y={254} width={128} height={26} rx={13} className="fill-arang" />
      <text x={300} y={272} textAnchor="middle" fill="#fff" fontSize={14} fontWeight={700}>
        Paraf Sekjur
      </text>
    </g>
  </svg>
);
