import { paragraf, pecahNama, susunJudul } from "./bagian-lembar";
import { formatNip, URUTAN_JUDUL, type DataBerkas, type Kolom, type UrutanJudul } from "./data";
import { bungkus, kanvas, ukuranMuat, type Gambar, type Halaman, type Kanvas, type Ukur } from "./kanvas";
import type { LembarPermohonan } from "./lembar";
import { JURUSAN, PRODI, prodiPenandatangan } from "./pejabat";

/** Diukur dari Format Permohonan Judul JTIK. */
const TEPI = { kiri: 43.7, kanan: 547 };
const TENGAH = (TEPI.kiri + TEPI.kanan) / 2;
const SPASI = 13.8;
const UKURAN = 12;
const BATAS_BAWAH = 806;
/** Batas untuk latar belakang; di Word ruang tulisnya sedikit lebih pendek daripada di PDF. */
const BATAS_LATAR = 744;
/** Baris pertama di bawah kop pada halaman setiap judul. */
const BARIS_AWAL = 184;
/** Tempat gambar kerangka pikir, di bawah subjudulnya. */
const ATAS_GAMBAR = BARIS_AWAL + SPASI;
export const TINGGI_GAMBAR = BATAS_BAWAH - ATAS_GAMBAR;

export const prodiTercetakPermohonan = (d: DataBerkas) => (d.prodi ? `${PRODI[d.prodi].nama} - (S1)` : "");

export const jabatanKetuaProdi = (lembar: LembarPermohonan, d: DataBerkas) =>
  `${lembar.jabatanProdi} ${prodiPenandatangan(d)?.nama ?? ""}`.trim();

/** Tulisan di antara dua bintang dicetak miring; bintang yang tidak berpasangan dibiarkan. */
export const pisahMiring = (teks: string): [teks: string, miring: boolean][] =>
  teks
    .split(/(\*(?=[^\s*])[^*]*(?<=[^\s*])\*)/)
    .map((t, i): [string, boolean] => (i % 2 ? [t.slice(1, -1), true] : [t, false]))
    .filter(([t]) => t);

/** Halaman pertama berisi identitas dan ketiga judul, lalu tiap judul mendapat halaman latar belakang dan halaman kerangka pikir. */
export const susunPermohonan = (
  lembar: LembarPermohonan,
  d: DataBerkas,
  gambar: (Gambar | undefined)[],
  ukur: Ukur,
): Halaman[] => [
  halamanDepan(lembar, d, ukur),
  ...URUTAN_JUDUL.flatMap((n) => [susunUraian(d, n, ukur).isi, halamanKerangka(n, gambar[n - 1], ukur)]),
];

/** Kop di Format Permohonan Judul sedikit berbeda ukurannya dari kop lembar lain. */
function kop(k: Kanvas) {
  const cx = 325.3;
  k.isi.push({ k: "logo", x: 32.9, y: 37.1, sisi: 91.9 });
  k.tengah(cx, 50.9, "KEMENTERIAN PENDIDIKAN TINGGI, SAINS,", 16);
  k.tengah(cx, 69.2, "DAN TEKNOLOGI", 16);
  k.tengah(cx, 85.9, "UNIVERSITAS NEGERI MAKASSAR", 14);
  k.tengah(cx, 102, "FAKULTAS TEKNIK", 14);
  k.tengah(cx, 118.1, "JURUSAN TEKNIK INFORMATIKA DAN KOMPUTER", 14, true);
  k.tengah(cx, 132.2, "Alamat: JL. Daeng Tata Raya Parangtambung Makassar \u2013 90224", 12);
  k.tengah(
    322.3,
    144.2,
    "Telp. 0411-864935, Fax. 0411 \u2013 861507, HP. 0812-8320-0063, Email: jtik@unm.ac.id | Laman tik.ft.unm.ac.id",
    10,
  );
  k.garis(29.4, 154.7, 571.9, 154.7, 3);
}

function halamanDepan(lembar: LembarPermohonan, d: DataBerkas, ukur: Ukur): Halaman {
  // Ruang tanda tangan dirapatkan hanya bila ketiga judulnya sangat panjang.
  const longgar = gambarDepan(lembar, d, ukur, { atas: 3, ttd: 4, antar: 4 });
  if (longgar.bawah <= BATAS_BAWAH) return longgar.isi;
  return gambarDepan(lembar, d, ukur, { atas: 2, ttd: 3.2, antar: 2 }).isi;
}

