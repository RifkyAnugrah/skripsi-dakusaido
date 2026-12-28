import type { Metadata } from "next";
import { DaftarBerkas } from "@/components/daftar-berkas";
import { HakCipta } from "@/components/hak-cipta";
import { IkonPanah } from "@/components/ikon";
import { Kartu } from "@/components/kartu";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { TautanTombol } from "@/components/tombol";

export const metadata: Metadata = {
  title: "Berkas | Skripsi Dakusaido",
  description: "Unduh formulir dan berkas pelengkap skripsi JTIK UNM.",
};

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-10 lg:p-8">
        <KepalaHalaman judul="Berkas pelengkap" ikon="map">
          Pastikan ke admin jurusan bahwa formatnya masih berlaku.
        </KepalaHalaman>
        <DaftarBerkas />
        <Kartu className="mt-5 p-4 sm:p-6">
          <h2 className="font-extrabold">Lembar konsultasi dan pengesahan</h2>
          <p className="mt-1 mb-4 text-sm text-pretty text-redup">
            Isi datanya di web ini, lalu simpan hasilnya sebagai PDF.
          </p>
          <TautanTombol href="/isi">
            Isi lembar <IkonPanah />
          </TautanTombol>
        </Kartu>
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
