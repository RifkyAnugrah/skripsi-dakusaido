import type { Metadata } from "next";
import { HakCipta } from "@/components/hak-cipta";
import { KabarLibur } from "@/components/kabar-libur";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { PesanDosen } from "@/components/pesan-dosen";
import { ambilLibur } from "@/lib/libur";

export const metadata: Metadata = {
  title: "Pesan ke Dosen | Skripsi Dakusaido",
  description: "Susun pesan WhatsApp yang sopan untuk dosen pembimbing dan penguji.",
};

export default async function Halaman() {
  const libur = await ambilLibur();
  return (
    <>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-10 lg:p-8">
        <KepalaHalaman judul="Pesan ke dosen" ikon="kalender" />
        <KabarLibur libur={libur} className="mb-6" />
        <PesanDosen />
        <section className="mt-8 border-t border-garis pt-6">
          <h2 className="font-extrabold">Tips menghubungi dosen</h2>
          <ul className="mt-2 list-disc text-sm space-y-1 pl-5 text-pretty">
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
