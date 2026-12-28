import { TAHAP, type KodeLembar } from "@/lib/lembar";
import { Baris } from "./isian";
import { Pilihan } from "./pilihan";

/** Semua lembar dalam satu daftar, dikelompokkan per tahap. */
const PILIHAN_LEMBAR = TAHAP.flatMap((t) =>
  t.lembar.map((l) => [l.kode, l.namaBerkas.replace(/^Lembar /, ""), t.nama] as const),
);

export const PilihLembar = ({ kode, onPilih }: { kode: KodeLembar; onPilih: (kode: KodeLembar) => void }) => (
  <Baris id="lembar" label="Pilih lembar">
    <Pilihan id="lembar" nilai={kode} opsi={PILIHAN_LEMBAR} onPilih={onPilih} />
  </Baris>
);
