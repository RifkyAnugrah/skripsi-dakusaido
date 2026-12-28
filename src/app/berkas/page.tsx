import type { Metadata } from "next";
import Link from "next/link";
import { DaftarBerkas } from "@/components/daftar-berkas";
import { HakCipta } from "@/components/hak-cipta";
import { IkonPanah } from "@/components/ikon";

export const metadata: Metadata = {
  title: "Berkas | Skripsi Dakusaido",
  description: "Unduh formulir dan berkas pelengkap skripsi JTIK UNM.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:max-w-322 lg:py-10">
        <h1 className="huruf-judul text-3xl sm:text-4xl">Berkas pelengkap</h1>
        <p className="mt-3 mb-8 text-pretty text-redup">
          Unduh berkasnya, lalu isi sendiri. Pastikan ke admin jurusan bahwa formatnya masih berlaku.
        </p>
        <DaftarBerkas />
        <section className="mt-8 lg:stiker rounded-2xl bg-biru-muda p-4 sm:p-6">
          <h2 className="text-lg font-bold">Lembar konsultasi dan pengesahan</h2>
          <p className="mt-1 mb-4 text-pretty">
            Lembar ini tidak perlu diunduh kosong. Isi datanya di web ini, lalu simpan hasilnya sebagai PDF.
          </p>
          <Link
            href="/isi"
            className="lg:tombol-3d inline-flex min-h-11 items-center gap-2 rounded-lg bg-biru px-4 text-sm font-bold text-arang hover:bg-biru-tua focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus"
          >
            Isi lembar <IkonPanah />
          </Link>
        </section>
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
