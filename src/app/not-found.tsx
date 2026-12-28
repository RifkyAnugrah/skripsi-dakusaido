import { TautanTombol } from "@/components/tombol";

export default function TidakDitemukan() {
  return (
    <main className="relative grid min-h-[70dvh] place-content-center gap-4 px-6 text-center">
      <h1 className="huruf-judul text-2xl sm:text-4xl">Halaman tidak ditemukan</h1>
      <p className="text-redup">Alamatnya mungkin salah ketik. Yuk, kembali ke beranda.</p>
      <TautanTombol href="/" jenis="utama" ukuran="md" className="mx-auto">
        Ke beranda
      </TautanTombol>
    </main>
  );
}
