import { LOGO, type NamaLogo } from "@/lib/logo-kalender";
import { garisIkon } from "./ikon-peta";

export function LogoKalender({ nama, className }: { nama: NamaLogo; className: string }) {
  const [garis, bidang] = LOGO[nama];
  return (
    <svg {...garisIkon} className={`shrink-0 ${className}`}>
      {bidang && <path d={bidang} fill="currentColor" fillOpacity={0.25} stroke="none" />}
      <path d={garis} />
    </svg>
  );
}

/** Logo di kotak berwarna, di depan nama kegiatan atau hari libur. */
export const KotakLogo = ({ nama, redup = false }: { nama: NamaLogo; redup?: boolean }) => (
  <span
    className={`grid size-9 shrink-0 place-items-center rounded-xl ${redup ? "bg-garis/40 text-redup" : "bg-utama/12 text-tautan"}`}
  >
    <LogoKalender nama={nama} className="size-6" />
  </span>
);
