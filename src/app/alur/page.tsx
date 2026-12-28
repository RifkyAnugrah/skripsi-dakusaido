import type { Metadata } from "next";
import { HakCipta } from "@/components/hak-cipta";
import { PetaAlur } from "@/components/peta-alur";

export const metadata: Metadata = {
  title: "Peta | Skripsi Dakusaido",
  description: "Peta tugas skripsi JTIK UNM dari pengajuan judul sampai pengambilan ijazah.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="huruf-judul text-4xl sm:text-5xl">Peta skripsi</h1>
        <p className="mt-2 text-pretty">
          Pilih pos, centang tugasnya, kumpulkan bintang. Urutannya bebas, sesuaikan dengan kondisimu.
        </p>
        <p className="mt-2 mb-6 text-sm text-pretty text-redup">
          Syarat bisa berubah, cek lagi ke admin jurusan. Centang tersimpan di browser ini saja.
        </p>
        <PetaAlur />
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
