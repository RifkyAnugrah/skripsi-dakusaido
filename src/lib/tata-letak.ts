import { BATAS_KANAN, kopSurat, paragraf, pecahNama, susunJudul } from "./bagian-lembar";
import { formatNip, formatTanggal, pisahParagraf, rapikan, type DataBerkas, type Kolom } from "./data";
import { kanvas, ukuranMuat, type Gambar, type Halaman, type Ukur } from "./kanvas";
import type { Lembar, LembarKonsultasi, LembarPengesahan, LembarRekap } from "./lembar";
import { JURUSAN, KETUA_JURUSAN, PRODI, prodiPenandatangan } from "./pejabat";
import { susunPermohonan } from "./permohonan";
import { susunPublikasi } from "./publikasi";
import { susunValidasi } from "./validasi";

export { KERTAS, bungkus, type Elemen, type Halaman, type Ukur } from "./kanvas";

const BATAS_BAWAH = 812;

/** Halaman dikelompokkan per dosen, karena tiap dosen menerima bagiannya sendiri. */
export function susunPerDosen(lembar: Lembar, data: DataBerkas, ukur: Ukur, gambar: (Gambar | undefined)[] = []): Halaman[][] {
  const d = { ...data };
  for (const kolom of Object.keys(d) as (keyof DataBerkas)[]) {
    if (kolom.startsWith("latar")) Object.assign(d, { [kolom]: pisahParagraf(d[kolom]).join("\n") });
    else if (kolom !== "prodi" && kolom !== "ketuaProdi") d[kolom] = rapikan(d[kolom]);
  }
  if (lembar.jenis === "permohonan") return [susunPermohonan(lembar, d, gambar, ukur)];
  if (lembar.jenis === "publikasi") return [[susunPublikasi(d, ukur)]];
  if (lembar.jenis === "konsultasi") {
    return [
      [halamanKonsultasi(lembar, d, "Pembimbing I", ["pembimbing1Nama", "pembimbing1Nip"], ukur)],
      [halamanKonsultasi(lembar, d, "Pembimbing II", ["pembimbing2Nama", "pembimbing2Nip"], ukur)],
    ];
  }
  if (lembar.jenis === "rekap") {
    return [
      [halamanRekap(lembar, d, "Penguji 1", "penguji1Nama", ukur)],
      [halamanRekap(lembar, d, "Penguji 2", "penguji2Nama", ukur)],
    ];
  }
  if (lembar.jenis === "validasi") return lembar.validator.map((v) => susunValidasi(lembar, d, v, ukur));
  return [[halamanPengesahan(lembar, d, ukur)]];
}

/** `gambar` berisi kerangka pikir judul 1 sampai 3; hanya dipakai lembar permohonan. */
export const susunLembar = (lembar: Lembar, data: DataBerkas, ukur: Ukur, gambar?: (Gambar | undefined)[]): Halaman[] =>
  susunPerDosen(lembar, data, ukur, gambar).flat();

