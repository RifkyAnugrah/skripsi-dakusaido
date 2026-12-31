import { rapikan, type DataBerkas } from "./data";
import { PRODI } from "./pejabat";
import { NAMA_PERAN_UTAMA, type PeranUtama } from "./periksa";

export type JenisPesan = "bimbingan" | "seminar" | "pengingat" | "tanda-tangan" | "berita-acara" | "berkas" | "validator" | "plagiarisme";
export type Acara = "Seminar Proposal" | "Seminar Hasil" | "Ujian Skripsi";
/** Di pesan, validator cukup satu pilihan; isian lembar membedakan Validator I dan II. */
export type PeranPesan = PeranUtama | "validator";
export const NAMA_PERAN_PESAN: Record<PeranPesan, string> = { ...NAMA_PERAN_UTAMA, validator: "Validator" };
export type RincianPesan = {
  peran: PeranPesan;
  sapaan: "Bapak" | "Ibu";
  acara: Acara;
  /** Format isian tanggal dan jam di browser: 2026-12-28 dan 09:00. */
  tanggal: string;
  jam: string;
  tempat: string;
};

type Tujuan = {
  /** Sebutan di halaman web. */
  nama: string;
  /** Di dalam pesan ditulis lengkap: sapaan, lalu nama panggilannya. */
  sapaan: RincianPesan["sapaan"];
  panggilan: string;
  /** Angka saja, diawali kode negara, untuk tautan WhatsApp. */
  nomor: string;
  tampil: string;
};
/** Yang mengecek plagiarisme naskah. Ganti di sini bila orang atau nomornya berubah. */
export const PEMERIKSA_NASKAH: Tujuan = {
  nama: "Pak Miftach",
  sapaan: "Bapak",
  panggilan: "Miftach",
  nomor: "6285656227888",
  tampil: "+62 856-5622-7888",
};

/**
 * `acara` menandai pesan yang butuh nama acara, dan `jadwal` yang butuh waktu dan tempatnya juga.
 * `tujuan` diisi bila penerimanya selalu sama, jadi dosennya tidak perlu dipilih.
 */
export const JENIS_PESAN: { kode: JenisPesan; nama: string; acara?: true; jadwal?: true; tujuan?: Tujuan }[] = [
  { kode: "bimbingan", nama: "Minta jadwal bimbingan" },
  { kode: "seminar", nama: "Undangan seminar atau ujian", acara: true, jadwal: true },
  { kode: "pengingat", nama: "Pengingat hari seminar", acara: true, jadwal: true },
  { kode: "tanda-tangan", nama: "Minta tanda tangan" },
  { kode: "berita-acara", nama: "Tanda tangan berita acara", acara: true },
  { kode: "berkas", nama: "Mengirim naskah" },
  { kode: "validator", nama: "Minta kesediaan jadi validator" },
  { kode: "plagiarisme", nama: "Cek plagiarisme naskah", tujuan: PEMERIKSA_NASKAH },
];

export const DAFTAR_ACARA: Acara[] = ["Seminar Proposal", "Seminar Hasil", "Ujian Skripsi"];

const MAKASSAR = "Asia/Makassar";

/** Jam dan hari di Makassar, walau perangkat pengguna memakai zona waktu lain. */
export function waktuMakassar(kini: Date) {
  const bagian = new Intl.DateTimeFormat("en-US", {
    timeZone: MAKASSAR,
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(kini);
  const ambil = (jenis: string) => bagian.find((b) => b.type === jenis)?.value ?? "";
  return { jam: Number(ambil("hour")), akhirPekan: ["Sat", "Sun"].includes(ambil("weekday")) };
}

export function jamKerja(kini: Date): boolean {
  const { jam, akhirPekan } = waktuMakassar(kini);
  return !akhirPekan && jam >= 8 && jam < 17;
}

export function salam(jam: number): string {
  if (jam >= 4 && jam < 11) return "Selamat pagi";
  if (jam >= 11 && jam < 15) return "Selamat siang";
  if (jam >= 15 && jam < 18) return "Selamat sore";
  return "Selamat malam";
}

function hariTanggal(tanggal: string): string {
  const t = new Date(`${tanggal}T00:00:00Z`);
  if (!tanggal || Number.isNaN(t.getTime())) return "[hari dan tanggal]";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: "UTC" }).format(t);
}

const PENANDA = [
  "nama",
  "NIM",
  "program studi",
  "judul skripsi",
  "hari dan tanggal",
  "jam",
  "tempat atau tautan",
];

