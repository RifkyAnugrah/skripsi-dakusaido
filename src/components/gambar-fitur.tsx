import type { CSSProperties, ReactNode } from "react";
import { Kertas } from "./gambar-lembar";
import { JALUR_KURSOR } from "./ikon";

/**
 * Gambar bergerak di kartu fitur Beranda. Tanpa animasi, yang tampil keadaan akhirnya. Kelas `nN`
 * memunculkan elemennya di saat ke-N dari satu putaran, dimulai dari bentuk `--dari`; lihat fitur.css.
 */
const Bingkai = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 240 124" className="block w-full">
    <g className="stroke-tautan" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  </svg>
);

const dari = (bentuk: string) => ({ "--dari": bentuk }) as CSSProperties;
const MEMANJANG = dari("scaleX(0)");

const Centang = ({ x, y, r = 11, className = "" }: { x: number; y: number; r?: number; className?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 11})`}>
    <g className={className}>
      <circle r={11} className="fill-utama" stroke="none" />
      <path d="m-5 .5 3.5 3.5L5 -3.5" fill="none" className="stroke-atas-utama" strokeWidth={2.6} />
    </g>
  </g>
);

const POS = [
  [30, 88],
  [75, 60],
  [120, 88],
  [165, 60],
  [210, 88],
];
const JALAN = "M30 88C48 88 57 60 75 60S102 88 120 88 147 60 165 60 192 88 210 88";

/** Penanda melompat dari tugas ke tugas; yang dilewati tercentang. */
export const GambarPeta = () => (
  <Bingkai>
    <clipPath id="klip-peta">
      <rect width={240} height={124} className="peta-terbuka" />
    </clipPath>
    <path d={JALAN} fill="none" className="stroke-jalur" strokeDasharray="1 7" strokeWidth={3} />
    {POS.map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r={11} className="fill-kartu stroke-garis-tegas" />
    ))}
    <g clipPath="url(#klip-peta)">
      <path d={JALAN} fill="none" className="stroke-utama" strokeWidth={3} />
      {POS.map(([x, y]) => (
        <Centang key={x} x={x} y={y} />
      ))}
    </g>
    <g className="peta-lompat">
      <path d="M0 0C-9 -10 -11 -14 -11 -20A11 11 0 0 1 11 -20C11 -14 9 -10 0 0Z" className="fill-aksi" />
      <circle cy={-20} r={4} className="fill-white" stroke="none" />
    </g>
  </Bingkai>
);

/** Lembarnya terisi sebaris demi sebaris, lalu menjadi PDF. */
export const GambarLembar = () => (
  <Bingkai>
    <g transform="translate(84 114) rotate(-9)">
      <Kertas />
    </g>
    <g transform="translate(156 114) rotate(9)">
      <Kertas />
    </g>
    <g transform="translate(120 116) scale(1.08)">
      <Kertas>
        <g className="putaran stroke-utama" strokeWidth={3}>
          {["M-26 -61H26", "M-26 -56H24", "M-26 -51H26", "M-26 -46H8"].map((d, i) => (
            <path key={d} d={d} className={`panjang n${i + 1}`} style={MEMANJANG} />
          ))}
        </g>
      </Kertas>
    </g>
    <g className="putaran">
      <g transform="translate(160 32)">
        <g className="n6">
          <rect x={-21} y={-13} width={42} height={26} rx={8} className="fill-aksi" stroke="none" />
          <text y={5} textAnchor="middle" fill="#fff" stroke="none" fontSize={14} fontWeight={800}>
            PDF
          </text>
        </g>
      </g>
    </g>
  </Bingkai>
);

/** Bab I sampai V jatuh dan menumpuk di samping berkas Word. */
export const GambarFormat = () => (
  <Bingkai>
    <path d="M28 18H74L90 34V108H28Z" className="fill-white" />
    <path d="M74 18V34H90" fill="none" />
    <path d="M40 78H78M40 88H78M40 98H62" strokeWidth={3} opacity={0.35} />
    <rect x={38} y={42} width={28} height={26} rx={5} className="fill-aksi" stroke="none" />
    <path d="m45 50 3.5 10L52 52l3.5 8L59 50" fill="none" stroke="#fff" strokeWidth={2.2} />
    <path d="M114 110H220" className="stroke-garis-tegas" />
    <g className="putaran">
      {["V", "IV", "III", "II", "I"].map((bab, i) => (
        <g key={bab} transform={`translate(${167 + [0, 3, -2, 2, -1][i]} ${100 - i * 18.5})`}>
          <g className={`n${i + 1}`} style={dari("translateY(-64px)")}>
            <rect x={-48} y={-8} width={96} height={16.5} rx={4} className="fill-kartu" />
            <rect x={-48} y={-8} width={96} height={16.5} rx={4} className={i % 2 ? "fill-utama/20" : "fill-utama/45"} />
            <text y={4.6} textAnchor="middle" className="fill-tinta" stroke="none" fontSize={12} fontWeight={800}>
              BAB {bab}
            </text>
          </g>
        </g>
      ))}
    </g>
  </Bingkai>
);

/** Situs kampus yang isiannya diketik, tombolnya ditekan, lalu statusnya selesai. */
export const GambarCara = () => (
  <Bingkai>
    <rect x={24} y={12} width={192} height={102} rx={10} className="fill-kartu" />
    <path d="M24 32H216" />
    {[36, 46, 56].map((x) => (
      <circle key={x} cx={x} cy={22} r={3} className="fill-utama" stroke="none" />
    ))}
    <rect x={70} y={17} width={134} height={10} rx={5} className="fill-lembut" stroke="none" />
    <path d="M40 44H78" strokeWidth={4} opacity={0.5} />
    <rect x={38} y={52} width={124} height={18} rx={5} className="fill-latar" strokeWidth={1.5} />
    <rect x={38} y={82} width={66} height={20} rx={6} className="fill-aksi" stroke="none" />
    <path d="M54 92H88" stroke="#fff" strokeWidth={3.5} />
    <g className="putaran">
      <path d="M46 61H132" strokeWidth={4} className="panjang n2" style={MEMANJANG} />
      <Centang x={186} y={80} r={17} className="n6" />
    </g>
    <g className="cara-kursor">
      <path d={JALUR_KURSOR} transform="scale(1.5)" fill="#fff" stroke="#14181e" strokeWidth={1.2} />
    </g>
  </Bingkai>
);

/** Rute dari pintu sampai ke ruangannya. */
export const GambarDenah = () => (
  <Bingkai>
    <path d="M106 110H20V12H220V110H134" className="fill-kartu" strokeWidth={2.5} />
    <rect x={154} y={12} width={66} height={38} className="putar-samar fill-utama/35" stroke="none" />
    <path d="M87 12V50M154 12V50M20 50H44M62 50H110M128 50H178M196 50H220M106 110V76M134 110V76M20 76H54M72 76H106M134 76H164M182 76H220" fill="none" strokeWidth={2.5} />
    <path d="M34 24H60M100 24H128M36 94H76M152 94H196" strokeWidth={4} opacity={0.25} />
    <g className="putaran">
      <path d="M120 106V63H187V34" pathLength={1} strokeDasharray="1 1" fill="none" className="denah-rute stroke-utama" strokeWidth={4} />
      <circle r={6} className="denah-jalan fill-aksi" stroke="#fff" strokeWidth={2.5} />
      <g transform="translate(187 32)">
        <g className="n7" style={dari("translateY(-26px)")}>
          <path d="M0 0C-7 -8 -9 -11 -9 -16A9 9 0 0 1 9 -16C9 -11 7 -8 0 0Z" className="fill-aksi" strokeWidth={1.5} />
          <circle cy={-16} r={3.2} className="fill-white" stroke="none" />
        </g>
      </g>
    </g>
  </Bingkai>
);

const HARI = [0, 1, 2, 3, 4, 5, 6];

/** Hari demi hari terlewati sampai hari lulusnya. */
export const GambarKalender = () => (
  <Bingkai>
    <rect x={48} y={16} width={144} height={98} rx={11} className="fill-kartu" />
    <path d="M48 38V27Q48 16 59 16H181Q192 16 192 27V38Z" className="fill-utama" />
    <path d="M78 9V22M162 9V22" strokeWidth={4} />
    <g stroke="none">
      {[0, 1, 2].map((b) =>
        HARI.map((h) => (
          <rect key={`${b}-${h}`} x={58.5 + h * 18} y={47 + b * 21} width={14} height={14} rx={4} className={h === 6 ? "fill-utama/35" : "fill-kunci"} />
        )),
      )}
    </g>
    {[0, 1, 2].map((b) => (
      <g key={b}>
        <clipPath id={`klip-minggu-${b}`}>
          <rect x={57} y={45 + b * 21} width={b === 2 ? 90 : 126} height={18} className={`minggu minggu-${b}`} />
        </clipPath>
        <g clipPath={`url(#klip-minggu-${b})`} stroke="none" className="putaran fill-aksi">
          {HARI.slice(0, 6).map((h) => (
            <rect key={h} x={58.5 + h * 18} y={47 + b * 21} width={14} height={14} rx={4} />
          ))}
        </g>
      </g>
    ))}
    <g className="putaran">
      <g transform="translate(155.5 92)">
        <g className="n8">
          <circle r={17} className="fill-utama" stroke="#fff" strokeWidth={3} />
          <path d="M0 -7-11 -2 0 3 11 -2ZM-6 .5V5.5C-3 8 3 8 6 5.5V.5" className="fill-none stroke-atas-utama" strokeWidth={2} />
        </g>
      </g>
    </g>
  </Bingkai>
);

