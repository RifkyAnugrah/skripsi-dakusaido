import "server-only";
import { cacheLife } from "next/cache";
import { denganLiburKampus, hariIni, nomorHari, type Libur } from "./kalender";
import { TAHUN_KALENDER } from "./kalender-akademik";

/** Kalender umum "Hari libur di Indonesia" dari Google; tidak butuh kunci API. */
const KALENDER_GOOGLE =
  "https://calendar.google.com/calendar/ical/id.indonesian%23holiday%40group.v.calendar.google.com/public/basic.ics";
const BATAS_TUNGGU = 8_000;
const SETAHUN = 366;
/** Liburan panjang yang sedang berjalan harus terbaca dari hari pertamanya. */
const SEBELUMNYA = 21;

/** Satu-satunya nama yang belum diterjemahkan Google. */
const TERJEMAHAN: Record<string, string> = { "Joint Holiday for Good Friday": "Cuti Bersama Wafat Isa Almasih" };

/**
 * Hari libur nasional, cuti bersama, dan libur kampus sampai setahun ke depan, diperbarui tiap hari.
 * Bila Google tidak menjawab, yang dipakai hanya libur kampus dan segera dicoba lagi.
 */
export async function ambilLibur(): Promise<Libur[]> {
  "use cache";
  try {
    const jawaban = await fetch(KALENDER_GOOGLE, { signal: AbortSignal.timeout(BATAS_TUNGGU) });
    if (!jawaban.ok) throw new Error(`Google Kalender menjawab ${jawaban.status}.`);
    const semua = bacaKalender(await jawaban.text());
    if (semua.length === 0) throw new Error("Tidak ada hari libur di Google Kalender.");
    cacheLife("days");
    const kini = hariIni();
    // Kalender akademik menampilkan libur setahun penuh, termasuk yang sudah lewat.
    const awal = Math.min(kini - SEBELUMNYA, nomorHari(`${TAHUN_KALENDER}-01-01`));
    return denganLiburKampus(semua.filter((l) => l.hari >= awal && l.hari <= kini + SETAHUN));
  } catch (e) {
    console.error("Hari libur gagal diambil.", e);
    cacheLife({ stale: 300, revalidate: 600, expire: 86_400 });
    return denganLiburKampus([]);
  }
}

/** Yang diambil hanya "Hari libur nasional"; "Perayaan" seperti Malam Tahun Baru bukan hari libur. */
export function bacaKalender(ics: string): Libur[] {
  const nama = new Map<number, string[]>();
  // Baris panjang di berkas ini dilipat; sambungannya diawali spasi.
  for (const acara of ics.replace(/\r?\n[ \t]/g, "").split("BEGIN:VEVENT").slice(1)) {
    const isi = (kolom: string) => acara.match(new RegExp(`^${kolom}[^:\\r\\n]*:(.*)$`, "m"))?.[1].trim() ?? "";
    if (!isi("DESCRIPTION").startsWith("Hari libur nasional")) continue;
    const mulai = hariDari(isi("DTSTART"));
    const judul = isi("SUMMARY").replace(/\\([,;\\])/g, "$1");
    // DTEND adalah hari sesudah hari terakhirnya.
    for (let h = mulai; h < Math.max(hariDari(isi("DTEND")) || 0, mulai + 1); h++) {
      nama.set(h, [...(nama.get(h) ?? []), TERJEMAHAN[judul] ?? judul]);
    }
  }
  return [...nama].map(([hari, n]) => ({ hari, nama: n.join(" dan ") })).sort((a, b) => a.hari - b.hari);
}

/** 20270105 menjadi nomor hari. */
const hariDari = (t: string) => nomorHari(`${t.slice(0, 4)}-${t.slice(4, 6)}-${t.slice(6, 8)}`);
