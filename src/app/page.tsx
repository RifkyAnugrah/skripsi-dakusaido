import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { DeretanRujukan, KapanSaja, KartuFitur, type Fitur } from "@/components/fitur";
import {
  GambarCara,
  GambarDenah,
  GambarFormat,
  GambarKalender,
  GambarLembar,
  GambarPesan,
  GambarPeta,
  GambarSimpan as GambarTersimpan,
} from "@/components/gambar-fitur";
import { GambarCetak, GambarSimpan, GambarWa } from "@/components/gambar-hasil";
import { GambarNaskah } from "@/components/gambar-naskah";
import { HakCipta } from "@/components/hak-cipta";
import { IkonPanah } from "@/components/ikon";
import { IkonMenuUtama, IkonPosPeta } from "@/components/ikon-peta";
import { Intro } from "@/components/intro";
import { MesinLembar } from "@/components/mesin-lembar";
import { PanggungBeranda, SaatTerlihat } from "@/components/panggung-beranda";
import { CuplikanPeta, LangkahBerikut } from "@/components/pembuka";
import { PeragaanPengisian } from "@/components/peragaan";
import { PilihTahap } from "@/components/pilih-tahap";
import { KartuHasil } from "@/components/setelah-diisi";
import { SiapkanDulu, type Bekal, type LembarBekal } from "@/components/siapkan-dulu";
import { PeragaanTandaTangan } from "@/components/tanda-tangan";
import { TautanTombol } from "@/components/tombol";
import { susunAdegan } from "@/lib/adegan-tinta";
import { DUNIA, SEMUA_TUGAS } from "@/lib/alur";
import { bidikKotak } from "@/lib/bidik";
import { CONTOH_LENGKAP, samarkanPejabat } from "@/lib/contoh";
import type { Kolom } from "@/lib/data";
import { SEMUA_JENIS } from "@/lib/format-skripsi";
import { cariLembar, SEMUA_LEMBAR, type KodeLembar } from "@/lib/lembar";
import { siapkanAset } from "@/lib/pdf";
import { JENIS_PESAN } from "@/lib/pesan";
import { RUJUKAN } from "@/lib/rujukan";
import { susunLembar } from "@/lib/tata-letak";
import { tintaUntuk } from "@/lib/tinta";

/** Angkanya dihitung dari isi web, jadi ikut berubah bila tugas, lembar, atau animasinya bertambah. */
const JUMLAH_ANIMASI = new Set(SEMUA_TUGAS.flatMap((t) => [t.peragaan, t.contohBerkas]).filter(Boolean)).size;

const FITUR: Fitur[] = [
  {
    href: "/alur",
    gambar: <GambarPeta />,
    judul: "Peta skripsi",
    keterangan: `${SEMUA_TUGAS.length} tugas berurutan dalam ${DUNIA.length} tahap, tinggal dicentang.`,
  },
  {
    href: "/isi",
    gambar: <GambarLembar />,
    judul: "Lembar siap cetak",
    keterangan: `${SEMUA_LEMBAR.length} lembar jadi PDF A4. Datamu cukup diisi sekali.`,
  },
  {
    href: "/format",
    gambar: <GambarFormat />,
    judul: "Format Word per bab",
    keterangan: `Kerangka proposal dan skripsi untuk ${SEMUA_JENIS.length} jenis penelitian.`,
  },
  {
    href: "/alur",
    gambar: <GambarCara />,
    judul: "Cara mengurus berkas",
    keterangan: `${JUMLAH_ANIMASI} animasi langkah demi langkah, dari SIMPEL, SIAKAD, sampai MY SAMS.`,
  },
  {
    href: "/alur",
    gambar: <GambarDenah />,
    judul: "Denah jurusan",
    keterangan: "Rute ke ruang dosen, admin prodi, Sekjur, dan ketua jurusan.",
  },
  {
    href: "/alur",
    gambar: <GambarKalender />,
    judul: "Kalender dan target lulus",
    keterangan: "Hari yang bisa dipakai bimbingan, libur kampus, dan sisa waktu tiap tahap.",
  },
  {
    href: "/pesan",
    gambar: <GambarPesan />,
    judul: "Pesan ke dosen",
    keterangan: `${JENIS_PESAN.length} jenis pesan WhatsApp yang sopan, tinggal kirim.`,
  },
  {
    href: "/masuk",
    gambar: <GambarTersimpan />,
    judul: "Progres di HP dan laptop",
    keterangan: "Masuk dengan Google kalau mau centangmu ikut di perangkat lain.",
  },
];

const YANG_MENANDATANGANI: [KodeLembar, string][] = [
  ["konsultasi-proposal", "Pembimbing memberi paraf setiap bimbingan, lalu tanda tangan di bawahnya."],
  ["pengesahan-proposal", "Pembimbing I dan II, ketua program studi, dan ketua jurusan, beserta paraf Sekjur dan stempel jurusan."],
  ["rekap-proposal", "Tiap penguji menulis saran perbaikan untuk setiap bab."],
  ["revisi-proposal", "Sama seperti pengesahan, ditambah tanda tangan Penguji I dan II."],
];

