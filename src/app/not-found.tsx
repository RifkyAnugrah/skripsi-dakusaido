import Link from "next/link";

export default function TidakDitemukan() {
  return (
    <main className="relative grid min-h-dvh place-content-center gap-4 bg-kepala px-6 text-center">
      <h1 className="huruf-judul text-4xl">Halaman tidak ditemukan</h1>
      <p className="font-medium">Alamatnya mungkin salah ketik. Yuk, kembali ke beranda.</p>
      <Link
        href="/"
        className="tombol-3d mx-auto rounded-xl bg-emas px-6 py-3 font-bold text-arang focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta"
      >
        Ke beranda
      </Link>
    </main>
  );
}