/** Pesannya terkirim, dosennya mengetik, lalu membalas. */
export const GambarPesan = () => (
  <Bingkai>
    <g className="putaran">
      <g transform="translate(222 14)">
        <g className="n1" style={dari("translate(10px, 18px) scale(.7)")}>
          <path d="M-154 0H-8Q0 0 0 8V44Q0 48 -4 44L-10 40H-154Q-162 40 -162 32V8Q-162 0 -154 0Z" className="fill-utama/30" />
          <text x={-150} y={17} className="fill-tinta" stroke="none" fontSize={12.5} fontWeight={700}>
            Tabe, izin bimbingan
          </text>
          <text x={-150} y={33} className="fill-tinta" stroke="none" fontSize={12.5} fontWeight={700}>
            hari Senin.
          </text>
          <path d="m-31 28 3.5 3.5 7-7.5M-20 31.5l7-7.5" fill="none" className="n3" style={dari("none")} strokeWidth={2.2} />
        </g>
      </g>
      <g transform="translate(18 70)">
        <g className="pesan-mengetik">
          <rect width={58} height={30} rx={9} className="fill-kartu" />
          {[17, 29, 41].map((x, i) => (
            <circle key={x} cx={x} cy={15} r={3.4} className="pesan-titik fill-tautan" stroke="none" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </g>
        <g className="n6" style={dari("translate(-8px, 12px) scale(.7)")}>
          <path d="M8 0H112Q120 0 120 8V24Q120 32 112 32H10L4 36Q0 40 0 36V8Q0 0 8 0Z" className="fill-kartu" />
          <text x={13} y={21} className="fill-tinta" stroke="none" fontSize={12.5} fontWeight={700}>
            Boleh, silakan.
          </text>
        </g>
      </g>
    </g>
  </Bingkai>
);

const Baris = ({ x, y, lebar }: { x: number; y: number; lebar: number }) => (
  <>
    <circle cx={x} cy={y} r={5} className="fill-latar stroke-garis-tegas" strokeWidth={1.5} />
    <path d={`M${x + 12} ${y}H${x + lebar}`} strokeWidth={4} opacity={0.35} />
  </>
);

/** Yang dicentang di laptop ikut tercentang di HP. */
export const GambarSimpan = () => (
  <Bingkai>
    <rect x={22} y={22} width={112} height={74} rx={8} className="fill-kartu" />
    <path d="M10 104H146L140 110H16Z" className="fill-utama/35" />
    <rect x={172} y={18} width={52} height={94} rx={10} className="fill-kartu" />
    <path d="M192 26H204" strokeWidth={3} opacity={0.5} />
    {[40, 59, 78].map((y) => (
      <Baris key={y} x={38} y={y} lebar={76} />
    ))}
    {[42, 63, 84].map((y) => (
      <Baris key={y} x={184} y={y} lebar={32} />
    ))}
    <g className="putaran">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Centang x={38} y={40 + i * 19} r={7.5} className={`n${1 + i * 3}`} />
          <Centang x={184} y={42 + i * 21} r={7.5} className={`n${2 + i * 3}`} />
        </g>
      ))}
    </g>
    <path d="M142 46Q153 36 164 44M164 44l-2 -7M164 44l-7 1" fill="none" className="kirim-nadi" />
  </Bingkai>
);
