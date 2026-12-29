import type { Galat, KolomLembar } from "@/lib/data";
import type { Halaman } from "@/lib/tata-letak";
import { Pratinjau } from "./pratinjau";

/** Halaman bertumpuk seperti kertas sungguhan; yang di belakang bisa ditarik ke depan. */
export function TumpukanKertas({
  halaman,
  nama,
  depan,
  sudahDitukar,
  berganti,
  aktif,
  galat,
  onTukar,
  onPilih,
}: {
  halaman: Halaman[];
  nama: string;
  depan: number;
  sudahDitukar: boolean;
  /** Menggantikan lembar lain, jadi cukup memudar tanpa bergeser. */
  berganti: boolean;
  aktif?: KolomLembar;
  galat: Galat;
  onTukar: (i: number) => void;
  onPilih: (kolom: KolomLembar) => void;
}) {
  return (
    <div className={`${berganti ? "muncul" : "masuk-kertas"} grid`}>
      {halaman.map((h, i) => {
        const diDepan = i === depan;
        return (
          <div
            key={i}
            className="kertas bg-white shadow-[0_1px_2px_rgb(0_0_0/0.18),0_14px_30px_-12px_rgb(0_0_0/0.35)]"
            data-depan={diDepan}
            data-ditarik={diDepan && sudahDitukar}
            onClick={diDepan ? undefined : () => onTukar(i)}
          >
            <Pratinjau
              halaman={h}
              keterangan={
                diDepan
                  ? `Pratinjau ${nama}${halaman.length > 1 ? `, halaman ${i + 1}` : ""}`
                  : undefined
              }
              aktif={aktif}
              galat={galat}
              onPilih={diDepan ? onPilih : undefined}
            />
          </div>
        );
      })}
    </div>
  );
}
