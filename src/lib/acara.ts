import {
  hariBimbingan,
  liburanBerikut,
  nomorHari,
  SEMESTER,
  tanggalBerhari,
  tanggalIso,
  tanggalPanjang,
  type Libur,
  type Rentang,
} from "./kalender";
import { logoLibur, type NamaLogo } from "./logo-kalender";

/** Tanggal yang bisa dimasukkan ke Google Calendar. */
export type AcaraKalender = Rentang & { id: string; judul: string; logo: NamaLogo; keterangan: string };

export function susunAcara(libur: Libur[]): AcaraKalender[] {
  const acara: AcaraKalender[] = SEMESTER.flatMap(({ nama, mulai, batas, uktBerikutnya: ukt }) => {
    const semester = nama.toLowerCase();
    return [
      {
        id: `mulai-${mulai}`,
        judul: `Mulai bimbingan ${semester}`,
        logo: "konsultasi",
        keterangan: `Batas lulus ${tanggalPanjang(batas)}.`,
        awal: nomorHari(mulai),
        akhir: nomorHari(mulai),
      },
      {
        id: `ukt-${ukt.dari}`,
        judul: `Bayar UKT ${ukt.semester}`,
        logo: "bayar",
        keterangan: `Untuk yang belum lulus sampai ${tanggalPanjang(batas)}.`,
        awal: nomorHari(ukt.dari),
        akhir: nomorHari(ukt.sampai),
      },
      {
        id: `batas-${batas}`,
        judul: `Batas lulus ${semester}`,
        logo: "batas",
        keterangan: "Kalau belum lulus sampai hari ini, kamu harus bayar UKT lagi.",
        awal: nomorHari(batas),
        akhir: nomorHari(batas),
      },
    ];
  });
  for (let l = liburanBerikut(libur, 0); l; l = liburanBerikut(libur, l.akhir + 1)) {
    acara.push({
      id: `libur-${l.awal}`,
      judul: `Kampus libur: ${l.nama}`,
      logo: logoLibur(l.nama),
      keterangan: `Bimbingan lagi hari ${tanggalBerhari(hariBimbingan(libur, l.akhir))}.`,
      awal: l.awal,
      akhir: l.akhir,
    });
  }
  return acara.sort((a, b) => a.awal - b.awal);
}

/** 20270106. */
const tanggalRapat = (hari: number) => tanggalIso(hari).replaceAll("-", "");

const GOOGLE = "https://calendar.google.com/calendar/render";

/** Membuka Google Calendar dengan satu acara yang sudah terisi; bisa dipakai di HP. */
export const tautanAcara = ({ judul, keterangan, awal, akhir }: AcaraKalender) =>
  `${GOOGLE}?${new URLSearchParams({
    action: "TEMPLATE",
    text: judul,
    details: keterangan,
    // Google menghitung tanggal akhirnya tidak ikut.
    dates: `${tanggalRapat(awal)}/${tanggalRapat(akhir + 1)}`,
  })}`;

/** Berlangganan semua acara. Google hanya menerimanya dari komputer, dan alamatnya harus `webcal`. */
export const tautanLangganan = (host: string) =>
  `${GOOGLE}?${new URLSearchParams({ cid: `webcal://${host}/kalender.ics` })}`;

/** Isi `/kalender.ics`, dibaca Google secara berkala. */
export function tulisIcs(acara: AcaraKalender[]): string {
  const aman = (teks: string) => teks.replace(/[\\;,]/g, "\\$&");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Skripsi Dakusaido//Jadwal//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Jadwal Skripsi Dakusaido",
    "X-WR-TIMEZONE:Asia/Makassar",
    ...acara.flatMap(({ id, judul, keterangan, awal, akhir }) => [
      "BEGIN:VEVENT",
      `UID:${id}@skripsi-dakusaido`,
      `DTSTAMP:${tanggalRapat(awal)}T000000Z`,
      `DTSTART;VALUE=DATE:${tanggalRapat(awal)}`,
      `DTEND;VALUE=DATE:${tanggalRapat(akhir + 1)}`,
      `SUMMARY:${aman(judul)}`,
      `DESCRIPTION:${aman(keterangan)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ]
    .map(lipat)
    .join("\r\n");
}

/** Satu baris paling panjang 75 bita; sambungannya diawali spasi. */
function lipat(baris: string): string {
  let hasil = "";
  let panjang = 0;
  for (const huruf of baris) {
    const bita = new TextEncoder().encode(huruf).length;
    if (panjang + bita > 75) {
      hasil += "\r\n ";
      panjang = 1;
    }
    hasil += huruf;
    panjang += bita;
  }
  return hasil;
}
