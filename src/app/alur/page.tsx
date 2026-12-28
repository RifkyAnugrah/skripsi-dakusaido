import type { Metadata } from "next";
import { HakCipta } from "@/components/hak-cipta";
import { PetaAlur } from "@/components/peta-alur";
import { KartuLanjutkan } from "@/components/ringkasan-progres";

export const metadata: Metadata = {
  title: "Dashboard | Skripsi Dakusaido",
  description: "Peta tugas dan progres skripsi JTIK UNM, dari pengajuan judul sampai pengambilan ijazah.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-360 px-4 pt-4 pb-8 lg:px-8 lg:pt-6">
        <h1 className="sr-only">Dashboard</h1>
        <KartuLanjutkan />
        <PetaAlur />
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