function gambarDepan(
  lembar: LembarPermohonan,
  d: DataBerkas,
  ukur: Ukur,
  /** Dalam jumlah baris. */
  sela: { atas: number; ttd: number; antar: number },
) {
  const k = kanvas(ukur);
  const X = { label: 67.5, titikDua: 217.5, nilai: 224, nomor: 90, judul: 108, kiri: 99, kanan: 397 };
  kop(k);
  k.tengah(TENGAH, 188, lembar.judulLembar, 16, true);
  const lebarJudul = ukur(lembar.judulLembar, 16, true) / 2;
  k.garis(TENGAH - lebarJudul, 190.8, TENGAH + lebarJudul, 190.8, 1.5);

  k.teks(X.label, 236, "A. Identitas Mahasiswa", UKURAN, true);
  const baris = (i: number, label: string, nilai: string, kolom?: Kolom) => {
    const y = 236 + (i + 1) * SPASI;
    const lebar = TEPI.kanan - X.nilai;
    k.teks(X.label, y, `${i + 1}.`);
    k.teks(X.label + 15, y, label);
    k.teks(X.titikDua, y, ":");
    k.teks(X.nilai, y, nilai, ukuranMuat(nilai, lebar, UKURAN, false, ukur));
    if (kolom) k.area(kolom, X.nilai, y, Math.min(ukur(nilai, UKURAN, false), lebar));
  };
  baris(0, "Nama", d.nama, "nama");
  baris(1, "NIM", d.nim, "nim");
  baris(2, "Program Studi", prodiTercetakPermohonan(d), "prodi");
  baris(3, "Jurusan", JURUSAN);

  let y = 236 + 6 * SPASI;
  k.teks(X.label, y, "B. Judul yang diajukan:", UKURAN, true);
  for (const n of URUTAN_JUDUL) {
    y += SPASI;
    const lebar = TEPI.kanan - X.judul;
    const judul = susunJudul(d[`judul${n}`], lebar, UKURAN, ukur);
    const tambahan = Math.max(judul.baris.length - 1, 0) * judul.spasi;
    k.teks(X.nomor, y, `${n}.`);
    judul.baris.forEach((t, i) => k.teks(X.judul, y + i * judul.spasi, t, judul.ukuran));
    k.area(`judul${n}`, X.judul, y, judul.baris.length ? lebar : 0, UKURAN, tambahan);
    y += tambahan;
  }

  /** Nama tebal lalu nomornya, di bawah ruang tanda tangan; mengembalikan y baris terakhir. */
  const penandatangan = (
    yPeran: number,
    peran: string,
    nama: string,
    nomor: string,
    letak: { x: number; lebar: number },
    kolom: [nama: Kolom, nomor?: Kolom],
  ) => {
    const tulis = (yy: number, t: string, kolomIsi?: Kolom, tebal = false) => {
      const ukuran = ukuranMuat(t, letak.lebar, UKURAN, tebal, ukur);
      const w = ukur(t, ukuran, tebal);
      k.teks(letak.x, yy, t, ukuran, tebal);
      if (kolomIsi) k.area(kolomIsi, letak.x, yy, w);
    };
    tulis(yPeran, peran);
    let yy = yPeran + sela.ttd * SPASI;
    const barisNama = pecahNama(nama, letak.lebar, UKURAN, ukur);
    for (const t of barisNama.length ? barisNama : [""]) {
      tulis(yy, t, kolom[0], true);
      yy += SPASI;
    }
    tulis(yy, nomor, kolom[1]);
    return yy;
  };

  y += sela.atas * SPASI;
  y = Math.max(
    penandatangan(y, "Dosen Penasehat Akademik,", d.penasehatNama, `NIP. ${formatNip(d.penasehatNip)}`, { x: X.kiri, lebar: 285 }, [
      "penasehatNama",
      "penasehatNip",
    ]),
    penandatangan(y, "Mahasiswa,", d.nama, `NIM. ${d.nim}`, { x: X.kanan, lebar: TEPI.kanan - X.kanan }, ["nama", "nim"]),
  );

  y += sela.antar * SPASI;
  const pimpinan = prodiPenandatangan(d)?.pimpinan;
  k.teks(X.kiri, y, "Mengetahui,");
  y = penandatangan(
    y + SPASI,
    jabatanKetuaProdi(lembar, d),
    pimpinan?.nama ?? "",
    `NIP. ${formatNip(pimpinan?.nip ?? "")}`,
    { x: X.kiri, lebar: TEPI.kanan - X.kiri },
    ["ketuaProdi"],
  );
  return { isi: k.isi, bawah: y };
}

