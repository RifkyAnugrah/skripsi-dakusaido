/**
 * Kerangka bab dan subbab proposal dan skripsi menurut Panduan Tugas Akhir UNM 2025:
 * bagian 4.1.1 untuk proposal dan 4.2.1 untuk skripsi. Teksnya disalin apa adanya dari panduan,
 * kecuali yang diberi catatan. Bila panduan berubah, cukup ubah berkas ini.
 */

export type Fase = "proposal" | "skripsi";

export const FASE: Record<Fase, { nama: string; jumlahBab: number }> = {
  proposal: { nama: "Proposal (Bab I–III)", jumlahBab: 3 },
  skripsi: { nama: "Skripsi (Bab I–V)", jumlahBab: 5 },
};

export type KodeJenis =
  | "eksperimen-pendidikan"
  | "eksperimen-sains"
  | "eksperimen-humaniora"
  | "survei"
  | "murni"
  | "kualitatif"
  | "subjek-tunggal"
  | "mixed-method"
  | "rnd"
  | "prototipe"
  | "ptk"
  | "ddr";

export type KodeGrup = "kuantitatif" | "kualitatif" | "mixed-method" | "rnd" | "prototipe" | "ptk" | "ddr";

/** Urutan pilihan di halaman. Grup dengan lebih dari satu jenis menampilkan pilihan kedua. */
export const GRUP: { kode: KodeGrup; nama: string; jenis: { kode: KodeJenis; nama: string }[] }[] = [
  {
    kode: "kuantitatif",
    nama: "Kuantitatif",
    jenis: [
      { kode: "eksperimen-pendidikan", nama: "Eksperimen bidang pendidikan" },
      { kode: "eksperimen-sains", nama: "Eksperimen bidang sains" },
      { kode: "eksperimen-humaniora", nama: "Eksperimen bidang humaniora" },
      { kode: "survei", nama: "Survei" },
      { kode: "murni", nama: "Penelitian murni" },
    ],
  },
  {
    kode: "kualitatif",
    nama: "Kualitatif",
    jenis: [
      { kode: "kualitatif", nama: "Kualitatif" },
      { kode: "subjek-tunggal", nama: "Subjek tunggal (single-subject research)" },
    ],
  },
  { kode: "mixed-method", nama: "Mixed method", jenis: [{ kode: "mixed-method", nama: "Mixed method" }] },
  { kode: "rnd", nama: "R&D (research and development)", jenis: [{ kode: "rnd", nama: "R&D" }] },
  { kode: "prototipe", nama: "Prototipe", jenis: [{ kode: "prototipe", nama: "Prototipe" }] },
  { kode: "ptk", nama: "PTK (penelitian tindakan kelas)", jenis: [{ kode: "ptk", nama: "PTK" }] },
  { kode: "ddr", nama: "DDR (design research)", jenis: [{ kode: "ddr", nama: "DDR" }] },
];

export const SEMUA_JENIS = GRUP.flatMap((g) => g.jenis.map((j) => ({ ...j, grup: g })));
export const cariJenis = (kode: string) => SEMUA_JENIS.find((j) => j.kode === kode);

/** Nama pendek untuk nama berkas Word. */
export const NAMA_BERKAS_JENIS: Record<KodeJenis, string> = {
  "eksperimen-pendidikan": "Eksperimen-Pendidikan",
  "eksperimen-sains": "Eksperimen-Sains",
  "eksperimen-humaniora": "Eksperimen-Humaniora",
  survei: "Survei",
  murni: "Penelitian-Murni",
  kualitatif: "Kualitatif",
  "subjek-tunggal": "Subjek-Tunggal",
  "mixed-method": "Mixed-Method",
  rnd: "RnD",
  prototipe: "Prototipe",
  ptk: "PTK",
  ddr: "DDR",
};

/** Subbab dari panduan. Akhiran " (jika ada)" berarti subbab itu boleh tidak dipakai. */
type Rancangan = { judul: string; sub: string[] };

