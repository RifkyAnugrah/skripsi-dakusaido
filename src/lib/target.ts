import { DUNIA, type Dunia } from "./alur";
import { kondisiHari, nomorHari, type Libur, type Rentang, type Semester } from "./kalender";

type LamaTahap = {
  /** Dalam minggu, kalau bimbingannya rutin. Jumlah keempatnya 30 minggu, muat dari awal bimbingan sampai batas lulus. */
  biasa: number;
  /** Dalam minggu, paling cepat yang masih masuk akal. Dipakai di rencana darurat. */
  darurat: number;
  /** Tampil di rencana darurat. */
  caraCepat: string[];
};

/** Semua lamanya perkiraan. Tahap sesudah Ujian Tutup tidak punya tenggat karena sudah lulus. */
const LAMA_TAHAP: Record<string, LamaTahap> = {
  judul: {
    biasa: 3,
    darurat: 2,
    caraCepat: [
      "Bawa 3 pilihan judul sekaligus ke Penasihat Akademik.",
      "Pilih judul yang datanya mudah kamu dapat.",
      "Sambil menunggu SK Pembimbing, mulai susun Bab I sampai Bab III.",
    ],
  },
  proposal: {
    biasa: 8,
    darurat: 5,
    caraCepat: [
      "Minta jadwal bimbingan tetap tiap minggu, dan bawa hasil revisi setiap bertemu.",
      "Ikuti 5 seminar proposal sejak minggu pertama.",
      "Siapkan PPT dan berkas pendaftaran sambil menunggu tanda tangan pembimbing.",
    ],
  },
  hasil: {
    biasa: 14,
    darurat: 8,
    caraCepat: [
      "Hubungi calon validator dan tempat penelitian sambil merevisi proposal.",
      "Susun Bab IV sambil mengumpulkan data, dan ikuti 5 seminar hasil sejak awal.",
      "Begitu 1 pembimbing menandatangani lembar pengesahan, langsung urus cek plagiarisme, finalisasi nilai, bebas lab, dan bebas pustaka.",
    ],
  },
  tutup: {
    biasa: 5,
    darurat: 3,
    caraCepat: [
      "Selesaikan revisi dari seminar hasil di minggu pertama.",
      "Siapkan berkas pendaftaran ujian sambil menunggu tanda tangan.",
      "Ajukan finalisasi nilai akhir sehari setelah ujian.",
    ],
  },
};

/** `akhir` adalah tenggatnya. */
export type Target = Rentang & { dunia: Dunia };

const jumlah = (angka: number[]) => angka.reduce((a, b) => a + b, 0);

/** Yang jatuh di hari libur dimajukan ke hari bimbingan sebelumnya. */
function hariBimbinganTerakhir(libur: Libur[], hari: number): number {
  let h = hari;
  while (kondisiHari(libur, h) !== "bisa") h--;
  return h;
}

/** Tahap berurutan mulai dari `awal`; `lama` dalam hari. Tenggat terakhir tidak digeser. */
function susunTarget(tahap: Dunia[], lama: number[], awal: number, libur: Libur[]): Target[] {
  const tenggat = tahap.map((_, i) => {
    const akhir = awal + Math.round(jumlah(lama.slice(0, i + 1)));
    return i === tahap.length - 1 ? akhir : hariBimbinganTerakhir(libur, akhir);
  });
  return tahap.map((dunia, i) => ({ dunia, awal: i === 0 ? awal : tenggat[i - 1] + 1, akhir: tenggat[i] }));
}

/** Tenggat tiap tahap, dihitung mundur dari batas lulus. */
export function targetLulus({ mulai, batas }: Semester, libur: Libur[]): Target[] {
  const tahap = DUNIA.filter((d) => d.kode in LAMA_TAHAP);
  const lama = tahap.map((d) => LAMA_TAHAP[d.kode].biasa * 7);
  const [pertama, ...sisanya] = susunTarget(tahap, lama, nomorHari(batas) - jumlah(lama), libur);
  return [{ ...pertama, awal: nomorHari(mulai) }, ...sisanya];
}

export type RencanaDarurat = {
  /** `mustahil` berarti batas lulus tetap lewat walau semua tahap dikerjakan secepatnya. */
  keadaan: "cukup" | "padat" | "mustahil";
  tahap: (Target & { hariBiasa: number; caraCepat: string[] })[];
  /** Hari terakhir untuk mulai supaya batas lulusnya masih terkejar. */
  mulaiTerakhir: number;
};

/** Membagi waktu dari `mulai` sampai batas lulus untuk tahap yang belum selesai. */
export function rencanaDarurat({ batas }: Semester, libur: Libur[], mulai: number, belum: Dunia[]): RencanaDarurat {
  const biasa = belum.map((d) => LAMA_TAHAP[d.kode].biasa * 7);
  const darurat = belum.map((d) => LAMA_TAHAP[d.kode].darurat * 7);
  const waktu = nomorHari(batas) - mulai;
  // 0 berarti semua tahap secepat mungkin, 1 berarti selama biasanya.
  const longgar = (waktu - jumlah(darurat)) / (jumlah(biasa) - jumlah(darurat));
  const lama = darurat.map((d, i) => d + (biasa[i] - d) * Math.min(Math.max(longgar, 0), 1));
  return {
    keadaan: longgar < 0 ? "mustahil" : longgar < 1 ? "padat" : "cukup",
    tahap: susunTarget(belum, lama, mulai, libur).map((t, i) => ({
      ...t,
      hariBiasa: biasa[i],
      caraCepat: LAMA_TAHAP[t.dunia.kode].caraCepat,
    })),
    mulaiTerakhir: hariBimbinganTerakhir(libur, nomorHari(batas) - jumlah(darurat)),
  };
}