/** Bagian pesan yang masih berupa kurung siku dan belum diisi. */
export const yangKosong = (pesan: string) => PENANDA.filter((p) => pesan.includes(`[${p}]`));

/** Isian yang masih kosong tampil dalam kurung siku supaya terlihat harus dilengkapi. */
export function susunPesan(jenis: JenisPesan, data: DataBerkas, r: RincianPesan, jam: number): string {
  const isi = (teks: string, ganti: string) => rapikan(teks) || `[${ganti}]`;
  const prodi = data.prodi ? PRODI[data.prodi].nama : "[program studi]";
  // Format pesannya sudah ditentukan, jadi tidak memakai salam dan penutup yang lain.
  if (jenis === "plagiarisme") {
    const { sapaan, panggilan } = PEMERIKSA_NASKAH;
    const judul = rapikan(data.judul);
    return [
      "Assalamu'alaikum warahmatullahi wabarakatuh.",
      `Mohon maaf mengganggu waktunya, ${sapaan} ${panggilan}. Perkenalkan, saya ${isi(data.nama, "nama")}, NIM ${isi(data.nim, "NIM")}, mahasiswa Program Studi ${prodi}.`,
      `Saya bermaksud memohon bantuan ${sapaan} untuk melakukan cek plagiarisme naskah skripsi saya${judul && ` yang berjudul "${judul}"`}. Apabila ${sapaan} berkenan, mohon arahan mengenai waktu dan cara pengiriman naskahnya.`,
      `Atas perhatian dan bantuan ${sapaan}, saya ucapkan terima kasih.\nWassalamu'alaikum warahmatullahi wabarakatuh.`,
    ].join("\n\n");
  }
  const { sapaan } = r;
  const peran = NAMA_PERAN_PESAN[r.peran];
  const jadwal = [
    `Hari/tanggal: ${hariTanggal(r.tanggal)}`,
    `Pukul: ${r.jam ? r.jam.replace(":", ".") : "[jam]"} WITA`,
    `Tempat: ${isi(r.tempat, "tempat atau tautan")}`,
  ].join("\n");

  const pokok: Record<typeof jenis, string> = {
    bimbingan: `Saya ingin memohon waktu ${sapaan} selaku ${peran} untuk bimbingan skripsi. Kapan dan di mana ${sapaan} berkenan saya temui?`,
    seminar: `Saya bermaksud mengundang ${sapaan} selaku ${peran} untuk hadir pada ${r.acara} saya:\n\n${jadwal}\n\nUndangan resmi dan naskahnya akan saya lampirkan setelah pesan ini. Izin bertanya, apakah ${sapaan} juga ingin dikirimi naskah cetaknya?`,
    pengingat: `Izin mengingatkan jadwal ${r.acara} saya dengan ${sapaan} selaku ${peran}:\n\n${jadwal}`,
    "tanda-tangan": `Saya ingin memohon tanda tangan ${sapaan} selaku ${peran} pada berkas skripsi saya. Kapan dan di mana ${sapaan} berkenan saya temui?`,
    "berita-acara": `Saya ingin memohon tanda tangan ${sapaan} selaku ${peran} pada berita acara ${r.acara} saya. Kapan dan di mana ${sapaan} berkenan saya temui?\n\nTabe ${sapaan}, untuk nilainya apakah ditulis di berita acara, ataukah ${sapaan} input melalui MY SAMS?`,
    berkas: `Izin mengirimkan naskah skripsi saya untuk ${sapaan} periksa selaku ${peran}. Berkasnya saya lampirkan setelah pesan ini.`,
    validator: `Saya ingin memohon kesediaan ${sapaan} menjadi validator instrumen penelitian saya. Jika ${sapaan} berkenan, saya akan mengusulkan nama ${sapaan} ke sekretaris jurusan.`,
  };

  return [
    `${salam(jam)}, ${sapaan}. Mohon maaf mengganggu waktunya.`,
    `Saya ${isi(data.nama, "nama")}, NIM ${isi(data.nim, "NIM")}, mahasiswa ${prodi}, dengan judul skripsi "${isi(data.judul, "judul skripsi")}".`,
    pokok[jenis],
    `Terima kasih atas perhatian dan waktu ${sapaan}.`,
  ].join("\n\n");
}

/**
 * Tanpa nomor, WhatsApp meminta pengguna memilih kontak dosennya sendiri.
 * Tidak memakai wa.me karena pengalihannya merusak emoji di dalam pesan.
 */
export const tautanWa = (pesan: string, nomor?: string) =>
  `https://api.whatsapp.com/send?${nomor ? `phone=${nomor}&` : ""}text=${encodeURIComponent(pesan)}`;
