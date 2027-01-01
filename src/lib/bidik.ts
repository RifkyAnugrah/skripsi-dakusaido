import { KERTAS } from "./kanvas";

/** Lebar dibanding tinggi jendela kamera di beranda; harus sama dengan `aspect-4/3` di komponennya. */
const RASIO = 4 / 3;
/** Ruang di sekeliling yang dibidik. */
const TEPI = 26;

export type Kotak = { x: number; y: number; lebar: number; tinggi: number };
/** Bagian kertas yang terlihat: pojok kiri atas dan lebarnya, dalam satuan kertas. */
export type Bidik = { x: number; y: number; lebar: number };

/** Yang lebih panjang dari kertasnya ditaruh di tengah; sisanya tidak melewati tepi kertas. */
const letak = (tengah: number, panjang: number, kertas: number) =>
  panjang >= kertas ? (kertas - panjang) / 2 : Math.min(Math.max(tengah - panjang / 2, 0), kertas - panjang);

/** Bidikan yang memuat semua kotak, paling sempit selebar `terkecil`. */
export function bidikKotak(kotak: Kotak[], terkecil: number): Bidik {
  const kiri = Math.min(...kotak.map((k) => k.x));
  const atas = Math.min(...kotak.map((k) => k.y));
  const kanan = Math.max(...kotak.map((k) => k.x + k.lebar));
  const bawah = Math.max(...kotak.map((k) => k.y + k.tinggi));
  const lebar = Math.max(terkecil, kanan - kiri + 2 * TEPI, (bawah - atas + 2 * TEPI) * RASIO);
  return {
    x: letak((kiri + kanan) / 2, lebar, KERTAS.lebar),
    y: letak((atas + bawah) / 2, lebar / RASIO, KERTAS.tinggi),
    lebar,
  };
}

/** Seluruh kertas di atas meja. */
export const BIDIK_PENUH = bidikKotak([{ x: 0, y: 0, ...KERTAS }], 0);