function halamanKonsultasi(
  lembar: LembarKonsultasi,
  d: DataBerkas,
  peran: string,
  [kolomNama, kolomNip]: [nama: Kolom, nip: Kolom],
  ukur: Ukur,
): Halaman {
  const k = kanvas(ukur);
  const nama = d[kolomNama];
  const nip = d[kolomNip];
  const X = { label: 58.4, titikDua: 149.4, nilai: 156.6 };
  const lebarNilai = 404;
  kopSurat(k);
  k.tengah(299, 139.6, lembar.judulLembar, 12, true);

  const baris = (y: number, label: string, nilai: string, kolom?: Kolom) => {
    k.teks(X.label, y, label);
    k.teks(X.titikDua, y, ":");
    k.teks(X.nilai, y, nilai, ukuranMuat(nilai, lebarNilai, 12, false, ukur));
    if (kolom) k.area(kolom, X.nilai, y, Math.min(ukur(nilai, 12, false), lebarNilai));
  };
  baris(168.5, "Nama", d.nama, "nama");
  baris(182.2, "NIM", d.nim, "nim");
  baris(196, "Prodi", d.prodi ? PRODI[d.prodi].nama : "", "prodi");
  baris(209.8, "Judul", "");
  const judul = susunJudul(d.judul, lebarNilai, 12, ukur);
  k.area("judul", X.nilai, 209.8, lebarNilai, 12, Math.max(judul.baris.length - 1, 0) * judul.spasi);
  judul.baris.forEach((t, i) => k.teks(X.nilai, 209.8 + i * judul.spasi, t, judul.ukuran));

  const yPembimbing = 209.8 + Math.max(judul.baris.length - 1, 0) * judul.spasi + 18.4;
  baris(yPembimbing, peran, nama, kolomNama);

  // Tabel konsultasi: tepi bawah tetap supaya blok tanda tangan tidak bergeser.
  const atas = yPembimbing + 15.6;
  const kepala = atas + 44.6;
  const bawah = 643.5;
  const kolom = [55.3, 90.7, 182.9, 466.7, 558.9];
  for (const y of [atas, kepala, bawah]) k.garis(kolom[0], y, kolom[4], y, 0.6);
  for (const x of kolom) k.garis(x, atas, x, bawah, 0.6);
  ["No", "Tanggal", "Keterangan", "Paraf"].forEach((t, i) =>
    k.tengah((kolom[i] + kolom[i + 1]) / 2, atas + 25.8, t, 11),
  );

  const xTtd = 346.1;
  const lebarTtd = BATAS_KANAN - xTtd;
  k.teks(xTtd, 694, peran, 11);
  let y = 744;
  const barisNama = pecahNama(nama, lebarTtd, 12, ukur);
  const lebarNama = Math.max(0, ...barisNama.map((t) => ukur(t, 12, true)));
  k.area(
    kolomNama,
    xTtd,
    y,
    Math.min(lebarNama, lebarTtd),
    12,
    Math.max(barisNama.length - 1, 0) * 13,
  );
  for (const t of barisNama) {
    const ukuran = ukuranMuat(t, lebarTtd, 12, true, ukur);
    k.teks(xTtd, y, t, ukuran, true);
    k.garis(xTtd, y + 1.8, xTtd + ukur(t, ukuran, true), y + 1.8, 0.9);
    y += 13;
  }
  if (!barisNama.length) y += 13;
  k.teks(xTtd, y, `NIP. ${formatNip(nip)}`, 12);
  k.area(kolomNip, xTtd, y, ukur(`NIP. ${formatNip(nip)}`, 12, false));
  return k.isi;
}

/**
 * Rekap saran seminar. Baris tabel diregangkan sampai kaki halaman supaya cukup
 * untuk tulisan tangan, karena di PDF tingginya tidak bisa bertambah seperti di Word.
 */
function halamanRekap(
  lembar: LembarRekap,
  d: DataBerkas,
  peran: string,
  kolomNama: Kolom,
  ukur: Ukur,
): Halaman {
  const k = kanvas(ukur);
  const X = { label: 72, titikDua: 144, nilai: 149.9 };
  const kolom = [72.2, 131.6, 313.3, 534.2];
  const lebarNilai = kolom[3] - X.nilai;
  const ukuran = 11;
  kopSurat(k);
  k.tengah((kolom[0] + kolom[3]) / 2, 146.5, lembar.judulLembar, ukuran, true);

  const baris = (y: number, label: string, nilai: string, kolomIsi?: Kolom) => {
    k.teks(X.label, y, label, ukuran);
    k.teks(X.titikDua, y, ":", ukuran);
    k.teks(X.nilai, y, nilai, ukuranMuat(nilai, lebarNilai, ukuran, false, ukur));
    if (kolomIsi) {
      k.area(kolomIsi, X.nilai, y, Math.min(ukur(nilai, ukuran, false), lebarNilai), ukuran);
    }
  };
  baris(187.1, "Nama", d.nama, "nama");
  baris(208.7, "NIM", d.nim, "nim");
  baris(230.4, "Program Studi", d.prodi ? PRODI[d.prodi].nama : "", "prodi");
  baris(252, "Judul Skripsi", "");
  const judul = susunJudul(d.judul, lebarNilai, ukuran, ukur);
  const tinggiJudul = Math.max(judul.baris.length - 1, 0) * judul.spasi;
  k.area("judul", X.nilai, 252, lebarNilai, ukuran, tinggiJudul);
  judul.baris.forEach((t, i) => k.teks(X.nilai, 252 + i * judul.spasi, t, judul.ukuran));
  const yDosen = 252 + tinggiJudul + 21.6;
  baris(yDosen, "Tim dosen", `${d[kolomNama]} (${peran})`.trim(), kolomNama);

  const atas = yDosen + 11.6;
  const kepala = atas + 23.5;
  const bawah = 772;
  const tinggi = (bawah - kepala) / lembar.bagian.length;
  const isiSel = (i: number, yTengah: number, t: string, tebal = false) =>
    k.tengah((kolom[i] + kolom[i + 1]) / 2, yTengah + ukuran * 0.33, t, ukuran, tebal);
  ["No", "BAB/Bagian Skripsi", "Saran/Komentar Perbaikan"].forEach((t, i) =>
    isiSel(i, (atas + kepala) / 2, t, true),
  );
  k.garis(kolom[0], atas, kolom[3], atas, 0.6);
  k.garis(kolom[0], kepala, kolom[3], kepala, 0.6);
  lembar.bagian.forEach((t, i) => {
    const y = kepala + i * tinggi;
    isiSel(0, y + tinggi / 2, `${i + 1}.`);
    isiSel(1, y + tinggi / 2, t);
    k.garis(kolom[0], y + tinggi, kolom[3], y + tinggi, 0.6);
  });
  for (const x of kolom) k.garis(x, atas, x, bawah, 0.6);
  return k.isi;
}

