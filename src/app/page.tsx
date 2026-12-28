import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { CSSProperties } from "react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { IkonCetak, IkonWa } from "@/components/ikon";
import { IkonGoyang } from "@/components/ikon-goyang";
import { HakCipta } from "@/components/hak-cipta";
import { IkonPosPeta } from "@/components/ikon-peta";
import { LogoGabungan } from "@/components/logo";
import { RodaProgres } from "@/components/roda-progres";
import { CuplikanPeta, TombolMulai } from "@/components/pembuka";
import { PilihTahap } from "@/components/pilih-tahap";
import { PeragaanPengisian } from "@/components/peragaan";
import { PeragaanTandaTangan } from "@/components/tanda-tangan";
import { CONTOH, samarkanPejabat } from "@/lib/contoh";
import { cariLembar, type KodeLembar } from "@/lib/lembar";
import { siapkanAset } from "@/lib/pdf";
import { susunLembar } from "@/lib/tata-letak";
import { tintaUntuk } from "@/lib/tinta";

const YANG_MENANDATANGANI: [KodeLembar, string][] = [
  ["konsultasi-proposal", "Pembimbing memberi paraf setiap bimbingan, lalu tanda tangan di bawahnya."],
  ["pengesahan-proposal", "Pembimbing I dan II, koordinator prodi, dan ketua jurusan, beserta paraf Sekjur dan stempel jurusan."],
  ["rekap-proposal", "Tiap penguji menulis saran perbaikan untuk setiap bab."],
  ["revisi-proposal", "Sama seperti pengesahan, ditambah tanda tangan Penguji I dan II."],
];

/** Contoh lembar digambar saat build, dari tata letak yang sama dengan PDF-nya. */
async function contohLembar() {
  "use cache";
  cacheLife("max");
  const berkas = (nama: string) =>
    new Uint8Array(readFileSync(join(process.cwd(), "public", nama)));
  const { ukur } = siapkanAset(
    berkas("fonts/Tinos-Regular.ttf"),
    berkas("fonts/Tinos-Bold.ttf"),
    berkas("logo-unm.jpg"),
  );
  const gambar = (kode: KodeLembar) => {
    const lembar = cariLembar(kode)!;
    const halaman = samarkanPejabat(susunLembar(lembar, CONTOH, ukur)[0]);
    return { kode, label: lembar.label, halaman, tinta: tintaUntuk(lembar, halaman) };
  };
  return {
    peragaan: gambar("konsultasi-proposal").halaman,
    ditandatangani: YANG_MENANDATANGANI.map(([kode, keterangan]) => ({
      ...gambar(kode),
      keterangan,
    })),
  };
}

const PERSIAPAN = [
  ["Nama, NIM, dan program studi", ""],
  ["Judul penelitian", "Persis seperti yang disetujui pembimbing."],
  ["Nama dan NIP Pembimbing I dan II", "Dosen JTIK cukup dicari di daftar, NIP-nya terisi sendiri."],
  ["Nama dan NIP Penguji I dan II", "Untuk lembar rekap saran dan pengesahan revisi."],
  ["Nama dan NIP validator", "Untuk lembar validasi, dua dosen tiap validasi."],
  ["Tanggal", "Hanya untuk lembar pengesahan dan validasi."],
  ["Hard file proposal atau skripsi", "Naskah asli sesuai pedoman penulisan skripsi, dibawa saat meminta paraf Sekjur."],
];

const HASIL = [
  { ikon: <IkonGoyang nama="unduh" ukuran={20} />, judul: "Simpan PDF", isi: "Tersimpan di HP atau laptopmu." },
  { ikon: <IkonWa />, judul: "Kirim ke WA", isi: "Teruskan ke pembimbing atau teman lewat WhatsApp." },
  { ikon: <IkonCetak />, judul: "Cetak", isi: "Langsung ke printer, ukuran A4, skala 100%." },
];

