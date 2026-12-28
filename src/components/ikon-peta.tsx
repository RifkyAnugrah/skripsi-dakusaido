import type { IkonPos } from "@/lib/alur";
import { IkonGoyang, type NamaIkon } from "./ikon-goyang";

const garis = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  // Setebal garis ikon bergoyang, karena keduanya tampil berdampingan.
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Pos yang ikonnya bergoyang; sisanya digambar sendiri karena tidak ada padanan yang artinya pas. */
const POS_GOYANG = {
  unggah: "unggah",
  folder: "map",
  obrolan: "pesan",
  daftar: "kalender",
  panggung: "pengumuman",
  nilai: "piala",
  buku: "buku",
  kirim: "kirim",
} satisfies Partial<Record<IkonPos, NamaIkon>>;

const bergoyang = (nama: IkonPos): nama is keyof typeof POS_GOYANG => nama in POS_GOYANG;

const JALUR_POS: Record<Exclude<IkonPos, keyof typeof POS_GOYANG>, string> = {
  pensil: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
  telusur: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 20 20",
  stempel: "M9 11c1-2-.5-3-.5-5a3.5 3.5 0 0 1 7 0c0 2-1.5 3-.5 5l4 1v4H5v-4zM5 20h14",
  toga: "M12 5 2 10l10 5 10-5zM6 12v5c3 2.5 9 2.5 12 0v-5M22 10v6",
  ijazah: "M4 4h16v11h-5M9 15H4V4M8 8h8M12 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6M10.5 17v4l1.5-1 1.5 1v-4",
};

export function IkonPosPeta({
  nama,
  berkala = false,
  className = "",
}: {
  nama: IkonPos;
  /** Bergoyang sendiri tiap beberapa detik, bila ikonnya bisa bergoyang. */
  berkala?: boolean;
  className?: string;
}) {
  if (bergoyang(nama)) {
    return <IkonGoyang nama={POS_GOYANG[nama]} berkala={berkala} className={`*:size-full ${className}`} />;
  }
  return (
    <svg {...garis} className={className}>
      <path d={JALUR_POS[nama]} />
    </svg>
  );
}

export type IkonMenu = "profil" | Extract<NamaIkon, "peta" | "lembar" | "pesan" | "map">;

export const IkonMenuUtama = ({ nama, aktif, ukuran }: { nama: IkonMenu; aktif: boolean; ukuran: number }) =>
  nama === "profil" ? (
    <svg {...garis} width={ukuran} height={ukuran} className="shrink-0">
      <path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.5 20.5c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5" />
    </svg>
  ) : (
    <IkonGoyang nama={nama} ukuran={ukuran} gaya={aktif ? "duotone" : "outline"} />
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
    fill={penuh ? "var(--color-bintang)" : "var(--color-kunci)"}
    stroke={penuh ? "var(--bintang-tepi)" : "var(--color-kunci-bibir)"}
    strokeWidth="2"
    strokeLinejoin="round"
  >
    <path d="m12 2.5 2.900 6.200 6.800.8-5 4.600 1.300 6.700-6-3.400-6 3.400 1.300-6.700-5-4.600 6.800-.8z" />
  </svg>
);
