import { useId, useMemo, useState, type ReactNode } from "react";
import type { KodeDenah } from "@/lib/alur";
import type { KodeProdi } from "@/lib/pejabat";
import { useDataBerkas } from "@/lib/penyimpanan";
import { ADEGAN_LANTAI_2, adeganDenah, adeganProdi, NAMA_RUANG, type PintuMasuk, type Ruang } from "./adegan-denah";
import { PenandaSegmen, WadahGeser } from "./geser";
import { IkonGoyang } from "./ikon-goyang";
import { gayaSegmen, gayaWadahSegmen } from "./isian";
import { Pemutar, TombolPemutar } from "./peragaan-situs";
import { Pilihan } from "./pilihan";

const JUDUL: Record<KodeDenah, string> = {
  semua: "Denah Jurusan JTIK",
  perpus: "Denah ke perpustakaan JTIK",
  lab: "Denah ke Lab JTIK",
  admin: "Denah ke admin prodi",
  "ttd-kaprodi": "Denah ke ketua prodi",
  sekjur: "Denah ke sekretaris jurusan",
  dosen: "Denah ke ruang dosen",
  kajur: "Denah ke ketua jurusan",
  pengesahan: "Denah lembar pengesahan",
  "tanda-tangan": "Denah untuk berita acara",
};

type Tujuan = Ruang | "semua";
/** Ketua prodi Tekom satu ruangan dengan adminnya, jadi disebut juga di daftar tujuan. */
const NAMA_TUJUAN: Record<Tujuan, string> = { semua: "Semua", ...NAMA_RUANG, "admin-tekom": "Admin Tekom/Kaprodi Tekom" };
const TUJUAN = Object.entries(NAMA_TUJUAN) as [Tujuan, string][];
const PRODI: (readonly [KodeProdi, string])[] = [["ptik", "PTIK"], ["tekom", "Tekom"]];
const PINTU: (readonly [PintuMasuk, string])[] = [["depan", "Depan"], ["belakang", "Belakang"]];

/** Pilihan terakhir selama halamannya terbuka, supaya tidak perlu dipilih lagi di denah lain. */
const terakhir: { masuk: PintuMasuk; prodi?: KodeProdi } = { masuk: "depan" };

/** Tombol yang membuka animasi rute ke ruangan di Jurusan JTIK. */
export const PeragaanDenah = ({ kode, children = "Lihat denah" }: { kode: KodeDenah; children?: ReactNode }) => (
  <TombolPemutar
    judul={JUDUL[kode]}
    tombol={
      <>
        <IkonGoyang nama="peta" ukuran={20} /> {children}
      </>
    }
  >
    <IsiDenah kode={kode} />
  </TombolPemutar>
);

function IsiDenah({ kode }: { kode: KodeDenah }) {
  const { prodi: prodiTersimpan } = useDataBerkas();
  const [masuk, setMasuk] = useState(terakhir.masuk);
  const [prodi, setProdi] = useState<KodeProdi>(terakhir.prodi ?? (prodiTersimpan || "ptik"));
  const [tujuan, setTujuan] = useState<Tujuan>("semua");
  // Setelah tujuannya dipilih, animasinya langsung ke bagian yang berubah.
  const [mulaiDari, setMulaiDari] = useState(0);
  const langkahProdi = adeganProdi(kode);
  const adegan = useMemo(() => adeganDenah(kode, masuk, prodi, tujuan === "semua" ? undefined : tujuan), [kode, masuk, prodi, tujuan]);

  return (
    <div className="contents [--lain:23rem] sm:[--lain:22rem]">
      <div className="flex items-end justify-between gap-3 px-4 pt-1 pb-1.5 sm:items-center sm:px-6 sm:pt-2">
        {kode === "semua" && (
          <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-2">
            <label id="tujuan-denah-label" htmlFor="tujuan-denah" className={gayaLabel}>
              Tujuan
            </label>
            <div className="min-w-0 flex-1">
              <Pilihan
                id="tujuan-denah"
                nilai={tujuan}
                opsi={TUJUAN}
                ringkas={tujuan === "semua" ? undefined : NAMA_RUANG[tujuan]}
                gayaPanel="w-72 min-w-full"
                onPilih={(n) => {
                  setTujuan(n);
                  setMulaiDari(n === "semua" ? 0 : ADEGAN_LANTAI_2);
                }}
              />
            </div>
          </div>
        )}
        {langkahProdi >= 0 && (
          <Segmen
            label="Prodi"
            nilai={prodi}
            opsi={PRODI}
            onPilih={(n) => {
              terakhir.prodi = n;
              setProdi(n);
              setMulaiDari(langkahProdi);
            }}
          />
        )}
        <Segmen
          label="Pintu masuk"
          nilai={masuk}
          opsi={PINTU}
          onPilih={(n) => {
            terakhir.masuk = n;
            setMasuk(n);
            setMulaiDari(0);
          }}
        />
      </div>
      <Pemutar key={`${masuk}-${prodi}-${tujuan}`} adegan={adegan} mulaiDari={mulaiDari} />
    </div>
  );
}

const gayaLabel = "mb-1 block shrink-0 text-xs font-bold text-redup sm:mb-0 sm:text-sm";

function Segmen<N extends string>({ label, nilai, opsi, onPilih }: { label: string; nilai: N; opsi: readonly (readonly [N, string])[]; onPilih: (nilai: N) => void }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className="sm:flex sm:items-center sm:gap-2">
      <span id={id} className={gayaLabel}>
        {label}
      </span>
      <WadahGeser kunci={nilai} className={`flex w-fit ${gayaWadahSegmen}`}>
        {opsi.map(([n, teks]) => (
          <label key={n} className={`flex items-center ${gayaSegmen}`}>
            <input type="radio" name={id} className="sr-only" checked={nilai === n} onChange={() => onPilih(n)} />
            {nilai === n && <PenandaSegmen />}
            {teks}
          </label>
        ))}
      </WadahGeser>
    </div>
  );
}
