import { rapikan, type DataBerkas } from "./data";
import { PRODI } from "./pejabat";
import { NAMA_PERAN, type Peran } from "./periksa";

export type JenisPesan = "bimbingan" | "seminar" | "pengingat" | "tanda-tangan" | "berkas" | "validator";
export type Acara = "Seminar Proposal" | "Seminar Hasil" | "Ujian Skripsi";
/** Validator hanya ada di pesan, tidak di isian lembar. */
export type PeranPesan = Peran | "validator";
export const NAMA_PERAN_PESAN: Record<PeranPesan, string> = { ...NAMA_PERAN, validator: "Validator" };
export type RincianPesan = {
  peran: PeranPesan;
  sapaan: "Bapak" | "Ibu";
  acara: Acara;
  /** Format isian tanggal dan jam di browser: 2026-12-28 dan 09:00. */
  tanggal: string;
  jam: string;
  tempat: string;
};

/** `acara` menandai pesan yang butuh nama acara, jadwal, dan tempat. */
export const JENIS_PESAN: { kode: JenisPesan; nama: string; acara: boolean }[] = [
  { kode: "bimbingan", nama: "Minta jadwal bimbingan", acara: false },
  { kode: "seminar", nama: "Undangan seminar atau ujian", acara: true },
  { kode: "pengingat", nama: "Pengingat hari seminar", acara: true },
  { kode: "tanda-tangan", nama: "Minta tanda tangan", acara: false },
  { kode: "berkas", nama: "Mengirim naskah", acara: false },
  { kode: "validator", nama: "Minta kesediaan jadi validator", acara: false },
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
  const { sapaan } = r;
  const peran = NAMA_PERAN_PESAN[r.peran];
  const jadwal = [
    `Hari/tanggal: ${hariTanggal(r.tanggal)}`,
    `Pukul: ${r.jam ? r.jam.replace(":", ".") : "[jam]"} WITA`,
    `Tempat: ${isi(r.tempat, "tempat atau tautan")}`,
  ].join("\n");

  const pokok: Record<JenisPesan, string> = {
    bimbingan: `Saya ingin memohon waktu ${sapaan} selaku ${peran} untuk bimbingan skripsi. Kapan dan di mana ${sapaan} berkenan saya temui?`,
    seminar: `Saya bermaksud mengundang ${sapaan} selaku ${peran} untuk hadir pada ${r.acara} saya:\n\n${jadwal}\n\nUndangan resmi dan naskahnya akan saya lampirkan setelah pesan ini.`,
    pengingat: `Izin mengingatkan jadwal ${r.acara} saya dengan ${sapaan} selaku ${peran}:\n\n${jadwal}`,
    "tanda-tangan": `Saya ingin memohon tanda tangan ${sapaan} selaku ${peran} pada berkas skripsi saya. Kapan dan di mana ${sapaan} berkenan saya temui?`,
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

/** WhatsApp meminta pengguna memilih kontak dosennya sendiri. */
export const tautanWa = (pesan: string) => `https://wa.me/?text=${encodeURIComponent(pesan)}`;
