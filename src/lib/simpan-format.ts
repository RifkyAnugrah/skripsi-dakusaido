import { useSyncExternalStore } from "react";
import { BULAN } from "./data";
import { cariJenis, rapikanKerangka, type Fase, type Kerangka, type KodeJenis } from "./format-skripsi";

/**
 * Pilihan dan kerangka di halaman Format disimpan di browser pengguna, terpisah per fase dan jenis,
 * supaya berpindah jenis tidak menghapus suntingan jenis lain. Tidak ada yang dikirim ke server.
 * Nama, NIM, prodi, dan judul memakai isian bersama di `penyimpanan.ts`.
 */
const KUNCI = "format-skripsi-jtik";

export type SimpananFormat = {
  jenis: KodeJenis;
  judulInggris: string;
  gelar: string;
  waktu: Record<Fase, string>;
  /** Kunci `fase:jenis`. Yang belum disunting tidak disimpan. */
  kerangka: Partial<Record<string, Kerangka>>;
};

const AWAL: SimpananFormat = {
  jenis: "eksperimen-pendidikan",
  judulInggris: "",
  gelar: "",
  waktu: { proposal: "", skripsi: "" },
  kerangka: {},
};

export function waktuBawaan(fase: Fase) {
  const t = new Date();
  return fase === "proposal" ? `${BULAN[t.getMonth()]} ${t.getFullYear()}` : String(t.getFullYear());
}

export const kunciKerangka = (fase: Fase, jenis: KodeJenis) => `${fase}:${jenis}`;

const pendengar = new Set<() => void>();
let kini: SimpananFormat | undefined;

function baca(): SimpananFormat {
  if (kini) return kini;
  const isi: SimpananFormat = { ...AWAL, waktu: { ...AWAL.waktu }, kerangka: {} };
  try {
    const s = JSON.parse(localStorage.getItem(KUNCI) ?? "{}");
    if (cariJenis(s?.jenis)) isi.jenis = s.jenis;
    if (typeof s?.judulInggris === "string") isi.judulInggris = s.judulInggris.slice(0, 400);
    if (typeof s?.gelar === "string") isi.gelar = s.gelar.slice(0, 100);
    for (const f of ["proposal", "skripsi"] as const)
      if (typeof s?.waktu?.[f] === "string") isi.waktu[f] = s.waktu[f].slice(0, 40);
    if (s?.kerangka && typeof s.kerangka === "object")
      for (const [kunci, k] of Object.entries(s.kerangka)) {
        const [fase, jenis] = kunci.split(":");
        if ((fase !== "proposal" && fase !== "skripsi") || !cariJenis(jenis)) continue;
        const rapi = rapikanKerangka(k, fase);
        if (rapi) isi.kerangka[kunci] = rapi;
      }
  } catch {
    // Penyimpanan diblokir atau rusak: mulai dari kerangka panduan.
  }
  kini = isi;
  return kini;
}

function simpan(baru: SimpananFormat) {
  kini = baru;
  try {
    localStorage.setItem(KUNCI, JSON.stringify(baru));
  } catch {
    // Tetap bisa dipakai tanpa penyimpanan.
  }
  pendengar.forEach((f) => f());
}

export const ubahFormat = (sebagian: Partial<SimpananFormat>) => simpan({ ...baca(), ...sebagian });

export function simpanKerangka(fase: Fase, jenis: KodeJenis, k: Kerangka | undefined) {
  const s = baca();
  const kerangka = { ...s.kerangka };
  if (k) kerangka[kunciKerangka(fase, jenis)] = k;
  else delete kerangka[kunciKerangka(fase, jenis)];
  simpan({ ...s, kerangka });
}

export function useFormat(): SimpananFormat {
  return useSyncExternalStore(
    (f) => {
      pendengar.add(f);
      return () => pendengar.delete(f);
    },
    baca,
    () => AWAL,
  );
}
