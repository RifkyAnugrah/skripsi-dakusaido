import { paragraf, pecahNama } from "./bagian-lembar";
import { formatNip, type DataBerkas, type Kolom } from "./data";
import { bungkus, kanvas, ukuranMuat, type Halaman, type Ukur } from "./kanvas";
import { FAKULTAS, JURUSAN, PRODI } from "./pejabat";

/** Margin 4 cm di kiri dan atas, 3 cm di kanan dan bawah, seperti format resminya. */
const TEPI = { kiri: 113.4, kanan: 510.2 };
const TENGAH = (TEPI.kiri + TEPI.kanan) / 2;
const BATAS_BAWAH = 756.8;
const UKURAN = 12;
/** Jarak baris tunggal Times New Roman 12. */
const TUNGGAL = 13.8;

/**
 * Persetujuan publikasi; kalimatnya disalin dari format resmi dan tidak boleh diubah.
 * Spasinya 1,5 menurut panduan UNM bab 5.2.2.
 */
export function susunPublikasi(d: DataBerkas, ukur: Ukur): Halaman {
  // Judul yang panjang dibayar dengan merapatkan sela dulu, baru jarak barisnya.
  let hasil = gambar(d, ukur, 1, 1.5);
  for (const [sela, spasi] of [
    [0.75, 1.5],
    [0.5, 1.5],
    [0.25, 1.5],
    [0.25, 1.35],
    [0.25, 1.2],
    [0.1, 1.1],
    [0, 1],
  ]) {
    if (hasil.bawah <= BATAS_BAWAH) break;
    hasil = gambar(d, ukur, sela, spasi);
  }
  return hasil.isi;
}

function gambar(d: DataBerkas, ukur: Ukur, sela: number, kelipatan: number) {
  const k = kanvas(ukur);
  const spasi = TUNGGAL * kelipatan;
  /** Jarak ke paragraf berikutnya. */
  const antar = spasi + 12 * sela;
  /** Ruang tanda tangan di antara jabatan dan nama. */
  const ruang = 50 + 14 * sela;
  const tulis = (y: number, potongan: [string, boolean, boolean?][], rataKanan = true) =>
    paragraf(k, ukur, { y, spasi, tepi: TEPI, ukuran: UKURAN, jorok: 0, rataKanan, potongan });

  let y = 124.4;
  k.tengah(TENGAH, y, "PERSETUJUAN PUBLIKASI UNTUK KEPENTINGAN AKADEMIK", UKURAN, true);
  y = tulis(
    y + antar,
    [["Sebagai Sivitas Akademika Universitas Negeri Makassar, saya yang bertanda tangan di bawah ini:", false]],
    false,
  );

  y += antar - spasi;
  const X = { label: 148.8, titikDua: 221.8, nilai: 228.2 };
  const lebarNilai = TEPI.kanan - X.nilai;
  const baris = (label: string, nilai: string, kolom?: Kolom) => {
    y += spasi;
    k.teks(X.label, y, label);
    k.teks(X.titikDua, y, ":");
    k.teks(X.nilai, y, nilai, ukuranMuat(nilai, lebarNilai, UKURAN, false, ukur));
    if (kolom) k.area(kolom, X.nilai, y, Math.min(ukur(nilai, UKURAN, false), lebarNilai));
  };
  baris("Nama", d.nama, "nama");
  baris("NIM", d.nim, "nim");
  baris("Jurusan", JURUSAN);
  baris("Program Studi", d.prodi ? PRODI[d.prodi].nama : "", "prodi");
  baris("Fakultas", FAKULTAS);

  y = tulis(y + antar, [
    [
      "Demi pengembangan ilmu pengetahuan, saya menyetujui untuk memberikan kepada Universitas Negeri Makassar Hak Bebas Royalti Non-Eksklusif (",
      false,
    ],
    ["Non-Exclusive Royalty-Free Right", false, true],
    [") atas skripsi saya yang berjudul:", false],
  ]);

  y += antar;
  const lebarJudul = TEPI.kanan - TEPI.kiri;
  const judul = bungkus(`\u201c${d.judul}\u201d`, lebarJudul, UKURAN, true, ukur);
  k.area("judul", d.judul ? TEPI.kiri : TENGAH - 45, y, d.judul ? lebarJudul : 0, UKURAN, (judul.length - 1) * spasi);
  judul.forEach((t, i) => k.tengah(TENGAH, y + i * spasi, t, UKURAN, true));
  y += (judul.length - 1) * spasi;

  y = tulis(y + antar, [
    [
      "Beserta perangkat yang ada (jika diperlukan). Dengan Hak Bebas Royalti Non-Eksklusif ini, Universitas Negeri Makassar berhak menyimpan, mengalih media/formatkan, mengelola dalam bentuk pangkalan data (",
      false,
    ],
    ["database", false, true],
    [
      "), merawat, dan memublikasikan skripsi saya selama tetap mencantumkan nama saya sebagai penulis/pencipta dan sebagai pemilik Hak Cipta, serta tidak dikomersialkan.",
      false,
    ],
  ]);
  y = tulis(y + antar, [["Demikian pernyataan ini saya buat dengan sebenarnya.", false]]);

  /** Tulisan rata tengah di `x`; yang kosong tetap mendapat area untuk ditekan. */
  const diTengah = (x: number, yy: number, t: string, lebar: number, kolom?: Kolom) => {
    const ukuran = ukuranMuat(t, lebar, UKURAN, false, ukur);
    const w = ukur(t, ukuran, false);
    k.teks(x - w / 2, yy, t, ukuran);
    if (kolom) k.area(kolom, x - Math.max(w, 90) / 2, yy, w);
  };
  y += antar;
  k.tengah(TENGAH, y, "Yang Membuat Pernyataan");
  y += ruang;
  diTengah(TENGAH, y, d.nama, lebarJudul, "nama");
  y += antar;
  k.tengah(TENGAH, y, "Menyetujui,");

  // Kedua pembimbing berjajar dengan spasi tunggal.
  y += spasi;
  const pembimbing = (x: number, peran: string, kolomNama: Kolom, kolomNip: Kolom) => {
    const lebar = 212;
    k.tengah(x, y, peran);
    let yy = y + ruang;
    const nama = pecahNama(d[kolomNama], lebar, UKURAN, ukur, false);
    for (const t of nama.length ? nama : [""]) {
      diTengah(x, yy, t, lebar, kolomNama);
      yy += TUNGGAL;
    }
    diTengah(x, yy, `NIP. ${formatNip(d[kolomNip])}`, lebar, kolomNip);
    return yy;
  };
  const bawah = Math.max(
    pembimbing(199.3, "Pembimbing I", "pembimbing1Nama", "pembimbing1Nip"),
    pembimbing(425.5, "Pembimbing II", "pembimbing2Nama", "pembimbing2Nip"),
  );
  return { isi: k.isi, bawah };
}
