import { bungkus, type Kanvas, type Ukur } from "./kanvas";

/** Bagian yang dipakai bersama oleh beberapa lembar. */
export const BATAS_KANAN = 572.2;

export function kopSurat(k: Kanvas) {
  const cx = 326.8;
  k.isi.push({ k: "logo", x: 32.5, y: 23.6, sisi: 79.7 });
  k.tengah(cx, 35.4, "KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI", 12);
  k.tengah(334, 51.2, "UNIVERSITAS NEGERI MAKASSAR", 12);
  k.tengah(cx, 66.8, "FAKULTAS TEKNIK", 12);
  k.tengah(cx, 82.8, "JURUSAN TEKNIK INFORMATIKA DAN KOMPUTER", 12, true);
  k.tengah(cx, 97.8, "Alamat: JL. Daeng Tata Raya Parangtambung Makassar \u2013 90224", 11);
  k.tengah(
    323.2,
    111.6,
    "Telp. 0411-864935, Fax. 0411 \u2013 861507, HP. 0812-8320-0063, Email: jtik@unm.ac.id | Laman tik.ft.unm.ac.id",
    9.9,
  );
  k.garis(28.5, 115.7, BATAS_KANAN, 115.7, 0.7);
  k.garis(28.5, 117.5, BATAS_KANAN, 117.5, 1.9);
}

/**
 * Nama panjang dipecah sebelum gelar belakang, sama seperti di template.
 * Kelebihan sampai 3% tidak dipecah; cukup dikecilkan sedikit oleh ukuranMuat.
 */
export function pecahNama(nama: string, lebar: number, ukuran: number, ukur: Ukur, tebal = true): string[] {
  if (ukur(nama, ukuran, tebal) <= lebar * 1.03) return nama ? [nama] : [];
  const koma = nama.indexOf(",");
  if (koma > 0) return [nama.slice(0, koma + 1), nama.slice(koma + 1).trim()].filter(Boolean);
  return bungkus(nama, lebar, ukuran, tebal, ukur);
}

/** Judul panjang dikecilkan bertahap supaya tidak memakan ruang tanda tangan. */
export function susunJudul(judul: string, lebar: number, ukuranAwal: number, ukur: Ukur, tebal = false) {
  let ukuran = ukuranAwal;
  let baris = bungkus(judul, lebar, ukuran, tebal, ukur);
  while (baris.length > 5 && ukuran > 10) {
    ukuran -= 0.5;
    baris = bungkus(judul, lebar, ukuran, tebal, ukur);
  }
  return { ukuran, baris, spasi: ukuran * 1.18 };
}

/**
 * Paragraf rata kiri-kanan, kecuali baris terakhirnya; mengembalikan y baris terakhir.
 * Potongan disambung apa adanya, jadi spasi di antaranya ditulis di dalam teksnya.
 */
export function paragraf(
  k: Kanvas,
  ukur: Ukur,
  o: {
    y: number;
    spasi: number;
    tepi: { kiri: number; kanan: number };
    potongan: [teks: string, tebal: boolean, miring?: boolean][];
    ukuran?: number;
    /** Jarak menjorok baris pertama. */
    jorok?: number;
    rataKanan?: boolean;
  },
): number {
  const { ukuran = 12.5, jorok = 35.7, rataKanan = true } = o;
  const spasiKata = ukur(" ", ukuran, false);
  // Seperti Word, spasi boleh sedikit dirapatkan supaya satu kata lagi muat di baris itu.
  const spasiRapat = rataKanan ? spasiKata * 0.8 : spasiKata;

  type Suku = { t: string; tebal: boolean; miring?: boolean; w: number };
  /** `rapat`: lanjutan kata bertanda hubung, boleh pindah baris tetapi tanpa spasi di depannya. */
  const kata: { suku: Suku[]; w: number; rapat: boolean }[] = [];
  let baru = true;
  for (const [teks, tebal, miring] of o.potongan) {
    for (const t of teks.split(/(?<=-)|(?= )|(?<= )/)) {
      if (t === " ") {
        baru = true;
        continue;
      }
      if (!t) continue;
      const suku = { t, tebal, miring, w: ukur(t, ukuran, tebal, miring) };
      const akhir = kata.at(-1);
      const setelahHubung = !!akhir?.suku.at(-1)?.t.endsWith("-");
      if (akhir && !baru && !setelahHubung) {
        akhir.suku.push(suku);
        akhir.w += suku.w;
      } else {
        kata.push({ suku: [suku], w: suku.w, rapat: !baru });
      }
      baru = false;
    }
  }

  const baris: { kiri: number; kata: typeof kata }[] = [{ kiri: o.tepi.kiri + jorok, kata: [] }];
  let lebar = 0;
  for (const s of kata) {
    let akhir = baris[baris.length - 1];
    const jarak = akhir.kata.length && !s.rapat ? spasiRapat : 0;
    if (akhir.kata.length && lebar + jarak + s.w > o.tepi.kanan - akhir.kiri) {
      akhir = { kiri: o.tepi.kiri, kata: [] };
      baris.push(akhir);
      lebar = 0;
    } else {
      lebar += jarak;
    }
    lebar += s.w;
    akhir.kata.push(s);
  }
  baris.forEach((b, i) => {
    const total = b.kata.reduce((n, s) => n + s.w, 0);
    const jumlahCelah = b.kata.filter((s, n) => n > 0 && !s.rapat).length;
    const terakhir = i === baris.length - 1;
    const celah =
      terakhir || !rataKanan ? spasiKata : (o.tepi.kanan - b.kiri - total) / Math.max(jumlahCelah, 1);
    let x = b.kiri;
    b.kata.forEach((s, n) => {
      if (n > 0 && !s.rapat) x += celah;
      for (const p of s.suku) {
        k.teks(x, o.y + i * o.spasi, p.t, ukuran, p.tebal, p.miring);
        x += p.w;
      }
    });
  });
  return o.y + (baris.length - 1) * o.spasi;
}
