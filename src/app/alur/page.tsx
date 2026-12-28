import type { Metadata } from "next";
import { AkunProgres } from "@/components/akun-progres";
import { HakCipta } from "@/components/hak-cipta";
import { PetaAlur } from "@/components/peta-alur";

export const metadata: Metadata = {
  title: "Peta | Skripsi Dakusaido",
  description: "Peta tugas skripsi JTIK UNM dari pengajuan judul sampai pengambilan ijazah.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:max-w-322 lg:py-5">
        <div className="relative">
          <div className="mb-6 grid gap-4 lg:mb-4 lg:flex lg:justify-between lg:gap-8">
            <div>
              <h1 className="huruf-judul text-4xl sm:text-5xl lg:text-3xl">Peta skripsi</h1>
              <p className="mt-2 text-pretty lg:mt-1 lg:text-sm">
                Pilih pos, centang tugasnya, kumpulkan bintang. Urutannya bebas, sesuaikan dengan kondisimu.
              </p>
              <p className="mt-2 text-sm text-pretty text-redup lg:mt-0">
                Syarat bisa berubah, cek lagi ke admin jurusan.
              </p>
            </div>
            {/* Di layar lebar letaknya di bawah ringkasan bintang. */}
            <div className="lg:shrink-0 lg:pt-15">
              <AkunProgres ringkas />
            </div>
          </div>
          <PetaAlur />
        </div>
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
