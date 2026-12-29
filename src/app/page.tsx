import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { IkonPanah } from "@/components/ikon";
import { DaftarMuncul } from "@/components/daftar-muncul";
import { HakCipta } from "@/components/hak-cipta";
import { CuplikanPeta, PanelProgres } from "@/components/pembuka";
import { PilihTahap } from "@/components/pilih-tahap";
import { PeragaanPengisian } from "@/components/peragaan";
import { PeragaanTandaTangan } from "@/components/tanda-tangan";
import { TautanTombol } from "@/components/tombol";
import { CONTOH, samarkanPejabat } from "@/lib/contoh";
import { cariLembar, type KodeLembar } from "@/lib/lembar";
import { siapkanAset } from "@/lib/pdf";
import { susunLembar } from "@/lib/tata-letak";
import { tintaUntuk } from "@/lib/tinta";

const YANG_MENANDATANGANI: [KodeLembar, string][] = [
  ["konsultasi-proposal", "Pembimbing memberi paraf setiap bimbingan, lalu tanda tangan di bawahnya."],
  ["pengesahan-proposal", "Pembimbing I dan II, ketua program studi, dan ketua jurusan, beserta paraf Sekjur dan stempel jurusan."],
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
  ["Simpan PDF", "Tersimpan di HP atau laptopmu."],
  ["Kirim ke WA", "Teruskan ke pembimbing atau teman lewat WhatsApp."],
  ["Cetak", "Langsung ke printer, ukuran A4, skala 100%."],
];

const DaftarKeterangan = ({ isi }: { isi: string[][] }) => (
  <DaftarMuncul
    className="mt-4 grid gap-3"
    isi={isi.map(([judul, keterangan]) => (
      <div key={judul}>
        <p className="font-semibold">{judul}</p>
        {keterangan && <p className="text-sm text-redup">{keterangan}</p>}
      </div>
    ))}
  />
);

export default async function Beranda() {
  const { peragaan, ditandatangani } = await contohLembar();
  return (
    <>
      <main className="mx-auto max-w-336 px-4 pt-5 pb-10 lg:p-8">
        {/* Di layar sempit kedua kolom melebur jadi satu, dan urutannya diatur lewat `order` di panelnya. */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
          <div className="max-lg:contents lg:grid lg:gap-10">
            <div>
              <h1 className="huruf-judul max-w-2xl text-2xl leading-tight text-balance lg:text-[1.75rem]">
                Buat lembar konsultasi dan pengesahan skripsi yang siap cetak
              </h1>
              <TautanTombol href="/isi" jenis="utama" ukuran="md" className="mt-5">
                Buat lembar <IkonPanah />
              </TautanTombol>
            </div>
            <section className="min-w-0">
              <h2 className="font-extrabold">Peta skripsi</h2>
              <div className="mt-3">
                <CuplikanPeta />
              </div>
              <div className="mt-1 -ml-2 text-sm">
                <PilihTahap />
              </div>
            </section>
          </div>
          <PanelProgres />
        </div>

        <div className="mt-8 grid gap-8 border-t border-garis pt-8 md:grid-cols-2 md:gap-10">
          <section>
            <h2 className="font-extrabold">Siapkan dulu</h2>
            <DaftarKeterangan isi={PERSIAPAN} />
          </section>
          <section>
            <h2 className="font-extrabold">Setelah diisi</h2>
            <DaftarKeterangan isi={HASIL} />
            <p className="mt-6 border-t border-garis pt-5 text-sm text-redup">
              Isian lembar tidak dikirim ke server, hanya tersimpan di browser yang kamu pakai. Centang
              progres ikut tersimpan di akun hanya bila kamu masuk dengan Google.
              <Link href="/privasi" className="flex min-h-11 w-fit items-center underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus">
                Baca soal privasi
              </Link>
            </p>
          </section>
        </div>

        <div className="mt-8 border-t border-garis pt-8">
          <PeragaanTandaTangan lembar={ditandatangani}>
            <h2 className="font-extrabold text-balance">
              Setelah dicetak, minta tanda tangan, paraf, dan stempel
            </h2>
          </PeragaanTandaTangan>
          <p className="mt-6 text-sm text-pretty">
            <strong>Minta paraf Sekjur (sekretaris jurusan)?</strong> Silakan bawa hard file
            proposal atau skripsimu (naskah asli sesuai pedoman penulisan skripsi).
          </p>
        </div>

        <div className="mt-8 border-t border-garis pt-8">
          <PeragaanPengisian halaman={peragaan}>
            <h2 className="font-extrabold text-balance">Contoh pengisian</h2>
          </PeragaanPengisian>
        </div>
      </main>

      <HakCipta className="pb-8" />
    </>
  );
}