const JIKA_ADA = " (jika ada)";

const BAB_IV: Rancangan = { judul: "HASIL PENELITIAN DAN PEMBAHASAN", sub: ["Hasil Penelitian", "Pembahasan"] };
const BAB_V: Rancangan = { judul: "KESIMPULAN DAN SARAN", sub: ["Kesimpulan", "Saran"] };

const pendahuluan = (...sub: string[]): Rancangan => ({ judul: "PENDAHULUAN", sub });
const tinjauan = (...sub: string[]): Rancangan => ({ judul: "TINJAUAN PUSTAKA", sub });
const metode = (...sub: string[]): Rancangan => ({ judul: "METODE PENELITIAN", sub });

const BAB_I_UMUM = pendahuluan("Latar Belakang", "Rumusan Masalah", "Tujuan Penelitian", "Manfaat Penelitian");

const METODE_EKSPERIMEN: Record<"pendidikan" | "sains" | "humaniora", (f: Fase) => Rancangan> = {
  pendidikan: () =>
    metode(
      "Jenis Penelitian",
      "Waktu dan Tempat Penelitian",
      "Desain Penelitian",
      "Populasi dan Sampel",
      "Definisi Operasional Variabel",
      "Instrumen dan Perangkat Pembelajaran",
      "Prosedur Penelitian",
      "Teknik Pengumpulan Data",
      "Teknik Analisis Data",
    ),
  sains: (f) =>
    metode(
      "Jenis Penelitian",
      "Waktu dan Tempat Penelitian",
      "Desain Penelitian",
      f === "proposal" ? "Objek Penelitian/Unit Perlakuan/Sumber Data" : "Objek Penelitian/Unit Perlakuan",
      "Alat dan Bahan",
      "Prosedur Penelitian",
      "Teknik Pengumpulan Data",
      "Teknik Analisis Data",
    ),
  humaniora: () =>
    metode(
      "Jenis Penelitian",
      "Waktu dan Tempat Penelitian",
      "Desain Penelitian",
      "Kriteria Partisipan",
      "Material dan Aparatus",
      "Pilot Study",
      "Cek Manipulasi",
      "Prosedur Eksperimen",
      "Teknik Analisis Data",
    ),
};

/** Di proposal hipotesis boleh tidak ada; di skripsi tertulis tanpa keterangan itu. */
const tinjauanKuantitatif = (f: Fase) =>
  tinjauan("Kajian Pustaka", "Kerangka Pikir", f === "proposal" ? `Hipotesis${JIKA_ADA}` : "Hipotesis");

const eksperimen = (bidang: keyof typeof METODE_EKSPERIMEN) => (f: Fase) => [
  BAB_I_UMUM,
  tinjauanKuantitatif(f),
  METODE_EKSPERIMEN[bidang](f),
];

const MIXED_METHOD: Rancangan[] = [
  pendahuluan(
    "Latar Belakang Masalah",
    "Rumusan Masalah",
    "Tujuan Penelitian",
    "Manfaat Penelitian",
    "Ruang Lingkup Penelitian",
    "Definisi Istilah",
  ),
  tinjauan("Kajian Teori", "Penelitian Relevan", "Kerangka Berpikir", "Hipotesis Penelitian"),
  metode(
    "Pendekatan dan Jenis Penelitian",
    "Subjek dan Lokasi Penelitian",
    "Prosedur Penelitian",
    "Teknik Pengumpulan Data",
    "Instrumen Pengumpulan Data",
    "Validitas dan Reliabilitas Instrumen",
    "Teknik Analisis Data",
  ),
];

const RND: Rancangan[] = [
  pendahuluan("Latar Belakang", "Rumusan Masalah", "Tujuan Penelitian", "Manfaat Penelitian", "Batasan Istilah"),
  tinjauan("Kajian Pustaka", "Kerangka Konseptual", "Model Hipotetik"),
  metode(
    "Jenis Penelitian",
    "Waktu dan Tempat Penelitian",
    "Desain Penelitian",
    "Subjek Penelitian",
    "Instrumen dan Perangkat Pembelajaran",
    "Prosedur Penelitian",
    "Teknik Pengumpulan Data",
    "Teknik Analisis Data",
  ),
];

