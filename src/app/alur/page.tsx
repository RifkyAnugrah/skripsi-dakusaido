import type { Metadata } from "next";
import { AkunProgres } from "@/components/akun-progres";
import { HakCipta } from "@/components/hak-cipta";
import { PetaAlur, RingkasPeta } from "@/components/peta-alur";

export const metadata: Metadata = {
  title: "Peta | Skripsi Dakusaido",
  description: "Peta tugas skripsi JTIK UNM dari pengajuan judul sampai pengambilan ijazah.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 lg:max-w-322 lg:py-5">
        <div>
          {/* Di layar lebar judul, login, dan ringkasan bintang sebaris; keterangannya di bawah. */}
          <div className="mb-6 grid gap-4 lg:mb-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-x-8 lg:gap-y-1">
            <div className="lg:contents">
              <h1 className="huruf-judul text-4xl sm:text-5xl lg:text-3xl">Peta skripsi</h1>
              <p className="mt-2 text-pretty lg:col-span-2 lg:row-start-2 lg:mt-0 lg:text-sm">
                Pilih pos, centang tugasnya, kumpulkan bintang. Urutannya bebas, sesuaikan dengan kondisimu.
              </p>
              <p className="mt-2 text-sm text-pretty text-redup lg:col-span-2 lg:row-start-3 lg:-mt-1">
                Syarat bisa berubah, cek lagi ke admin jurusan.
              </p>
            </div>
            <div className="lg:col-start-2 lg:row-start-1 lg:flex lg:items-center lg:justify-end lg:gap-4">
              <AkunProgres ringkas />
              <RingkasPeta />
            </div>
          </div>
          <PetaAlur />
        </div>
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
