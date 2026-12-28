import type { Metadata } from "next";
import { AkunProgres } from "@/components/akun-progres";
import { HakCipta } from "@/components/hak-cipta";
import { RingkasanProgres } from "@/components/ringkasan-progres";

export const metadata: Metadata = {
  title: "Progres | Skripsi Dakusaido",
  description: "Ringkasan progres skripsimu dan tugas yang perlu dikerjakan berikutnya.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:max-w-322 lg:py-10">
        <h1 className="huruf-judul mb-6 text-4xl sm:text-5xl">
          Progres skripsimu
        </h1>
        <div className="mb-6">
          <AkunProgres bisaHapus />
        </div>
        <RingkasanProgres />
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