/** Halaman judul dan latar belakangnya. Spasinya 1,5, dan baru dirapatkan bila tidak muat satu halaman. */
export function susunUraian(d: DataBerkas, n: UrutanJudul, ukur: Ukur) {
  let hasil = gambarUraian(d, n, ukur, 1.5);
  for (const spasi of [1.4, 1.3, 1.2, 1.1, 1]) {
    if (hasil.bawah <= BATAS_LATAR) break;
    hasil = gambarUraian(d, n, ukur, spasi);
  }
  return hasil;
}

function gambarUraian(d: DataBerkas, n: UrutanJudul, ukur: Ukur, kelipatan: number) {
  const k = kanvas(ukur);
  const spasi = SPASI * kelipatan;
  kop(k);

  let y = BARIS_AWAL;
  const judul = bungkus(d[`judul${n}`], 400, UKURAN, true, ukur);
  k.area(`judul${n}`, TENGAH - (judul.length ? 200 : 45), y, judul.length ? 400 : 0, UKURAN, Math.max(judul.length - 1, 0) * SPASI);
  judul.forEach((t, i) => k.tengah(TENGAH, y + i * SPASI, t, UKURAN, true));
  y += Math.max(judul.length - 1, 0) * SPASI + 2 * SPASI;

  const isi = d[`latar${n}`].split("\n").filter(Boolean);
  // Lebih dari dua belas paragraf disambung, supaya tetap satu halaman.
  const alinea = isi.length > 12 ? [...isi.slice(0, 11), isi.slice(11).join(" ")] : isi;
  const awal = y;
  for (const t of alinea) {
    const potongan = pisahMiring(t).map(([p, miring]): [string, boolean, boolean] => [p, false, miring]);
    y = paragraf(k, ukur, { y, spasi, tepi: TEPI, ukuran: UKURAN, jorok: 36, potongan }) + spasi;
  }
  const bawah = Math.max(y - spasi, awal);
  k.area(`latar${n}`, TEPI.kiri, awal, alinea.length ? TEPI.kanan - TEPI.kiri : 0, UKURAN, bawah - awal);
  return { isi: k.isi, alinea, bawah, kelipatan };
}

function halamanKerangka(n: UrutanJudul, gambar: Gambar | undefined, ukur: Ukur): Halaman {
  const k = kanvas(ukur);
  const lebar = TEPI.kanan - TEPI.kiri;
  kop(k);
  k.tengah(TENGAH, BARIS_AWAL, "KERANGKA PIKIR", UKURAN, true);
  if (gambar) {
    // Selebar halaman, atau sampai batas bawah halaman bila gambarnya tinggi.
    const skala = Math.min(lebar / gambar.lebar, TINGGI_GAMBAR / gambar.tinggi);
    const [w, t] = [gambar.lebar * skala, gambar.tinggi * skala];
    k.isi.push({ k: "gambar", x: TENGAH - w / 2, y: ATAS_GAMBAR, lebar: w, tinggi: t, gambar });
    k.isi.push({ k: "area", kolom: `gambar${n}`, x: TENGAH - w / 2, y: ATAS_GAMBAR, lebar: w, tinggi: t });
  } else {
    const [x1, x2] = [TEPI.kiri, TEPI.kanan];
    k.isi.push({ k: "area", kolom: `gambar${n}`, x: x1, y: ATAS_GAMBAR, lebar, tinggi: TINGGI_GAMBAR });
    k.garis(x1, ATAS_GAMBAR, x2, ATAS_GAMBAR, 0.6);
    k.garis(x1, BATAS_BAWAH, x2, BATAS_BAWAH, 0.6);
    k.garis(x1, ATAS_GAMBAR, x1, BATAS_BAWAH, 0.6);
    k.garis(x2, ATAS_GAMBAR, x2, BATAS_BAWAH, 0.6);
    k.tengah(TENGAH, ATAS_GAMBAR + TINGGI_GAMBAR / 2 + 4, "Tempel gambar kerangka pikir");
  }
  return k.isi;
}