const PROTOTIPE: Rancangan[] = [
  pendahuluan("Latar Belakang Masalah", "Rumusan Masalah", "Tujuan Penelitian", "Manfaat Penelitian"),
  tinjauan("Kerangka Teori", "Penelitian yang Relevan", "Kerangka Konsep"),
  metode("Jenis Penelitian", "Model Pengembangan Prototipe", "Alat dan Bahan", "Prosedur Pengembangan"),
];

const PTK: Rancangan[] = [
  pendahuluan("Latar Belakang", "Rumusan Masalah", "Tujuan Penelitian", "Manfaat Penelitian", "Batasan Istilah"),
  tinjauan("Kajian Pustaka", "Kerangka Pikir", "Hipotesis Tindakan"),
  metode(
    "Jenis Penelitian",
    "Waktu dan Tempat Penelitian",
    "Desain Penelitian",
    "Subjek Penelitian",
    "Instrumen dan Perangkat Pembelajaran",
    "Prosedur Penelitian",
    "Teknik Pengumpulan Data",
    "Teknik Analisis Data",
    "Indikator Keberhasilan",
  ),
];

const DDR: Rancangan[] = [
  pendahuluan(
    "Latar Belakang Masalah",
    "Rumusan Masalah",
    "Tujuan Penelitian",
    "Manfaat Penelitian",
    "Ruang Lingkup Penelitian",
    "Definisi Istilah",
  ),
  tinjauan(
    "Teori Belajar",
    "Konsep DDR",
    "Penelitian Terdahulu",
    "Kerangka Berpikir",
    "Hipotesis Desain Pembelajaran",
  ),
  metode(
    "Pendekatan dan Jenis Penelitian",
    "Subjek Penelitian",
    "Prosedur Penelitian",
    "Teknik Pengumpulan Data",
    "Instrumen Pengumpulan Data",
    "Validitas dan Reliabilitas Instrumen",
    "Teknik Analisis Data",
  ),
];

const MURNI: Rancangan[] = [
  pendahuluan("Latar Belakang", "Rumusan Masalah", "Pertanyaan Penelitian", "Tujuan Penelitian", "Manfaat Penelitian"),
  { judul: "LANDASAN TEORI", sub: ["Teori Rujukan", "Pendalaman/Pengembangan Teori"] },
  metode("Jenis Penelitian", "Waktu dan Tempat Penelitian", "Sumber Data", "Prosedur Penelitian", "Teknik Analisis Data"),
];

