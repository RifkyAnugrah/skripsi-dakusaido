import type { Metadata } from "next";
import { HakCipta } from "@/components/hak-cipta";
import { PetaAlur } from "@/components/peta-alur";
import { ambilLibur } from "@/lib/libur";

export const metadata: Metadata = {
  title: "Peta | Skripsi Dakusaido",
  description: "Peta tugas dan progres skripsi JTIK UNM, dari pengajuan judul sampai pengambilan ijazah.",
};

export default async function Halaman() {
  const libur = await ambilLibur();
  return (
    <>
      <main className="mx-auto max-w-360 px-4 pt-4 pb-8 lg:px-8 lg:pt-6">
        <h1 className="sr-only">Peta</h1>
        <PetaAlur libur={libur} />
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