/** Roda buku di kiri, dan roda toga yang mengait dengan roda lembar di kanan. */
const TigaRoda = () => (
  <>
    <div aria-hidden className="roda-kait roda-beranda roda-naik [--x:calc(100%-40px)]! lg:[--x:88%]!">
      <RodaProgres
        gigi={16}
        sudut={0}
        ikon={<IkonGoyang nama="buku" gaya="duotone" className="*:size-full" />}
        className="[--ikon:1.5rem] lg:[--ikon:3.25rem]"
        style={{ "--mulai": "-90deg" } as CSSProperties}
      />
    </div>
    <div aria-hidden className="roda-kait roda-beranda roda-naik" style={{ "--jumlah-gigi": 22 } as CSSProperties}>
      <RodaProgres
        gigi={13}
        sudut={0}
        ikon={<IkonPosPeta nama="toga" aktif />}
        className="[--ikon:1.25rem] lg:[--ikon:2.75rem]"
        style={{ "--mulai": `${(-6 * 360) / 13}deg` } as CSSProperties}
      />
      <RodaProgres
        gigi={9}
        sudut={180 + 20}
        jariJari={3}
        ikon={<IkonGoyang nama="lembar" gaya="duotone" className="*:size-full" />}
        className="[--ikon:0.875rem] lg:[--ikon:1.875rem]"
        style={{ "--mulai": `${(6 * 360) / 9}deg` } as CSSProperties}
      />
    </div>
  </>
);

export default async function Beranda() {
  const { peragaan, ditandatangani } = await contohLembar();
  return (
    <>
      <header className="relative isolate overflow-hidden px-4 pt-6 pb-8 text-center lg:px-8 lg:pt-10">
        <TigaRoda />
        <LogoGabungan className="w-56 max-[22.5rem]:w-40 sm:w-80" />
        <h1 className="huruf-judul masuk mx-auto mt-4 max-w-4xl text-[1.75rem] leading-tight text-balance">
          Skripsimu mulai dari sini
        </h1>
        <p className="masuk mx-auto mt-4 max-w-xl text-balance text-redup">
          Ikuti petanya satu per satu, dari cari judul sampai ambil ijazah. Berkasnya muncul saat
          kamu butuh.
        </p>
        <div className="masuk mt-6 grid justify-items-center gap-3">
          <TombolMulai />
          <PilihTahap />
        </div>
        <div className="masuk mt-6">
          <CuplikanPeta />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 lg:p-8">
        <h2 className="huruf-judul mb-6 text-balance text-[1.75rem] leading-tight">
          Berkas dibuatkan saat kamu membutuhkannya
        </h2>
        <PeragaanPengisian halaman={peragaan}>
          <h3 className="font-extrabold text-balance">
            Isi formulir, lembarnya langsung terisi
          </h3>
          <p className="mt-1 text-sm text-pretty text-redup">
            Ketik datamu, lalu pilih dosen dari daftar. NIP-nya ikut terisi, dan yang tampil di
            layar sama dengan yang tercetak.
          </p>
        </PeragaanPengisian>

        <div className="mt-16 sm:mt-24">
          <PeragaanTandaTangan lembar={ditandatangani}>
            <h3 className="font-extrabold text-balance">
              Setelah dicetak, minta tanda tangan, paraf, dan stempel
            </h3>
            <p className="mt-1 text-sm text-pretty text-redup">
              Semuanya dibubuhkan langsung di kertas, bukan dibuat oleh sistem ini.
            </p>
          </PeragaanTandaTangan>
          <p className="mt-8 text-sm text-pretty">
            <strong>Minta paraf Sekjur (sekretaris jurusan)?</strong> Silahkan bawa hard file
            proposal atau skripsimu (naskah asli sesuai pedoman penulisan skripsi).
          </p>
        </div>

        <div className="mt-16 grid gap-10 border-t border-garis pt-10 sm:mt-20 md:grid-cols-2">
          <section>
            <h2 className="font-extrabold">Siapkan dulu</h2>
            <ul className="mt-5 grid gap-4">
              {PERSIAPAN.map(([judul, isi]) => (
                <li key={judul}>
                  <p className="font-extrabold">{judul}</p>
                  {isi && <p className="text-sm text-redup">{isi}</p>}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-extrabold">Setelah diisi</h2>
            <ul className="mt-5 grid gap-5">
              {HASIL.map((h) => (
                <li key={h.judul} className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-garis-tegas">
                    {h.ikon}
                  </span>
                  <div>
                    <p className="font-extrabold">{h.judul}</p>
                    <p className="text-sm text-redup">{h.isi}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-garis pt-5 text-sm text-redup">
              Isian lembar tidak dikirim ke server, hanya tersimpan di browser yang kamu pakai. Centang
              progres ikut tersimpan di akun hanya bila kamu login.
              <Link href="/privasi" className="flex min-h-11 w-fit items-center underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus">
                Baca soal privasi
              </Link>
            </p>
          </section>
        </div>
      </main>

      <HakCipta className="pb-8" />
    </>
  );
}