const PERSIAPAN: (Omit<Bekal, "letak"> & { di?: { kode: KodeLembar; kolom: Kolom[]; lebar: number } })[] = [
  {
    ikon: <IkonMenuUtama nama="profil" aktif={false} ukuran={20} />,
    judul: "Nama, NIM, dan program studi",
    keterangan: "Tercetak di bagian atas semua lembar.",
    di: { kode: "konsultasi-proposal", kolom: ["nama", "nim", "prodi"], lebar: 470 },
  },
  {
    ikon: <IkonPosPeta nama="pensil" />,
    judul: "Judul penelitian",
    keterangan: "Persis seperti yang disetujui pembimbing.",
    di: { kode: "konsultasi-proposal", kolom: ["judul"], lebar: 545 },
  },
  {
    ikon: <IkonPosPeta nama="obrolan" />,
    judul: "Nama dan NIP Pembimbing I dan II",
    keterangan: "Dosen JTIK cukup dicari di daftar, NIP-nya terisi sendiri.",
    di: { kode: "pengesahan-proposal", kolom: ["pembimbing1Nama", "pembimbing1Nip", "pembimbing2Nama", "pembimbing2Nip"], lebar: 0 },
  },
  {
    ikon: <IkonPosPeta nama="telusur" />,
    judul: "Nama dan NIP Penguji I dan II",
    keterangan: "Untuk lembar rekap saran dan pengesahan revisi.",
    di: { kode: "rekap-proposal", kolom: ["penguji1Nama"], lebar: 440 },
  },
  {
    ikon: <IkonPosPeta nama="periksa" />,
    judul: "Nama dan NIP validator",
    keterangan: "Untuk lembar validasi, dua dosen tiap validasi.",
    di: { kode: "validasi-sistem", kolom: ["sistem1Nama", "sistem1Nip"], lebar: 340 },
  },
  {
    ikon: <IkonPosPeta nama="daftar" />,
    judul: "Tanggal",
    keterangan: "Hanya untuk lembar pengesahan dan validasi.",
    di: { kode: "pengesahan-proposal", kolom: ["tanggal"], lebar: 320 },
  },
  {
    ikon: <IkonPosPeta nama="buku" />,
    judul: "Hard file proposal atau skripsi",
    keterangan: "Naskah asli sesuai pedoman penulisan skripsi, dibawa saat meminta paraf Sekjur.",
  },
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
  const areaDi = (halaman: LembarBekal["halaman"], kolom: Kolom[]) =>
    halaman.flatMap((e) =>
      e.k === "area" && (kolom as string[]).includes(e.kolom) ? [{ x: e.x, y: e.y, lebar: e.lebar, tinggi: e.tinggi }] : [],
    );

  // Tiap lembar cukup satu halaman, yaitu yang memuat isian yang ditunjuk.
  const lembar = new Map<KodeLembar, LembarBekal>();
  const ambil = (kode: KodeLembar, kolom: Kolom[] = []) => {
    const ada = lembar.get(kode);
    if (ada) return ada;
    const jenis = cariLembar(kode)!;
    const semua = susunLembar(jenis, CONTOH_LENGKAP, ukur);
    const halaman = samarkanPejabat(semua.find((h) => areaDi(h, kolom).length > 0) ?? semua[0]);
    const baru = { kode, nama: jenis.label, halaman };
    lembar.set(kode, baru);
    return baru;
  };
  const letak = PERSIAPAN.map(({ di }) => {
    if (!di) return undefined;
    const sorot = areaDi(ambil(di.kode, di.kolom).halaman, di.kolom);
    return { lembar: di.kode, sorot, bidik: bidikKotak(sorot, di.lebar) };
  });
  const ditandatangani = YANG_MENANDATANGANI.map(([kode, keterangan]) => {
    const { nama, halaman } = ambil(kode);
    return { kode, label: nama, keterangan, halaman, adegan: susunAdegan(tintaUntuk(cariLembar(kode)!, halaman)) };
  });
  return { letak, ditandatangani, lembar: [...lembar.values()] };
}

const HASIL = [
  { gambar: <GambarSimpan />, judul: "Simpan PDF", keterangan: "Tersimpan di HP atau laptopmu." },
  { gambar: <GambarWa />, judul: "Kirim ke WA", keterangan: "Teruskan ke pembimbing atau teman lewat WhatsApp." },
  { gambar: <GambarCetak />, judul: "Cetak", keterangan: "Langsung ke printer, ukuran A4, skala 100%." },
];

