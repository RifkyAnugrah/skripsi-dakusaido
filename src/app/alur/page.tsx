import type { Metadata } from "next";
import { AlurSkripsi } from "@/components/alur-skripsi";
import { HakCipta } from "@/components/hak-cipta";

export const metadata: Metadata = {
  title: "Alur | Skripsi Dakusaido",
  description: "Daftar tugas skripsi JTIK UNM dari pengajuan judul sampai pengambilan ijazah.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="huruf-lebar text-3xl font-extrabold tracking-tight sm:text-4xl">Alur skripsi</h1>
        <p className="mt-3 text-pretty text-redup">
          Centang tugas yang sudah selesai. Centang tersimpan di browser ini saja.
        </p>
        <p className="mt-5 mb-8 rounded-xl bg-oranye-muda p-4 text-pretty">
          Syarat, biaya, dan tempat pengurusan bisa berubah. Pastikan lagi ke admin jurusan.
        </p>
        <AlurSkripsi />
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
