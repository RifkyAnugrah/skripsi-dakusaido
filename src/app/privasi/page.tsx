import type { Metadata } from "next";
import type { ReactNode } from "react";
import { HakCipta } from "@/components/hak-cipta";
import { KepalaHalaman } from "@/components/kepala-halaman";

export const metadata: Metadata = {
  title: "Privasi | Skripsi Dakusaido",
  description: "Data apa yang disimpan Skripsi Dakusaido, di mana, dan cara menghapusnya.",
};

const tautan = "text-tautan underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus";

const BAGIAN: [string, ReactNode][] = [
  [
    "Yang tetap di browsermu",
    "Nama, NIM, judul, nama dosen, gambar kerangka pikir, dan isian lembar lainnya hanya tersimpan di browser yang kamu pakai. PDF juga dibuat di sana. Semua itu tidak dikirim ke server kami, baik kamu masuk dengan Google maupun tidak.",
  ],
  [
    "Tanpa akun",
    "Semua fitur bisa dipakai. Centang progres hanya tersimpan di browser ini.",
  ],
  [
    "Kalau kamu masuk dengan Google",
    "Kami menyimpan nama, email, dan foto profil dari akun Google-mu, serta tugas yang kamu centang dan waktu perubahannya. Gunanya hanya supaya progresmu bisa dibuka di perangkat lain. Data ini disimpan di Supabase, yang juga mencatat data teknis seperti alamat IP. Pengguna lain tidak bisa membukanya.",
  ],
  [
    "Keluar dan menghapus",
    <>
      Saat kamu keluar, salinan centang di browser itu dihapus, sedangkan yang di akun tetap ada. Untuk
      menghapus yang di akun, masuk dengan Google lalu tekan &ldquo;Hapus progres di akun&rdquo; di menu Profil.
      Tombol itu tidak menghapus nama, email, dan foto profilmu. Untuk menghapusnya juga, hubungi
      Admin Dakusaido di Instagram{" "}
      <a
        href="https://www.instagram.com/dakusaido23/"
        target="_blank"
        rel="noopener noreferrer"
        className={tautan}
      >
        @dakusaido23
      </a>
      .
    </>,
  ],
];

export default function Halaman() {
  return (
    <>
      <main className="mx-auto max-w-3xl px-4 pt-4 pb-10 lg:p-8">
        <KepalaHalaman judul="Privasi" ikon="lembar" />
        <div className="grid gap-6">
          {BAGIAN.map(([judul, isi]) => (
            <section key={judul}>
              <h2 className="font-extrabold">{judul}</h2>
              <p className="mt-1 text-sm leading-relaxed text-pretty">{isi}</p>
            </section>
          ))}
        </div>
      </main>
      <HakCipta className="pb-8" />
    </>
  );
}
