import type { SupabaseClient, User } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import {
  aturPengirim,
  bacaAkun,
  bacaTertunda,
  lepaskanAkun,
  terapkanDariAkun,
  useAdaTertunda,
  type Akun,
  type Perubahan,
} from "./progres";

const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KUNCI_PUBLIK = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
/** Tanpa pengaturan Supabase, web tetap berjalan tanpa login. */
export const LOGIN_TERSEDIA = Boolean(URL_SUPABASE && KUNCI_PUBLIK);

const KUNCI_SESI = "sesi-skripsi-dakusaido";
const JEDA_KIRIM = 600;
const JEDA_ULANG = 15_000;
const BATAS_TUNGGU = 15_000;
const LAMA_KABAR = 4000;

type Keadaan = {
  /** Pengiriman terakhir gagal atau perangkat sedang tidak terhubung. */
  terputus: boolean;
  /** Isi akun sudah pernah diambil sejak halaman dibuka. */
  siap: boolean;
  /** Harus login lagi sebelum bisa mengirim. */
  sesiHabis: boolean;
  /** Baru kembali dari Google dan belum selesai menyatukan centang. */
  sedangMasuk: boolean;
  gagalMasuk: boolean;
  /** Baru saja masuk dan progresnya sudah tersimpan; padam sendiri. */
  baruMasuk: boolean;
};
const AWAL: Keadaan = { terputus: false, siap: false, sesiHabis: false, sedangMasuk: false, gagalMasuk: false, baruMasuk: false };
let keadaan = AWAL;
const pendengar = new Set<() => void>();

function aturKeadaan(sebagian: Partial<Keadaan>) {
  keadaan = { ...keadaan, ...sebagian };
  pendengar.forEach((f) => f());
}

export const useKeadaan = () =>
  useSyncExternalStore(
    (f) => {
      pendengar.add(f);
      return () => pendengar.delete(f);
    },
    () => keadaan,
    () => AWAL,
  );

export type Status = "Tersimpan" | "Menyimpan" | "Belum tersambung";

export function useStatus(): Status {
  const { terputus, siap, sesiHabis } = useKeadaan();
  const adaTertunda = useAdaTertunda();
  if (terputus || sesiHabis) return "Belum tersambung";
  return adaTertunda || !siap ? "Menyimpan" : "Tersimpan";
}

/** Pustaka Supabase baru diunduh saat dibutuhkan, jadi pengunjung tanpa login tidak terbebani. */
let klien: Promise<SupabaseClient> | undefined;
function ambilKlien() {
  klien ??= import("@supabase/supabase-js")
    .then(({ createClient }) => {
      const baru = createClient(URL_SUPABASE!, KUNCI_PUBLIK!, {
        auth: { flowType: "pkce", storageKey: KUNCI_SESI },
      });
      baru.auth.onAuthStateChange((kejadian) => {
        // Termasuk login atau keluar dari tab lain.
        if (kejadian === "SIGNED_IN" || kejadian === "SIGNED_OUT") mintaSinkron();
      });
      return baru;
    })
    .catch((e) => {
      klien = undefined;
      throw e;
    });
  return klien;
}

/** Satu pekerjaan pada satu waktu, juga antartab bila browsernya mendukung. */
let antrean: Promise<unknown> = Promise.resolve();
function bergiliran<T>(kerja: () => Promise<T>): Promise<T> {
  if (navigator.locks) return navigator.locks.request("progres-akun", kerja) as Promise<T>;
  const hasil = antrean.then(kerja);
  antrean = hasil.catch(() => {});
  return hasil;
}

function akunDari({ id, user_metadata: m }: User): Akun {
  const teks = (...isi: unknown[]) => isi.find((x): x is string => typeof x === "string" && x !== "") ?? "";
  return { id, nama: teks(m.full_name, m.name) || "Akunmu", foto: teks(m.avatar_url, m.picture) };
}

/** Mengirim yang tertunda, lalu mengambil isi akun. Melempar galat bila tidak tersambung. */
async function kirimDanAmbil() {
  const sb = await ambilKlien();
  // Dibatasi supaya perubahan yang terus-menerus tidak menahan giliran tab lain.
  for (let putaran = 0; putaran < 5; putaran++) {
    const { data, error } = await sb.auth.getSession();
    if (!data.session) {
      // Refresh yang gagal karena jaringan bukan berarti sesinya habis.
      if (error?.name === "AuthRetryableFetchError") throw error;
      aturKeadaan({ sesiHabis: Boolean(bacaAkun()) });
      return;
    }
    const akun = akunDari(data.session.user);
    const terkirim = bacaTertunda(akun.id);
    const baris = Object.entries(terkirim).map(([id, t]) => ({
      user_id: akun.id,
      id_tugas: id,
      selesai: t.selesai,
      diubah_pada: new Date(t.waktu).toISOString(),
    }));
    if (baris.length > 0) {
      await sb
        .from("progres")
        .upsert(baris, { onConflict: "user_id,id_tugas" })
        .abortSignal(AbortSignal.timeout(BATAS_TUNGGU))
        .throwOnError();
    }
    const { data: isi } = await sb
      .from("progres")
      .select("id_tugas, selesai, diubah_pada")
      .eq("user_id", akun.id)
      .abortSignal(AbortSignal.timeout(BATAS_TUNGGU))
      .throwOnError();
    const isiAkun = new Map<string, Perubahan>(
      isi.map((b) => [b.id_tugas, { selesai: b.selesai, waktu: Date.parse(b.diubah_pada) }]),
    );
    terapkanDariAkun(akun, isiAkun, terkirim);
    aturKeadaan({ sesiHabis: false });
    if (Object.keys(bacaTertunda(akun.id)).length === 0) return;
  }
}

