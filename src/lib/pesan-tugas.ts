import { DUNIA, type Tugas } from "./alur";
import { DAFTAR_ACARA, NAMA_PERAN_PESAN, type Acara, type PeranPesan, type RincianPesan } from "./pesan";

const ACARA: Record<string, Acara> = {
  proposal: "Seminar Proposal",
  hasil: "Seminar Hasil",
  tutup: "Ujian Skripsi",
};

/** Dosen pertama yang disebut di judul tugas; tugas untuk semua dosen mulai dari Pembimbing I. */
function peranTugas({ judul, pesan }: Tugas): PeranPesan {
  if (pesan === "validator") return "validator";
  if (/Pembimbing II/.test(judul)) return "pembimbing2";
  if (/Penguji I\b/.test(judul)) return "penguji1";
  return "pembimbing1";
}

/** Alamat /pesan yang langsung memilih jenis pesan, dosen, dan acara sesuai tugasnya. */
export function tautanPesan(tugas: Tugas): string {
  const dunia = DUNIA.find((d) => d.tugas.some((t) => t.id === tugas.id));
  const isi = new URLSearchParams({ peran: peranTugas(tugas) });
  const acara = dunia && ACARA[dunia.kode];
  if (acara) isi.set("acara", acara);
  return `/pesan?${isi}#${tugas.pesan}`;
}

/** Yang tidak dikenal diabaikan, jadi tautan lama tanpa pilihan tetap berfungsi. */
export function rincianDariAlamat(alamat: string): Partial<RincianPesan> {
  const isi = new URLSearchParams(alamat);
  const peran = isi.get("peran");
  const acara = DAFTAR_ACARA.find((a) => a === isi.get("acara"));
  return {
    ...(peran && Object.hasOwn(NAMA_PERAN_PESAN, peran) && { peran: peran as PeranPesan }),
    ...(acara && { acara }),
  };
}