type Penandatangan = {
  peran: string[];
  nama: string;
  nip: string;
  kolom?: [nama: Kolom, nip?: Kolom];
};

function halamanPengesahan(lembar: LembarPengesahan, d: DataBerkas, ukur: Ukur): Halaman {
  // Dua kali jalan: yang pertama mengukur tinggi, yang kedua merapatkan ruang
  // tanda tangan hanya bila judul atau nama yang panjang membuat isi melewati kertas.
  const longgar = gambarPengesahan(lembar, d, ukur, 0);
  const lebih = longgar.bawah - BATAS_BAWAH;
  if (lebih <= 0) return longgar.isi;
  const jumlahRuang = lembar.penanggap ? 3 : 2;
  return gambarPengesahan(lembar, d, ukur, Math.min(lebih / jumlahRuang, 20)).isi;
}

function gambarPengesahan(lembar: LembarPengesahan, d: DataBerkas, ukur: Ukur, rapat: number) {
  const k = kanvas(ukur);
  const X = { label: 55.4, titikDua: 153.2, nilai: 159.8, kiri: 37, kanan: 360 };
  const tepi = { kiri: 41.2, kanan: 535 };
  const ukuran = 12.5;
  const prodi = d.prodi ? PRODI[d.prodi] : undefined;
  const penandatangan = prodiPenandatangan(d);

  kopSurat(k);
  // Lembar skripsi hanya punya satu baris judul, sehingga isinya naik satu baris.
  const satuBaris = lembar.judulLembar.length === 1;
  const geser = satuBaris ? -18.6 : 0;
  lembar.judulLembar.forEach((t, i) =>
    k.tengah(satuBaris ? 299.5 : 303, 144.4 + i * 18.8, t, ukuran, true),
  );

  paragraf(k, ukur, {
    y: 199 + geser,
    spasi: 16,
    tepi,
    potongan: [
      [
        "Yang bertanda tangan di bawah ini, dengan ini menerangkan bahwa mahasiswa tersebut di\u00a0bawah\u00a0ini:",
        false,
      ],
    ],
  });

  const lebarNilai = tepi.kanan - X.nilai;
  const baris = (y: number, label: string, nilai: string, kolom?: Kolom) => {
    k.teks(X.label, y + geser, label, ukuran);
    k.teks(X.titikDua, y + geser, ":", ukuran);
    k.teks(X.nilai, y + geser, nilai, ukuranMuat(nilai, lebarNilai, ukuran, false, ukur));
    if (kolom) {
      const lebar = Math.min(ukur(nilai, ukuran, false), lebarNilai);
      k.area(kolom, X.nilai, y + geser, lebar, ukuran);
    }
  };
  baris(242.7, "Nama", d.nama, "nama");
  baris(259.8, "NIM", d.nim, "nim");
  baris(276.9, "Program Studi", prodi?.nama ?? "", "prodi");
  baris(294, "Jurusan", JURUSAN);
  baris(311.1, "Judul", "");
  const judul = susunJudul(d.judul, lebarNilai, ukuran, ukur);
  const yJudul = 311.1 + geser;
  judul.baris.forEach((t, i) => k.teks(X.nilai, yJudul + i * judul.spasi, t, judul.ukuran));
  const akhirJudul = yJudul + Math.max(judul.baris.length - 1, 0) * judul.spasi;
  k.area("judul", X.nilai, yJudul, lebarNilai, ukuran, akhirJudul - yJudul);

  let y = paragraf(k, ukur, {
    y: Math.max(358.7 + geser, akhirJudul + 27),
    spasi: 16.8,
    tepi,
    potongan: [
      [`${lembar.pernyataan[0]} `, false],
      [lembar.pernyataan[1], true],
    ],
  });

  y += lembar.jarakTanggal;
  const tanggal = formatTanggal(d);
  const barisTanggal = tanggal ? `Makassar, ${tanggal}` : "Makassar,";
  k.teks(X.kanan, y, barisTanggal, ukuran);
  k.area("tanggal", X.kanan, y, ukur(barisTanggal, ukuran, false), ukuran);

  const lebarKiri = X.kanan - X.kiri - 12;
  const lebarKanan = BATAS_KANAN - X.kanan;
  /** Sepasang tanda tangan kiri dan kanan; mengembalikan y baris NIP terbawah. */
  const pasangan = (yAwal: number, ruang: number, kiri: Penandatangan, kanan: Penandatangan) => {
    const gambar = (x: number, lebar: number, p: Penandatangan) => {
      let yy = yAwal;
      p.peran.forEach((t, i) => k.teks(x, yAwal + i * 13.7, t));
      yy += (p.peran.length - 1) * 13.7 + ruang - rapat;
      const barisNama = pecahNama(p.nama, lebar, 12, ukur);
      const [kolomNama, kolomNip] = p.kolom ?? [];
      if (kolomNama) {
        const lebarNama = Math.max(0, ...barisNama.map((t) => ukur(t, 12, true)));
        const tambahan = (barisNama.length - 1) * 13.6;
        k.area(kolomNama, x, yy, Math.min(lebarNama, lebar), 12, Math.max(tambahan, 0));
      }
      for (const t of barisNama) {
        k.teks(x, yy, t, ukuranMuat(t, lebar, 12, true, ukur), true);
        yy += 13.6;
      }
      if (!barisNama.length) yy += 13.6;
      const barisNip = `NIP. ${formatNip(p.nip)}`;
      k.teks(x, yy, barisNip);
      if (kolomNip) k.area(kolomNip, x, yy, ukur(barisNip, 12, false));
      return yy;
    };
    return Math.max(gambar(X.kiri, lebarKiri, kiri), gambar(X.kanan, lebarKanan, kanan));
  };

  const tandaTangan = (peran: string, nama: Kolom, nip: Kolom): Penandatangan => ({
    peran: [peran],
    nama: d[nama],
    nip: d[nip],
    kolom: [nama, nip],
  });
  y = pasangan(
    y + 20.4,
    62,
    tandaTangan("Pembimbing I,", "pembimbing1Nama", "pembimbing1Nip"),
    tandaTangan("Pembimbing II,", "pembimbing2Nama", "pembimbing2Nip"),
  );
  if (lembar.penanggap) {
    y = pasangan(
      y + 30.6,
      62,
      tandaTangan("Penanggap I,", "penguji1Nama", "penguji1Nip"),
      tandaTangan("Penanggap II,", "penguji2Nama", "penguji2Nip"),
    );
  }

  y += 45.8;
  k.teks(258.7, y, "Mengetahui:");
  y = pasangan(
    y + 20.6,
    66.2,
    { peran: ["Ketua Jurusan", JURUSAN], ...KETUA_JURUSAN },
    {
      peran: [lembar.jabatanProdi, penandatangan?.namaTandaTangan ?? ""],
      nama: penandatangan?.pimpinan.nama ?? "",
      nip: penandatangan?.pimpinan.nip ?? "",
      kolom: ["ketuaProdi"],
    },
  );
  return { isi: k.isi, bawah: y };
}