let pengatur: ReturnType<typeof setTimeout> | undefined;
function mintaSinkron(jeda = 0) {
  clearTimeout(pengatur);
  pengatur = setTimeout(sinkronkan, jeda);
}

async function sinkronkan() {
  try {
    await bergiliran(kirimDanAmbil);
    aturKeadaan({ terputus: false, siap: true });
    const akun = bacaAkun();
    if (akun && !keadaan.sesiHabis && Object.keys(bacaTertunda(akun.id)).length > 0) mintaSinkron(JEDA_KIRIM);
  } catch {
    aturKeadaan({ terputus: true });
    mintaSinkron(JEDA_ULANG);
  }
}

function adaSesi() {
  try {
    return localStorage.getItem(KUNCI_SESI) !== null;
  } catch {
    return false;
  }
}

/** Dipanggil sekali dari kerangka halaman. */
export function mulaiSinkron() {
  if (!LOGIN_TERSEDIA) return;
  aturPengirim(() => mintaSinkron(JEDA_KIRIM));

  const perlu = () => bacaAkun() !== undefined || adaSesi();
  const saatKembali = () => {
    if (document.visibilityState === "visible" && perlu()) mintaSinkron();
  };
  const saatTersambung = () => {
    if (perlu()) mintaSinkron();
  };
  const saatTerputus = () => aturKeadaan({ terputus: true });
  document.addEventListener("visibilitychange", saatKembali);
  window.addEventListener("online", saatTersambung);
  window.addEventListener("offline", saatTerputus);

  const alamat = new URL(window.location.href);
  const kembaliDariGoogle =
    ["/alur", "/progres"].includes(alamat.pathname) &&
    (alamat.searchParams.has("code") || alamat.searchParams.has("error"));
  if (kembaliDariGoogle) void selesaikanMasuk();
  else if (perlu()) mintaSinkron();

  return () => {
    clearTimeout(pengatur);
    document.removeEventListener("visibilitychange", saatKembali);
    window.removeEventListener("online", saatTersambung);
    window.removeEventListener("offline", saatTerputus);
  };
}

async function selesaikanMasuk() {
  aturKeadaan({ sedangMasuk: true });
  let berhasil = false;
  try {
    // getSession menunggu kode dari Google ditukar dulu menjadi sesi.
    const { data } = await (await ambilKlien()).auth.getSession();
    berhasil = data.session !== null;
  } catch {
    // Pustaka gagal diunduh; ditangani sebagai gagal masuk.
  }
  const alamat = new URL(window.location.href);
  for (const k of ["code", "error", "error_code", "error_description"]) alamat.searchParams.delete(k);
  if (alamat.hash.includes("error=")) alamat.hash = "";
  window.history.replaceState(window.history.state, "", alamat);
  if (berhasil) await sinkronkan();
  aturKeadaan({ sedangMasuk: false, gagalMasuk: !berhasil, baruMasuk: berhasil && keadaan.siap && !keadaan.terputus });
  setTimeout(() => aturKeadaan({ baruMasuk: false }), LAMA_KABAR);
}

/** Nama tombol masuk di semua halaman. */
export const NAMA_MASUK = "Masuk dengan Google";

/** Membuka halaman login Google. Salah bila gagal. */
export async function masuk(): Promise<boolean> {
  aturKeadaan({ gagalMasuk: false });
  try {
    const { error } = await (await ambilKlien()).auth.signInWithOAuth({
      provider: "google",
      options: {
        // Tombolnya di /masuk, tetapi alamat kembalinya tetap yang sudah terdaftar.
        redirectTo: `${window.location.origin}/alur`,
        // Di komputer bersama, akunnya harus selalu dipilih sendiri.
        queryParams: { prompt: "select_account" },
      },
    });
    return !error;
  } catch {
    return false;
  }
}

const adaYangTertunda = () => {
  const akun = bacaAkun();
  return akun !== undefined && Object.keys(bacaTertunda(akun.id)).length > 0;
};

/** Keluar hanya bila semua perubahan sudah terkirim, lalu menghapus salinannya di browser ini. */
export async function keluar(): Promise<boolean> {
  try {
    return await bergiliran(async () => {
      if (adaYangTertunda()) await kirimDanAmbil();
      if (adaYangTertunda()) return false;
      lepaskanAkun(false);
      await akhiriSesi();
      return true;
    });
  } catch {
    aturKeadaan({ terputus: true });
    return false;
  }
}

/** Menghapus progres di akun lalu keluar. Centang di browser ini tetap ada. */
export async function hapusProgresAkun(): Promise<boolean> {
  try {
    return await bergiliran(async () => {
      const sb = await ambilKlien();
      const { data } = await sb.auth.getSession();
      const akun = bacaAkun();
      if (!data.session || data.session.user.id !== akun?.id) return false;
      await sb
        .from("progres")
        .delete()
        .eq("user_id", akun.id)
        .abortSignal(AbortSignal.timeout(BATAS_TUNGGU))
        .throwOnError();
      // Kalau tetap login, centang di browser ini akan terkirim lagi ke akun.
      lepaskanAkun(true);
      await akhiriSesi();
      return true;
    });
  } catch {
    return false;
  }
}

/** Hanya di browser ini; perangkat lain tetap login. */
async function akhiriSesi() {
  clearTimeout(pengatur);
  try {
    // Sesi di browser dihapus lebih dulu, jadi galat jaringan di sini tidak membatalkan keluar.
    await (await ambilKlien()).auth.signOut({ scope: "local" });
  } catch {
    localStorage.removeItem(KUNCI_SESI);
  }
  aturKeadaan({ ...AWAL });
}