export default async function Beranda() {
  const { letak, ditandatangani, lembar } = await contohLembar();
  const bekal = PERSIAPAN.map(({ ikon, judul, keterangan }, i) => ({ ikon, judul, keterangan, letak: letak[i] }));
  return (
    <>
      <main className="mx-auto max-w-5xl px-4 pt-5 pb-10 lg:p-8">
        <LangkahBerikut />
        <PanggungBeranda
          className="mt-5 lg:mt-7"
          judul={<h2 className="font-extrabold">Peta skripsi</h2>}
          kepala={
            <div className="grid items-center gap-x-12 gap-y-5 lg:grid-cols-[1fr_minmax(0,31rem)]">
              <div>
                <h1 className="huruf-judul text-2xl leading-tight text-balance lg:text-[2.125rem]">
                  Skripsi Dakusaido, dari cari judul sampai ambil ijazah
                </h1>
                <p className="mt-3 text-pretty text-redup">
                  Teman skripsi mahasiswa JTIK UNM. Urutan tugasnya sudah disusun, lembarnya siap cetak, dan
                  cara mengurus tiap berkas ada contohnya.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <TautanTombol href="/isi" jenis="utama" ukuran="md">
                    Buat lembar <IkonPanah />
                  </TautanTombol>
                  <TautanTombol href="/alur" ukuran="md">
                    Lihat peta
                  </TautanTombol>
                  <Intro
                    angka={{
                      tugas: SEMUA_TUGAS.length,
                      tahap: DUNIA.length,
                      lembar: SEMUA_LEMBAR.length,
                      jenis: SEMUA_JENIS.length,
                      animasi: JUMLAH_ANIMASI,
                      rujukan: RUJUKAN.length,
                    }}
                  />
                </div>
              </div>
              <SaatTerlihat className="w-full max-w-124 max-lg:mx-auto">
                <MesinLembar />
              </SaatTerlihat>
            </div>
          }
        >
          <SaatTerlihat className="mt-1">
            <CuplikanPeta />
          </SaatTerlihat>
        </PanggungBeranda>
        <div className="mt-1 -ml-2 text-sm">
          <PilihTahap />
        </div>

        <div className="mt-8 border-t border-garis pt-8">
          <PanggungBeranda
            judul={
              <>
                <h2 className="huruf-judul text-xl text-balance">Yang bisa kamu pakai di sini</h2>
                <p className="mt-1 text-sm text-redup">Pilih salah satu untuk langsung membukanya.</p>
              </>
            }
          >
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 lg:gap-4">
              <KartuFitur isi={FITUR} />
              <KapanSaja
                judul="Buka jam berapa pun, kapan saja kamu butuh"
                isi={[
                  "Langsung dari browser di HP atau laptop, tanpa memasang aplikasi.",
                  "Tidak perlu daftar akun.",
                  "Isianmu tersimpan di browser, jadi bisa dilanjutkan nanti.",
                  "Ada tampilan terang dan gelap.",
                ]}
              />
            </div>
            <h3 className="huruf-judul mt-8 text-lg text-balance">Mengacu ke {RUJUKAN.length} dokumen dan situs</h3>
            <p className="mt-1 max-w-3xl text-sm text-pretty text-redup">
              Format lembar, susunan bab, cara mengurus berkas, dan tanggalnya mengikuti rujukan ini.
            </p>
            <DeretanRujukan />
            <TautanTombol href="/berkas" className="mt-1">
              Unduh berkasnya <IkonPanah />
            </TautanTombol>
          </PanggungBeranda>
        </div>

        <div className="mt-8 border-t border-garis pt-8">
          <SiapkanDulu bekal={bekal} lembar={lembar} gambar={<GambarNaskah />}>
            <h2 id="judul-siapkan" className="huruf-judul text-xl text-balance">
              Siapkan dulu
            </h2>
            <p className="mt-1 text-sm text-redup">Pilih salah satu untuk melihat letaknya di lembar.</p>
          </SiapkanDulu>
        </div>

        <div className="mt-10 border-t border-garis pt-8">
          <PeragaanPengisian halaman={ditandatangani[0].halaman}>
            <h2 className="huruf-judul text-xl text-balance">Contoh pengisian</h2>
            <p className="mt-1 text-sm text-redup">Lembarnya ikut terisi selama kamu mengetik.</p>
          </PeragaanPengisian>
        </div>

        <section className="mt-10 border-t border-garis pt-8">
          <h2 className="huruf-judul text-xl text-balance">Setelah diisi</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {HASIL.map((h, i) => (
              <KartuHasil key={h.judul} {...h} urut={i} />
            ))}
          </ul>
          <p className="mt-4 max-w-3xl text-sm text-pretty text-redup">
            Isian lembar tidak dikirim ke server, hanya tersimpan di browser yang kamu pakai. Centang
            progres ikut tersimpan di akun hanya bila kamu masuk dengan Google.
            <Link href="/privasi" className="flex min-h-11 w-fit items-center underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus">
              Baca soal privasi
            </Link>
          </p>
        </section>

        <div className="mt-6 border-t border-garis pt-8">
          <PeragaanTandaTangan lembar={ditandatangani}>
            <h2 className="huruf-judul text-xl text-balance">
              Setelah dicetak, minta tanda tangan, paraf, dan stempel
            </h2>
          </PeragaanTandaTangan>
          <p className="mt-5 text-sm text-pretty">
            <strong>Minta paraf Sekjur (sekretaris jurusan)?</strong> Silakan bawa hard file
            proposal atau skripsimu (naskah asli sesuai pedoman penulisan skripsi).
          </p>
        </div>
      </main>

      <HakCipta className="pb-8" />
    </>
  );
}
