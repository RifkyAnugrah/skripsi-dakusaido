import type { Metadata } from "next";
import { Suspense } from "react";
import { HakCipta } from "@/components/hak-cipta";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { PenyusunFormat } from "@/components/penyusun-format";

export const metadata: Metadata = {
  title: "Format proposal & skripsi | Skripsi Dakusaido",
  description: "Unduh kerangka Word proposal dan skripsi sesuai Panduan Tugas Akhir UNM 2025.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-10 lg:p-8">
        <KepalaHalaman judul="Format proposal & skripsi" ikon="buku">
          Pilih jenis penelitian, atur judul bab dan subbabnya, lalu unduh Word sesuai Panduan Tugas Akhir UNM 2025.
          Isinya kamu tulis sendiri di Word.
        </KepalaHalaman>
        <Suspense fallback={<div className="h-dvh" />}>
          <PenyusunFormat />
        </Suspense>
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
