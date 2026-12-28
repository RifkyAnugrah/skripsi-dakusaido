import type { IkonPos } from "@/lib/alur";

const garis = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const JALUR_POS: Record<IkonPos, string> = {
  pensil: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
  unggah: "M12 15V4m-4 4 4-4 4 4M5 14v5h14v-5",
  folder: "M3 7h6l2 2h10v10H3z",
  obrolan: "M4 5h16v11h-8l-4 4v-4H4zM8 9h8M8 12h5",
  daftar: "M7 5H5v16h14V5h-2M9 3h6v4H9zM8 12l1.5 1.5L12 11M14 12h2M8 17h8",
  panggung: "M3 4h18v11H3zM12 15v3m-4 3 4-3 4 3M7 11l3-3 2 2 4-3",
  telusur: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 20 20",
  nilai: "M6 3h9l4 4v14H6zM9 15l2 2 4-5M9 8h4",
  buku: "M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14",
  stempel: "M9 11c1-2-.5-3-.5-5a3.5 3.5 0 0 1 7 0c0 2-1.5 3-.5 5l4 1v4H5v-4zM5 20h14",
  toga: "M12 5 2 10l10 5 10-5zM6 12v5c3 2.5 9 2.5 12 0v-5M22 10v6",
  kirim: "M21 3 3 10l7 3 3 7zM10 13l5-5",
  ijazah: "M4 4h16v11h-5M9 15H4V4M8 8h8M12 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6M10.5 17v4l1.5-1 1.5 1v-4",
};

export const IkonPosPeta = ({ nama, className = "" }: { nama: IkonPos; className?: string }) => (
  <svg {...garis} className={className}>
    <path d={JALUR_POS[nama]} />
  </svg>
);

const JALUR_MENU = {
  peta: "M9 4 3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20",
  progres: "M5 20v-6M12 20V9M19 20V4",
  lembar: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  pesan: "M4 5h16v11h-8l-4 4v-4H4zM8 9h8M8 12h5",
  berkas: "M12 4v10m-4-4 4 4 4-4M4 16v4h16v-4",
};

export type IkonMenu = keyof typeof JALUR_MENU;

export const IkonMenuUtama = ({ nama }: { nama: IkonMenu }) => (
  <svg {...garis} className="size-5 shrink-0">
    <path d={JALUR_MENU[nama]} />
  </svg>
);

export const IkonCentang = ({ className = "" }: { className?: string }) => (
  <svg {...garis} strokeWidth={3.6} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7" />
  </svg>
);

export const IkonTutup = () => (
  <svg {...garis} strokeWidth={3} className="size-5">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

/** Tiga bintang; `muncul` menampilkannya satu per satu. */
export function Bintang({
  jumlah,
  muncul = false,
  ukuran = "size-5",
}: {
  jumlah: number;
  muncul?: boolean;
  ukuran?: string;
}) {
  return (
    <span aria-hidden className="flex gap-0.5">
      {[1, 2, 3].map((n) => (
        <SatuBintang
          key={n}
          penuh={n <= jumlah}
          className={`${ukuran} ${muncul && n <= jumlah ? "bintang-muncul" : ""}`}
          tunda={muncul ? n * 0.22 : 0}
        />
      ))}
    </span>
  );
}

export const SatuBintang = ({
  penuh = true,
  className = "",
  tunda = 0,
}: {
  penuh?: boolean;
  className?: string;
  tunda?: number;
}) => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    className={`shrink-0 ${className}`}
    style={tunda ? { animationDelay: `${tunda}s` } : undefined}
    fill={penuh ? "var(--color-emas)" : "var(--color-kartu)"}
    stroke={penuh ? "var(--color-arang)" : "var(--color-redup)"}
    strokeWidth="2"
    strokeLinejoin="round"
  >
    <path d="m12 2.5 2.900 6.200 6.800.8-5 4.600 1.300 6.700-6-3.400-6 3.400 1.300-6.700-5-4.600 6.800-.8z" />
  </svg>
);

/** Coretan kecil di latar peta. */
const JALUR_CORETAN = [
  // Kertas
  "M12 5h18l8 8v30H12zM30 5v8h8M18 21h14M18 28h14M18 35h8",
  // Pensil
  "M8 40l3-11L33 7l8 8-22 22zM28 12l8 8M11 29l8 8",
  // Cangkir kopi
  "M8 20h26v12a9 9 0 0 1-9 9h-8a9 9 0 0 1-9-9zM34 23h4a5 5 0 0 1 0 11h-4M15 14c-3-4 3-5 0-9M25 14c-3-4 3-5 0-9",
  // Simbol kode
  "M15 14 5 24l10 10M33 14l10 10-10 10M28 8l-8 32",
  // Buku
  "M24 13c-4-3-10-4-18-4v27c8 0 14 1 18 4 4-3 10-4 18-4V9c-8 0-14 1-18 4zM24 13v27",
  // Toga
  "M24 10 4 20l20 10 20-10zM12 25v9c6 5 18 5 24 0v-9M44 20v12",
];

export const Coretan = ({ urutan, className = "" }: { urutan: number; className?: string }) => (
  <svg {...garis} viewBox="0 0 48 48" strokeWidth={2.4} className={className}>
    <path d={JALUR_CORETAN[urutan % JALUR_CORETAN.length]} />
  </svg>
);