/** Bab I–III tiap jenis. Bab IV–V skripsi sama untuk semua jenis. */
const BAB_AWAL: Record<KodeJenis, (f: Fase) => Rancangan[]> = {
  "eksperimen-pendidikan": eksperimen("pendidikan"),
  "eksperimen-sains": eksperimen("sains"),
  "eksperimen-humaniora": eksperimen("humaniora"),
  survei: (f) => [
    BAB_I_UMUM,
    tinjauanKuantitatif(f),
    metode(
      "Jenis Penelitian",
      "Waktu dan Tempat Penelitian",
      "Desain Penelitian",
      "Populasi dan Sampel",
      "Definisi Operasional Variabel",
      "Instrumen Penelitian",
      "Prosedur Penelitian",
      "Teknik Pengumpulan Data",
      "Teknik Analisis Data",
    ),
  ],
  murni: () => MURNI,
  kualitatif: (f) =>
    f === "proposal"
      ? [
          pendahuluan("Latar Belakang Masalah", "Fokus Penelitian", "Tujuan Penelitian", "Manfaat Penelitian"),
          tinjauan("Kerangka Teori", "Penelitian yang Relevan", "Kerangka Konsep"),
          metode(
            "Desain Penelitian",
            "Fokus dan Deskripsi Penelitian",
            "Lokasi dan Waktu Penelitian",
            "Subjek Penelitian",
            "Instrumen Penelitian",
            "Teknik Pengumpulan Data",
            "Teknik Analisis Data",
          ),
        ]
      : [
          pendahuluan("Latar Belakang Masalah", "Fokus Penelitian", "Tujuan Penelitian", "Kegunaan Penelitian"),
          tinjauan(),
          metode(
            "Jenis Penelitian",
            "Waktu dan Tempat Penelitian",
            "Sumber Data",
            "Instrumen Penelitian",
            "Teknik Pengumpulan Data",
            "Teknik Analisis Data",
          ),
        ],
  "subjek-tunggal": (f) => [
    pendahuluan(
      "Latar Belakang Masalah",
      "Fokus Penelitian",
      "Tujuan Penelitian",
      f === "proposal" ? "Manfaat Penelitian" : "Kegunaan Penelitian",
    ),
    f === "proposal"
      ? tinjauan("Landasan Teori", "Penelitian Terdahulu", "Kerangka Konseptual")
      : tinjauan("Kerangka Teori", "Penelitian yang Relevan", "Kerangka Konsep"),
    metode(
      "Desain Penelitian",
      "Fokus dan Deskripsi Penelitian",
      "Waktu dan Tempat Penelitian",
      "Subjek Penelitian",
      "Instrumen Penelitian",
      "Teknik Pengumpulan Data",
      "Teknik Analisis Data",
      "Etika Penelitian",
    ),
  ],
  "mixed-method": () => MIXED_METHOD,
  rnd: () => RND,
  prototipe: () => PROTOTIPE,
  ptk: () => PTK,
  ddr: () => DDR,
};

const TIDAK_ADA_SKRIPSI =
  "Panduan tidak memuat sistematika skripsi untuk jenis ini. Bab I–III diambil dari sistematika proposal, Bab IV–V memakai bentuk umum. Konfirmasikan ke pembimbing.";

/** Catatan yang tampil di atas kerangka, karena panduan tidak menuliskannya dengan jelas. */
export function catatanPanduan(fase: Fase, jenis: KodeJenis): string[] {
  const c: string[] = [];
  if (fase === "skripsi" && ["mixed-method", "prototipe", "ddr"].includes(jenis)) c.push(TIDAK_ADA_SKRIPSI);
  if (jenis === "prototipe")
    c.push("Panduan menyerahkan sistematika jenis penelitian di luar daftarnya kepada Ketua Program Studi.");
  if (fase === "skripsi" && jenis === "survei")
    c.push(
      "Di panduan, sistematika skripsi survei menulis subbab A sebagai \"Kerangka Pikir Jenis Penelitian\" dan tidak mencantumkan Teknik Analisis Data. Kerangka ini memakai \"Jenis Penelitian\" dan tetap memuat Teknik Analisis Data seperti proposal. Hapus jika pembimbing meminta.",
    );
  if (fase === "proposal" && jenis === "murni")
    c.push("Panduan hanya memuat sistematika skripsi untuk penelitian murni. Bab I–III proposal disamakan dengannya.");
  if (fase === "skripsi" && jenis === "kualitatif")
    c.push(
      "Panduan menulis tinjauan pustaka skripsi kualitatif berisi konsep-konsep yang sesuai dengan fokus penelitian di Bab I, tanpa subbab tetap. Tambahkan subbabnya sendiri.",
    );
  return c;
}

// ---------------------------------------------------------------------------
// Kerangka yang bisa disunting pengguna
// ---------------------------------------------------------------------------

export type Butir = { id: string; judul: string };
export type Subbab = Butir & { opsional?: boolean; ikut: boolean; anak: Butir[] };
export type Bab = Butir & { sub: Subbab[] };

