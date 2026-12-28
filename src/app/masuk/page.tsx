import type { Metadata } from "next";
import Link from "next/link";
import { HalamanMasuk, TombolKembali } from "@/components/halaman-masuk";
import { LogoGabungan } from "@/components/logo";

export const metadata: Metadata = {
  title: "Masuk | Skripsi Dakusaido",
  description: "Masuk dengan Google supaya progres skripsimu bisa dibuka di HP dan laptop.",
};

export default function Halaman() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 pt-16 pb-6 sm:p-6">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="cahaya-masuk absolute top-1/4 left-1/2 size-[500px] -translate-x-1/2 rounded-full opacity-20 max-sm:hidden" />
        <div className="cahaya-masuk absolute bottom-0 left-1/4 size-[350px] rounded-full opacity-10 max-sm:hidden" />
        <div className="latar-masuk absolute inset-0" />
      </div>

      <TombolKembali />

      <div className="relative w-full max-w-md">
        <LogoGabungan className="mb-2 w-36 sm:mb-4 sm:w-44" />
        <div className="masuk mb-4 text-center [animation-delay:0.15s] sm:mb-6">
          <h1 className="huruf-judul mb-1.5 text-2xl leading-tight sm:text-4xl">Masuk ke Akunmu</h1>
          <p className="text-sm leading-relaxed text-balance text-redup">
            Simpan progres skripsimu supaya bisa dibuka di HP dan laptop.
          </p>
        </div>
        <div className="masuk rounded-3xl border border-garis bg-kartu/95 p-5 shadow-2xl [animation-delay:0.3s] sm:p-8 sm:backdrop-blur-sm">
          <HalamanMasuk />
        </div>
        <Link
          href="/privasi"
          className="mx-auto mt-3 flex min-h-11 w-fit items-center px-3 text-sm font-semibold text-tautan underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus"
        >
          Privasi
        </Link>
      </div>
    </main>
  );
}
