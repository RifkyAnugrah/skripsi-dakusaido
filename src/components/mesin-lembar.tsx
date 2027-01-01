import type { ReactNode } from "react";
import { TANDA_TANGAN } from "@/lib/tinta";
import { Kertas, Pena } from "./gambar-lembar";
import { JALUR_PESAWAT } from "./ikon";
import { badanRoda } from "./roda-progres";
import "./mesin-lembar.css";

/** Jarak antarpos; kertasnya maju sejauh ini tiap putaran, lihat `maju` di mesin-lembar.css. */
const LANGKAH = 120;
const POS = ["Isi data", "Tanda tangan", "Stempel", "Kumpulkan"].map((nama, i) => ({ nama, x: 66 + i * LANGKAH }));
const [ISI, TEKEN, STEMPEL, KUMPUL] = POS.map((p) => p.x);
/** Permukaan ban berjalan, tempat kertas berdiri. */
const BAN = 196;

const TandaTangan = ({ className }: { className?: string }) => (
  <path
    d={TANDA_TANGAN[0][0]}
    pathLength={1}
    transform="translate(-14 -34) scale(.42)"
    className={className}
    fill="none"
    stroke="#1f3fb0"
    strokeWidth={3.2}
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeDasharray="1 1"
  />
);

const Cap = ({ className }: { className?: string }) => (
  <g className={className} fill="none" stroke="#6a2fa0">
    <g transform="translate(-7 -20) rotate(-10)" opacity={0.85}>
      <circle r={12} strokeWidth={1.5} />
      <circle r={9} strokeWidth={0.7} />
      <path d="M-5 -2H5M-4 2H4" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  </g>
);

const DiPos = ({ x, children }: { x: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${BAN})`}>{children}</g>
);

/** Kertas yang baru datang dari pos sebelumnya; miring sedikit saat bannya bergerak. */
const KertasMaju = ({ x, children }: { x: number; children: ReactNode }) => (
  <DiPos x={x}>
    <g className="maju">
      <g className="condong">{children}</g>
    </g>
  </DiPos>
);

const Langit = () => (
  <g className="stroke-tautan" fill="none" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <g transform="translate(436 12)" className="dark:hidden">
      <circle r={10} className="fill-utama/25" />
      <path className="sinar" d="M0 -15V-19M0 15V19M-15 0H-19M15 0H19M10.6 -10.6 13.4 -13.4M-10.6 10.6-13.4 13.4M10.6 10.6 13.4 13.4M-10.6 -10.6-13.4 -13.4" />
    </g>
    <g className="hidden dark:block">
      <path transform="translate(436 12)" d="M5 -13A13.5 13.5 0 1 0 13 6 11 11 0 0 1 5 -13Z" className="fill-utama/25" />
      {[
        [160, 2],
        [226, 28],
        [286, -6],
        [352, 30],
        [392, -4],
      ].map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r={i % 2 ? 1.3 : 1.9} stroke="none" className="kelip fill-utama" style={{ animationDelay: `${i * -0.7}s` }} />
      ))}
    </g>
    {[
      [196, 14, 1],
      [338, 4, 0.72],
    ].map(([x, y, skala], i) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${skala})`} opacity={0.55}>
        <path className="awan fill-kartu" style={{ animationDelay: `${i * -5}s` }} d="M-19 9A7.5 7.5 0 0 1-17 -6 11 11 0 0 1 3 -10 9 9 0 0 1 17 -4 6.6 6.6 0 0 1 18 9Z" />
      </g>
    ))}
  </g>
);

/** Kakinya di belakang kertas, badannya di depan, supaya kertas tampak keluar dari celahnya. */
const KakiPencetak = () => <path d={`M22 74V${BAN}M110 74V${BAN}`} className="stroke-tautan" strokeWidth={2} />;

const Pencetak = () => (
  <g className="stroke-tautan" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {/* Dua roda yang mengait: 12 dan 8 gigi, sama besar giginya. */}
    {[
      [84, 12, 12, 0, "roda-kiri"],
      [113.4, 6, 8, 22.5, "roda-kanan"],
    ].map(([x, y, gigi, sudut, kelas]) => (
      <g key={kelas} transform={`translate(${x} ${y}) rotate(${-11.5 + Number(sudut)}) scale(1.5)`}>
        <g className={String(kelas)}>
          <path d={badanRoda(Number(gigi))} strokeWidth={1.2} className="fill-latar" />
          <circle r={Number(gigi) * 0.4} strokeWidth={1.2} fill="none" />
        </g>
      </g>
    ))}
    <rect x={14} y={18} width={104} height={62} rx={12} className="fill-kartu" />
    <rect x={14} y={18} width={104} height={62} rx={12} className="fill-utama/12" />
    <rect x={26} y={28} width={80} height={28} rx={6} className="fill-kartu" strokeWidth={1.5} />
    <path d="M34 37.5H84" strokeWidth={4} className="ketik ketik-1" />
    <path d="M34 47H66" strokeWidth={4} className="ketik ketik-2 stroke-utama" />
    <circle cx={31} cy={66} r={2.6} stroke="none" className="lampu fill-utama" />
    <circle cx={41} cy={66} r={2.6} stroke="none" className="fill-garis-tegas" />
    <path d="M30 78H102" strokeWidth={5} className="stroke-tinta" />
  </g>
);