/** Halaman di luar bab: sampul, daftar isi, daftar pustaka, dan sebagainya. */
export type KodeHalaman =
  | "sampul"
  | "sampul-luar"
  | "halaman-judul"
  | "pengesahan-proposal"
  | "pengesahan-skripsi"
  | "keaslian"
  | "publikasi"
  | "motto"
  | "persembahan"
  | "abstrak"
  | "abstract"
  | "kata-pengantar"
  | "daftar-isi"
  | "daftar-tabel"
  | "daftar-gambar"
  | "daftar-simbol"
  | "daftar-lampiran"
  | "jadwal"
  | "biaya"
  | "pustaka"
  | "lampiran"
  | "riwayat-hidup";

export type Halaman = {
  kode: KodeHalaman;
  judul: string;
  /** Halaman yang di panduan bertanda "jika ada"; nilainya bawaan sakelar. */
  opsional?: boolean;
  /** Lembar di menu Lembar yang membuat halaman ini. */
  lembar?: string;
  /** Halaman yang tidak disebut panduan, tetapi lazim ada di skripsi. */
  tambahan?: boolean;
};

export type Kerangka = {
  bab: Bab[];
  /** Halaman opsional yang ikut ke Word. */
  halaman: Partial<Record<KodeHalaman, boolean>>;
};

/** Lampiran tidak bertanda "jika ada" pada proposal jenis berikut. */
const LAMPIRAN_WAJIB: KodeJenis[] = ["survei", "kualitatif", "subjek-tunggal", "mixed-method", "prototipe"];

export function halamanAwal(fase: Fase): Halaman[] {
  if (fase === "proposal")
    return [
      { kode: "sampul", judul: "PROPOSAL PENELITIAN" },
      { kode: "pengesahan-proposal", judul: "HALAMAN PENGESAHAN", lembar: "pengesahan-proposal" },
      { kode: "daftar-isi", judul: "DAFTAR ISI" },
      { kode: "daftar-tabel", judul: "DAFTAR TABEL", opsional: true },
      { kode: "daftar-gambar", judul: "DAFTAR GAMBAR", opsional: true },
    ];
  return [
    { kode: "sampul-luar", judul: "SAMPUL LUAR" },
    { kode: "halaman-judul", judul: "HALAMAN JUDUL" },
    { kode: "pengesahan-skripsi", judul: "PENGESAHAN SKRIPSI", lembar: "pengesahan-skripsi" },
    { kode: "keaslian", judul: "PERNYATAAN KEASLIAN SKRIPSI" },
    {
      kode: "publikasi",
      judul: "PERSETUJUAN PUBLIKASI UNTUK KEPENTINGAN AKADEMIK",
      lembar: "persetujuan-publikasi",
    },
    // Panduan 4.2.1 dan 4.2.3 tidak menyebut halaman persembahan. Judul dan letaknya (sebelum motto)
    // mengikuti contoh skripsi PTIK 2026 yang sudah jadi.
    { kode: "persembahan", judul: "HALAMAN PERSEMBAHAN", opsional: true, tambahan: true },
    { kode: "motto", judul: "MOTTO", opsional: true },
    { kode: "abstrak", judul: "ABSTRAK" },
    { kode: "abstract", judul: "ABSTRACT" },
    { kode: "kata-pengantar", judul: "KATA PENGANTAR" },
    { kode: "daftar-isi", judul: "DAFTAR ISI" },
    { kode: "daftar-tabel", judul: "DAFTAR TABEL", opsional: true },
    { kode: "daftar-gambar", judul: "DAFTAR GAMBAR", opsional: true },
    { kode: "daftar-simbol", judul: "DAFTAR SIMBOL DAN SINGKATAN", opsional: true },
    { kode: "daftar-lampiran", judul: "DAFTAR LAMPIRAN" },
  ];
}

