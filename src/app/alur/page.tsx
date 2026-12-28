import type { Metadata } from "next";
import { HakCipta } from "@/components/hak-cipta";
import { Beranda } from "@/components/menu";
import { PetaAlur } from "@/components/peta-alur";
import { SimpanProgres } from "@/components/profil";
import { RingkasanHp, RingkasanSamping } from "@/components/ringkasan-progres";

export const metadata: Metadata = {
  title: "Dashboard | Skripsi Dakusaido",
  description: "Peta tugas dan progres skripsi JTIK UNM, dari pengajuan judul sampai pengambilan ijazah.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto flex max-w-264 gap-8 px-4 pt-3 pb-8 lg:p-8 xl:gap-12">
        <div className="mx-auto w-full max-w-2xl min-w-0 flex-1">
          <div className="mb-4 flex min-h-12 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="shrink-0 max-[24rem]:hidden lg:hidden">
                <Beranda />
              </div>
              <h1 className="huruf-judul text-[1.375rem] leading-tight sm:text-[1.625rem]">Dashboard</h1>
            </div>
            <SimpanProgres />
          </div>
          <RingkasanHp />
          <PetaAlur />
          <p className="mt-4 text-center text-xs text-balance text-redup">
            Urutannya bebas. Syarat bisa berubah, cek lagi ke admin jurusan.
          </p>
        </div>
        <RingkasanSamping />
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