/** Keliling rodanya 60, jadi dua putaran penuh tiap satu langkah. */
const BanBerjalan = () => (
  <g className="stroke-tautan" strokeWidth={2} strokeLinecap="round">
    <rect x={10} y={BAN} width={460} height={27} rx={13.5} className="fill-utama/12" />
    <path className="alur" d={`M24 ${BAN + 3.5}H456`} strokeWidth={2} strokeDasharray="2 10" opacity={0.55} />
    {[24, 110.5, 197, 283.5, 370, 456].map((x) => (
      <g key={x} transform={`translate(${x} ${BAN + 13.5})`}>
        <g className="gulir">
          <circle r={7} className="fill-kartu" strokeWidth={1.5} />
          <path d="M0 -3.5V3.5" strokeWidth={1.5} />
        </g>
      </g>
    ))}
  </g>
);

const GagangStempel = () => (
  <g>
    <path d="M-4 -29C-3 -21 -7 -17 -11 -13H11C7 -17 3 -21 4 -29Z" className="fill-tinta" />
    <circle cy={-34} r={8} className="fill-tinta" />
    <rect x={-18} y={-14} width={36} height={9} rx={2.5} className="fill-tinta" />
    <rect x={-16} y={-5} width={32} height={5} rx={1} fill="#6a2fa0" />
  </g>
);

/** Jalur terbangnya sama dengan titik-titik `lepas` di mesin-lembar.css. */
const JALUR_LEPAS =
  "M0 -50C3.3 -54.3 16.7 -65.7 20 -76C23.3 -86.3 24.7 -102.7 20 -112C15.3 -121.3 1.7 -131.3 -8 -132C-17.7 -132.7 -33.3 -123.7 -38 -116C-42.7 -108.3 -41 -92.3 -36 -86C-31 -79.7 -17.3 -75 -8 -78C1.3 -81 12.7 -92 20 -104C27.3 -116 31.7 -133.3 36 -150C40.3 -166.7 44.3 -195 46 -204";

/**
 * Mesin di Beranda: lembar dicetak, ditandatangani, distempel, lalu dilipat jadi pesawat.
 * Semuanya bergerak lewat CSS. Keadaan tanpa animasinya tetap gambar yang utuh.
 */
/** `kode` membedakan id di dalamnya bila mesinnya tampil dua kali di satu halaman. */
export const MesinLembar = ({ kode = "beranda", className = "" }: { kode?: string; className?: string }) => (
  <svg
    viewBox="0 -20 480 268"
    role="img"
    aria-label="Mesin yang mencetak lembar, lalu lembarnya ditandatangani, distempel, dan dikumpulkan"
    className={`mesin block h-auto w-full ${className}`}
  >
    <clipPath id={`celah-pencetak-${kode}`}>
      <rect x={ISI - 36} y={78} width={72} height={BAN - 77} />
    </clipPath>
    <mask id={`jejak-pesawat-${kode}`} maskUnits="userSpaceOnUse" x={-60} y={-216} width={120} height={180}>
      <path className="jejak-maju" d={JALUR_LEPAS} pathLength={1} strokeDasharray="1 1" fill="none" stroke="#fff" strokeWidth={6} />
    </mask>

    <Langit />
    <KakiPencetak />
    <BanBerjalan />

    <g clipPath={`url(#celah-pencetak-${kode})`}>
      <DiPos x={ISI}>
        <g className="keluar">
          <Kertas />
        </g>
      </DiPos>
    </g>
    <KertasMaju x={TEKEN}>
      <Kertas>
        <TandaTangan className="teken" />
      </Kertas>
    </KertasMaju>
    <KertasMaju x={STEMPEL}>
      <g className="tertekan">
        <Kertas>
          <TandaTangan />
          <Cap className="tercap" />
        </Kertas>
      </g>
    </KertasMaju>
    <KertasMaju x={KUMPUL}>
      <g className="lipat">
        <Kertas>
          <TandaTangan />
          <Cap />
          <path d="M0 -94-33 -61H33Z" className="lipatan fill-lembut stroke-garis-tegas" strokeLinejoin="round" />
        </Kertas>
      </g>
    </KertasMaju>

    <Pencetak />
    <DiPos x={TEKEN}>
      <g className="gerak-pena">
        <Pena />
      </g>
    </DiPos>
    <DiPos x={STEMPEL}>
      <path className="hentak stroke-tautan" d="M-42 -8-50 -12M-40 -24-48 -31M42 -8 50 -12M40 -24 48 -31" strokeWidth={2.2} strokeLinecap="round" />
      <g transform="translate(-7 -20)">
        <g className="gerak-stempel">
          <GagangStempel />
        </g>
      </g>
    </DiPos>
    <DiPos x={KUMPUL}>
      <g mask={`url(#jejak-pesawat-${kode})`}>
        <path className="jejak stroke-tautan" d={JALUR_LEPAS} fill="none" strokeWidth={1.6} strokeDasharray="4 6" strokeLinecap="round" />
      </g>
      <g className="lepas">
        <path d={JALUR_PESAWAT} transform="scale(1.8) translate(-12 -12)" className="fill-white stroke-aksi" strokeWidth={1.15} strokeLinejoin="round" />
      </g>
    </DiPos>

    {POS.map((p) => (
      <text key={p.nama} x={p.x} y={243} textAnchor="middle" className="fill-tinta text-[1.03rem] font-bold lg:text-[0.9rem]">
        {p.nama}
      </text>
    ))}
  </svg>
);