export function halamanAkhir(fase: Fase, jenis: KodeJenis): Halaman[] {
  if (fase === "proposal")
    return [
      { kode: "jadwal", judul: "JADWAL PENELITIAN" },
      { kode: "biaya", judul: "RENCANA BIAYA", opsional: true },
      { kode: "pustaka", judul: "DAFTAR PUSTAKA" },
      { kode: "lampiran", judul: "LAMPIRAN", opsional: !LAMPIRAN_WAJIB.includes(jenis) },
    ];
  return [
    { kode: "pustaka", judul: "DAFTAR PUSTAKA" },
    { kode: "lampiran", judul: "LAMPIRAN" },
    { kode: "riwayat-hidup", judul: "DAFTAR RIWAYAT HIDUP" },
  ];
}

/** Bawaan sakelar halaman opsional: yang jarang dipakai dimatikan. */
const HALAMAN_MATI: KodeHalaman[] = ["biaya", "daftar-simbol"];

let nomorId = 0;
export const idBaru = () => `b${Date.now().toString(36)}${(nomorId++).toString(36)}`;

export function kerangkaPanduan(fase: Fase, jenis: KodeJenis): Kerangka {
  const rancangan = [...BAB_AWAL[jenis](fase), ...(fase === "skripsi" ? [BAB_IV, BAB_V] : [])];
  const bab = rancangan.map((r, i) => ({
    id: `bab${i + 1}`,
    judul: r.judul,
    sub: r.sub.map((s, j) => {
      const opsional = s.endsWith(JIKA_ADA);
      return {
        id: `bab${i + 1}-${j + 1}`,
        judul: opsional ? s.slice(0, -JIKA_ADA.length) : s,
        ...(opsional && { opsional }),
        ikut: true,
        anak: [],
      };
    }),
  }));
  const halaman: Kerangka["halaman"] = {};
  for (const h of [...halamanAwal(fase), ...halamanAkhir(fase, jenis)])
    if (h.opsional) halaman[h.kode] = !HALAMAN_MATI.includes(h.kode);
  return { bab, halaman };
}

export const ROMAWI = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
export const hurufSubbab = (i: number) => String.fromCharCode(65 + i);

/** Subbab yang ikut ke Word, beserta nomor hurufnya yang dihitung ulang. */
export const subbabIkut = (bab: Bab) => bab.sub.filter((s) => s.ikut);

/**
 * Memeriksa kerangka dari penyimpanan; bentuk yang tidak dikenali dibuang supaya halaman tidak rusak.
 */
export function rapikanKerangka(isi: unknown, fase: Fase): Kerangka | undefined {
  if (!isi || typeof isi !== "object") return undefined;
  const k = isi as Kerangka;
  if (!Array.isArray(k.bab) || k.bab.length !== FASE[fase].jumlahBab) return undefined;
  const teks = (t: unknown) => (typeof t === "string" ? t.slice(0, 200) : "");
  const butir = (b: unknown): Butir | undefined =>
    b && typeof b === "object" && typeof (b as Butir).id === "string"
      ? { id: (b as Butir).id, judul: teks((b as Butir).judul) }
      : undefined;
  const bab: Bab[] = [];
  for (const b of k.bab) {
    const dasar = butir(b);
    if (!dasar || !Array.isArray((b as Bab).sub)) return undefined;
    const sub: Subbab[] = [];
    for (const s of (b as Bab).sub) {
      const d = butir(s);
      if (!d) continue;
      sub.push({
        ...d,
        ...((s as Subbab).opsional && { opsional: true }),
        ikut: (s as Subbab).ikut !== false,
        anak: Array.isArray((s as Subbab).anak)
          ? (s as Subbab).anak.map(butir).filter((a): a is Butir => !!a).slice(0, 30)
          : [],
      });
    }
    bab.push({ ...dasar, sub: sub.slice(0, 40) });
  }
  const halaman: Kerangka["halaman"] = {};
  if (k.halaman && typeof k.halaman === "object")
    for (const [kode, nilai] of Object.entries(k.halaman))
      if (typeof nilai === "boolean") halaman[kode as KodeHalaman] = nilai;
  return { bab, halaman };
}
