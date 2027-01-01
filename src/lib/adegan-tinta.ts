import { BIDIK_PENUH, bidikKotak, type Bidik, type Kotak } from "./bidik";
import type { Goresan } from "./tinta";

/** Waktunya dalam milidetik. `AWAL` dan `AKHIR` lamanya seluruh kertas terlihat. */
const AWAL = 900;
const AKHIR = 3200;
/** Kamera berpindah dulu sebelum penanya menulis. */
export const PINDAH = 750;
const HENTI = 300;
const LAJU = 0.85;
/** Batas lama satu kata tulisan tangan; tanda tangan dan paraf lebih lama. */
const LAMA_KATA = 100;

/** Satu orang yang menulis di lembar, dan letak kameranya saat itu. */
export type Langkah = { nama: string; mulai: number; selesai: number; bidik: Bidik };

export type AdeganTinta = { tinta: Goresan[]; langkah: Langkah[]; lama: number };

function kotakGoresan({ d, label, x, y, skala, lama }: Goresan): Kotak {
  if (label) return { x: x - 60, y: y - 24, lebar: 120, tinggi: 70 };
  if (!d) return { x: x - 35, y: y - 35, lebar: 70, tinggi: 70 };
  if (lama < LAMA_KATA) return { x, y: y - 10, lebar: 42, tinggi: 14 };
  // Kotak gambarnya 100 x 45; jabatan di atas dan nama di bawahnya ikut terlihat.
  return { x, y: y - 24, lebar: 100 * skala, tinggi: 45 * skala + 54 };
}

/** Menyusun ulang waktu goresan per orang, supaya kameranya sempat berpindah di antaranya. */
export function susunAdegan(goresan: Goresan[]): AdeganTinta {
  const kelompok: Goresan[][] = [];
  for (const g of goresan) {
    const kini = kelompok.at(-1);
    // Penunjuk tanpa pemilik ikut orang sebelumnya.
    if (kini && (!g.oleh || g.oleh === kini[0].oleh)) kini.push(g);
    else kelompok.push([g]);
  }
  let waktu = AWAL;
  const langkah: Langkah[] = [];
  const tinta = kelompok.flatMap((k) => {
    const mulai = waktu + PINDAH;
    const baru = k.map((g) => ({ ...g, mulai: mulai + (g.mulai - k[0].mulai) / LAJU, lama: g.lama / LAJU }));
    const terakhir = baru[baru.length - 1];
    const selesai = terakhir.mulai + terakhir.lama;
    const tulisan = k.some((g) => g.d && g.lama < LAMA_KATA);
    langkah.push({ nama: k[0].oleh ?? "", mulai, selesai, bidik: bidikKotak(k.map(kotakGoresan), tulisan ? 440 : 290) });
    waktu = selesai + HENTI;
    return baru;
  });
  return { tinta, langkah, lama: waktu + AKHIR };
}

/** Langkah yang sedang dikerjakan, dan berapa yang sudah selesai. `ke` -1 berarti kameranya melihat seluruh kertas. */
export function saatIni({ langkah }: AdeganTinta, t: number): { ke: number; selesai: number } {
  const selesai = langkah.filter((l) => t >= l.selesai).length;
  const ke = langkah.findLastIndex((l) => t >= l.mulai - PINDAH);
  return { ke: selesai === langkah.length && t >= langkah[ke].selesai + HENTI ? -1 : ke, selesai };
}

export const bidikLangkah = ({ langkah }: AdeganTinta, ke: number): Bidik => langkah[ke]?.bidik ?? BIDIK_PENUH;
