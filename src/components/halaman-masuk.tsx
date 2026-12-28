"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAkun } from "@/lib/progres";
import { LOGIN_TERSEDIA, masuk, NAMA_MASUK, useKeadaan } from "@/lib/sinkron";
import { simpanTujuan, tujuanDariAlamat } from "@/lib/tujuan";
import { TautanTombol, Tombol } from "./tombol";

/** Kembali ke halaman asal, atau ke Beranda bila /masuk dibuka langsung. */
export function TombolKembali() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.push(tujuanDariAlamat() ?? "/")}
      className="absolute top-2 left-2 z-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-semibold text-redup transition-colors hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus sm:top-6 sm:left-6"
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5m7-7-7 7 7 7" />
      </svg>
      Kembali
    </button>
  );
}

/** Isi kartu di /masuk. Login tetap opsional. */
export function HalamanMasuk() {
  const router = useRouter();
  const akun = useAkun();
  const { siap, terputus, sesiHabis, gagalMasuk } = useKeadaan();
  // Ditunggu sampai sesinya selesai diperiksa, supaya yang sesinya berakhir tidak terpental dari sini.
  const sudahMasuk = Boolean(akun) && !sesiHabis && (siap || terputus);
  const [memuat, setMemuat] = useState(false);
  const [gagalBuka, setGagalBuka] = useState(false);

  useEffect(() => {
    if (sudahMasuk) router.replace("/alur");
  }, [sudahMasuk, router]);

  // Kembali dari Google lewat tombol browser: halamannya bisa muncul lagi apa adanya.
  useEffect(() => {
    const segarkan = (e: PageTransitionEvent) => e.persisted && setMemuat(false);
    window.addEventListener("pageshow", segarkan);
    return () => window.removeEventListener("pageshow", segarkan);
  }, []);

  async function saatMasuk() {
    setMemuat(true);
    setGagalBuka(false);
    simpanTujuan();
    if (await masuk()) return;
    setGagalBuka(true);
    setMemuat(false);
  }

  const pesan = !LOGIN_TERSEDIA
    ? `${NAMA_MASUK} belum tersedia di sini.`
    : gagalBuka
      ? "Halaman Google belum bisa dibuka. Periksa internetmu, lalu coba lagi."
      : gagalMasuk && !memuat
        ? "Belum berhasil masuk. Coba lagi."
        : "";

  return (
    <>
      <div role="alert">
        {pesan && (
          <p className="masuk mb-4 rounded-2xl border border-galat/20 bg-galat/10 p-3.5 text-sm font-semibold text-galat">
            {pesan}
          </p>
        )}
      </div>
      <Tombol
        jenis="utama"
        ukuran="lg"
        onClick={saatMasuk}
        disabled={memuat || !LOGIN_TERSEDIA}
        aria-busy={memuat}
        className="w-full px-3!"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white">
          {memuat ? (
            <span className="putar size-5 rounded-full border-3 border-black/15 border-t-black/70" />
          ) : (
            <LogoGoogle />
          )}
        </span>
        {memuat ? "Membuka Google…" : NAMA_MASUK}
      </Tombol>
      <div className="mt-6 grid gap-3 border-t border-garis pt-4">
        <p className="text-center text-xs text-balance text-redup">
          Belum mau masuk? Kamu tetap bisa pakai semua fitur.
        </p>
        <TautanTombol href="/alur" ukuran="md">
          Lanjut tanpa akun
        </TautanTombol>
      </div>
    </>
  );
}

const LogoGoogle = () => (
  <svg aria-hidden viewBox="0 0 48 48" className="size-5">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);
