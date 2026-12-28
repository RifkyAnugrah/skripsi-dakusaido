import type { Metadata } from "next";
import { HakCipta } from "@/components/hak-cipta";
import { RingkasanProgres } from "@/components/ringkasan-progres";

export const metadata: Metadata = {
  title: "Progres | Skripsi Dakusaido",
  description: "Ringkasan progres skripsi Anda dan tugas yang perlu dikerjakan berikutnya.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="huruf-lebar mb-8 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Progres skripsi Anda
        </h1>
        <RingkasanProgres />
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
