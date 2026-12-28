import type { Metadata } from "next";
import { HakCipta } from "@/components/hak-cipta";
import { PesanDosen } from "@/components/pesan-dosen";

export const metadata: Metadata = {
  title: "Pesan ke Dosen | Skripsi Dakusaido",
  description: "Susun pesan WhatsApp yang sopan untuk dosen pembimbing dan penguji.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="huruf-lebar text-3xl font-extrabold tracking-tight sm:text-4xl">Pesan ke dosen</h1>
        <p className="mt-3 mb-8 text-pretty text-redup">
          Pilih keperluannya, lalu buka pesannya di WhatsApp. Data Anda sama dengan yang dipakai di lembar.
        </p>
        <PesanDosen />
        <section className="mt-6 rounded-2xl bg-kartu p-4 sm:p-7">
          <h2 className="huruf-lebar text-xl font-bold">Tips menghubungi dosen</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-pretty">
            <li>Kirim pesan satu kali saja.</li>
            <li>Bila belum dibalas, tunggu sampai besok sebelum mengingatkan.</li>
            <li>Siapkan catatan sebelum bimbingan.</li>
          </ul>
        </section>
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
