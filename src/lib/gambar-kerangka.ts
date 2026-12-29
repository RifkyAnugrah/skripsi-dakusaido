import { useSyncExternalStore } from "react";
import type { UrutanJudul } from "./data";
import type { Gambar } from "./kanvas";

/**
 * Gambar kerangka pikir di lembar permohonan judul. Diolah dan disimpan di browser pengguna saja
 * (IndexedDB, karena terlalu besar untuk localStorage). Tidak ada yang dikirim ke server.
 */
type Daftar = (Gambar | undefined)[];

const KOSONG: Daftar = [undefined, undefined, undefined];
const BASIS = "berkas-skripsi-kerangka";
const WADAH = "gambar";
/** Cukup tajam untuk dicetak selebar kertas A4. */
const SISI_MAKS = 2000;
/** PNG berisi foto bisa sangat besar; di atas ini dipakai JPG. */
const PNG_MAKS = 3_000_000;

let kini = KOSONG;
let dimuat = false;
/** Berubah tiap kali pengguna mengganti gambar, supaya hasil baca yang terlambat tidak menimpanya. */
let versi = 0;
const pendengar = new Set<() => void>();

function ganti(baru: Daftar) {
  kini = baru;
  pendengar.forEach((f) => f());
}

function bukaBasis() {
  return new Promise<IDBDatabase>((beres, gagal) => {
    const minta = indexedDB.open(BASIS, 1);
    minta.onupgradeneeded = () => minta.result.createObjectStore(WADAH);
    minta.onsuccess = () => beres(minta.result);
    minta.onerror = () => gagal(minta.error);
    minta.onblocked = () => gagal(new Error("Penyimpanan sedang dipakai."));
  });
}

async function diBasis(kerja: (wadah: IDBObjectStore) => void) {
  const basis = await bukaBasis();
  try {
    await new Promise<void>((beres, gagal) => {
      const t = basis.transaction(WADAH, "readwrite");
      kerja(t.objectStore(WADAH));
      t.oncomplete = () => beres();
      t.onerror = t.onabort = () => gagal(t.error);
    });
  } finally {
    basis.close();
  }
}

type Simpanan = Omit<Gambar, "url">;

const denganUrl = (s: Simpanan): Gambar => ({
  ...s,
  url: URL.createObjectURL(new Blob([new Uint8Array(s.byte)], { type: s.jenis === "png" ? "image/png" : "image/jpeg" })),
});

async function muat() {
  dimuat = true;
  const saatMulai = versi;
  try {
    const hasil: IDBRequest<Simpanan | undefined>[] = [];
    await diBasis((w) => [1, 2, 3].forEach((n) => hasil.push(w.get(n))));
    if (versi !== saatMulai || !hasil.some((h) => h.result)) return;
    ganti(hasil.map((h) => h.result && denganUrl(h.result)));
  } catch {
    // Penyimpanan diblokir: mulai tanpa gambar.
  }
}

/** Digambar ulang supaya arah foto dari HP benar dan ukurannya wajar untuk PDF. */
async function olah(berkas: File): Promise<Simpanan> {
  const asli = await createImageBitmap(berkas);
  const skala = Math.min(SISI_MAKS / Math.max(asli.width, asli.height), 1);
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.max(Math.round(asli.width * skala), 1);
  kanvas.height = Math.max(Math.round(asli.height * skala), 1);
  const g = kanvas.getContext("2d")!;
  // Bagian tembus pandang menjadi putih seperti kertasnya.
  g.fillStyle = "#fff";
  g.fillRect(0, 0, kanvas.width, kanvas.height);
  g.imageSmoothingQuality = "high";
  g.drawImage(asli, 0, 0, kanvas.width, kanvas.height);
  asli.close();
  const jadikan = (tipe: string) =>
    new Promise<Blob>((beres, gagal) =>
      kanvas.toBlob((b) => (b ? beres(b) : gagal(new Error("Gambar gagal diolah."))), tipe, 0.92),
    );
  let hasil = await jadikan(berkas.type === "image/png" ? "image/png" : "image/jpeg");
  if (hasil.type === "image/png" && hasil.size > PNG_MAKS) hasil = await jadikan("image/jpeg");
  return {
    jenis: hasil.type === "image/png" ? "png" : "jpg",
    byte: new Uint8Array(await hasil.arrayBuffer()),
    lebar: kanvas.width,
    tinggi: kanvas.height,
  };
}

const pasang = (n: UrutanJudul, baru: Gambar | undefined) => {
  versi++;
  const lama = kini[n - 1];
  ganti(kini.map((g, i) => (i === n - 1 ? baru : g)));
  if (lama) URL.revokeObjectURL(lama.url);
};

/** Mengembalikan false bila gambarnya terpakai tetapi tidak bisa disimpan di browser ini. */
export async function pasangGambar(n: UrutanJudul, berkas: File): Promise<boolean> {
  const isi = await olah(berkas);
  pasang(n, denganUrl(isi));
  try {
    await diBasis((w) => w.put(isi, n));
    return true;
  } catch {
    return false;
  }
}

export function hapusGambar(n: UrutanJudul) {
  pasang(n, undefined);
  diBasis((w) => w.delete(n)).catch(() => {});
}

export function kosongkanGambar() {
  versi++;
  kini.forEach((g) => g && URL.revokeObjectURL(g.url));
  ganti(KOSONG);
  diBasis((w) => w.clear()).catch(() => {});
}

/** Gambar untuk judul 1 sampai 3. */
export function useGambarKerangka(): Daftar {
  return useSyncExternalStore(
    (f) => {
      pendengar.add(f);
      if (!dimuat) muat();
      return () => pendengar.delete(f);
    },
    () => kini,
    () => KOSONG,
  );
}
