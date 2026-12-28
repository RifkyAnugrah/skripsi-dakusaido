import type { Metadata } from "next";
import { HakCipta } from "@/components/hak-cipta";
import { Kartu } from "@/components/kartu";
import { PesanDosen } from "@/components/pesan-dosen";

export const metadata: Metadata = {
  title: "Pesan ke Dosen | Skripsi Dakusaido",
  description: "Susun pesan WhatsApp yang sopan untuk dosen pembimbing dan penguji.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-264 px-4 pt-4 pb-10 lg:p-8">
        <h1 className="huruf-judul text-[1.375rem] leading-tight sm:text-[1.625rem]">Pesan ke dosen</h1>
        <p className="mt-1 mb-5 text-sm text-pretty text-redup">Pilih keperluannya, lalu buka di WhatsApp.</p>
        <PesanDosen />
        <Kartu className="mt-5 p-4 sm:p-6">
          <h2 className="huruf-judul text-lg">Tips menghubungi dosen</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-pretty">
            <li>Kirim pesan satu kali saja.</li>
            <li>Bila belum dibalas, tunggu sampai besok sebelum mengingatkan.</li>
            <li>Siapkan catatan sebelum bimbingan.</li>
          </ul>
        </Kartu>
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
