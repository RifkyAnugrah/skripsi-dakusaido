import type { IkonPos } from "@/lib/alur";
import { IkonGoyang, type NamaIkon } from "./ikon-goyang";

/** Setebal garis ikon menu yang bergoyang, supaya semua ikon di web ini segaya. */
export const garisIkon = {
  "aria-hidden": true,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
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

/** Garisnya, lalu bidang yang terisi samar saat ikonnya aktif. */
const JALUR_POS: Record<Exclude<IkonPos, keyof typeof POS_GOYANG>, [string, string]> = {
  pensil: ["M4 20l1-4L16 5l3 3L8 19zM14 7l3 3", "M4 20l1-4L16 5l3 3L8 19z"],
  telusur: ["M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 20 20", "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13"],
  periksa: ["M14 3H6v18h12V7zM14 3v4h4M9 14l2 2 4-4", "M14 3H6v18h12V7z"],
  stempel: ["M9 11c1-2-.5-3-.5-5a3.5 3.5 0 0 1 7 0c0 2-1.5 3-.5 5l4 1v4H5v-4zM5 20h14", "M9 11l6 0 4 1v4H5v-4z"],
  toga: ["M12 5 2 10l10 5 10-5zM6 12v5c3 2.5 9 2.5 12 0v-5M22 10v6", "M12 5 2 10l10 5 10-5z"],
  ijazah: ["M4 4h16v11h-5M9 15H4V4M8 8h8M12 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6M10.5 17v4l1.5-1 1.5 1v-4", "M4 4h16v11H4z"],
};

export function IkonPosPeta({
  nama,
  aktif = false,
  berkala = false,
  className = "",
}: {
  nama: IkonPos;
  /** Bidangnya terisi samar, seperti ikon menu yang sedang dibuka. */
  aktif?: boolean;
  /** Bergoyang sendiri tiap empat detik. Pakai untuk satu ikon saja. */
  berkala?: boolean;
  className?: string;
}) {
  if (bergoyang(nama)) {
    return (
      <IkonGoyang
        nama={POS_GOYANG[nama]}
        gaya={aktif ? "duotone" : "outline"}
        berkala={berkala}
        className={`*:size-full ${className}`}
      />
    );
  }
  const [jalur, bidang] = JALUR_POS[nama];
  return (
    <svg {...garisIkon} className={`${berkala ? "goyang-berkala" : ""} ${className}`}>
      {aktif && <path d={bidang} fill="currentColor" fillOpacity={0.25} stroke="none" />}
      <path d={jalur} />
    </svg>
  );
}

/** Tahap di peta dibedakan dengan nomor dan ikon ini. */
export const IKON_TAHAP: Record<string, IkonPos> = {
  judul: "pensil",
  proposal: "folder",
  hasil: "telusur",
  tutup: "panggung",
  wisuda: "toga",
  penyebaran: "kirim",
};

export type IkonMenu = "profil" | Extract<NamaIkon, "peta" | "lembar" | "pesan" | "map">;

export const IkonMenuUtama = ({ nama, aktif, ukuran }: { nama: IkonMenu; aktif: boolean; ukuran: number }) =>
  nama === "profil" ? (
    <svg {...garisIkon} width={ukuran} height={ukuran} className={`shrink-0 ${aktif ? "goyang" : "ikon-profil"}`}>
      {aktif && <circle cx="12" cy="8" r="4" fill="currentColor" fillOpacity={0.25} stroke="none" />}
      <path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.5 20.5c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5" />
    </svg>
  ) : (
    <IkonGoyang nama={nama} ukuran={ukuran} gaya={aktif ? "duotone" : "outline"} />
  );

/** `gambar` menggambar garisnya; pakai hanya untuk centang yang baru saja ditekan. */
export const IkonCentang = ({ gambar = false, className = "" }: { gambar?: boolean; className?: string }) => (
  <svg {...garisIkon} strokeWidth={2.5} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7" {...(gambar && { pathLength: 1, className: "gambar-centang" })} />
  </svg>
);

export const IkonTutup = () => (
  <svg {...garisIkon} className="size-6">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

/** Tiga bintang untuk pos yang selesai; `muncul` menampilkannya satu per satu. */
export const TigaBintang = ({ muncul = false, className = "size-5" }: { muncul?: boolean; className?: string }) => (
  <span aria-hidden className="flex gap-0.5 text-tautan">
    {[1, 2, 3].map((n) => (
      <svg
        key={n}
        {...garisIkon}
        fill="var(--color-utama)"
        className={`shrink-0 ${className} ${muncul ? "bintang-muncul" : ""}`}
        style={muncul ? { animationDelay: `${n * 0.15}s` } : undefined}
      >
        <path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1-5.6 3.1 1.2-6.2L3 9.5l6.3-.8z" />
      </svg>
    ))}
  </span>
);
