"use client";

import type { Dunia } from "@/lib/alur";
import { useHariIni } from "@/lib/hari-ini";
import {
  kabarSemester,
  lagi,
  nomorHari,
  semesterKini,
  SEMESTER,
  tanggalPanjang,
  tanggalRentang,
  tanggalSingkat,
  type Libur,
  type Semester,
} from "@/lib/kalender";
import { hitungTahap, useCentang } from "@/lib/progres";
import { targetLulus, type Target } from "@/lib/target";
import { IKON_TAHAP, IkonCentang, IkonPosPeta } from "./ikon-peta";
import { Kartu } from "./kartu";
import { RencanaDarurat } from "./rencana-darurat";

/** Target untuk tahap yang sedang dibuka di peta, tenggat semua tahap, dan jadwal UKT kalau lewat batas lulus. */
export function JadwalSemester({ libur, dunia }: { libur: Libur[]; dunia: Dunia }) {
  const hari = useHariIni();
  const centang = useCentang();
  const semester = hari === undefined ? SEMESTER[0] : semesterKini(hari);
  const { nama, mulai, batas, uktBerikutnya: ukt } = semester;
  const target = targetLulus(semester, libur);
  const selesai = (t: Target) => hitungTahap(t.dunia, centang).tuntas;
  const belum = target.filter((t) => !selesai(t));
  const kini = belum.at(0);
  const dibuka = target.find((t) => t.dunia === dunia);

  let kabar: KabarTarget;
  if (!dibuka) kabar = { judul: dunia.nama, ajakan: "Dikerjakan setelah lulus, jadi tidak ada tenggatnya." };
  else if (selesai(dibuka)) kabar = { judul: `${dunia.nama} sudah selesai`, ajakan: `Targetnya ${tanggalPanjang(dibuka.akhir)}.` };
  else {
    const h = hari ?? dibuka.awal;
    kabar = kabarTarget(dibuka, semester, h, dibuka === kini && dibuka !== target[0] && h < dibuka.awal);
  }
  const { judul, ajakan, catatan } = kabar;

  return (
    <Kartu
      aria-labelledby="judul-semester"
      className="mt-4 grid gap-x-10 gap-y-3 px-4 py-3 lg:grid-cols-[1fr_auto] lg:px-6 lg:py-4"
    >
      {/* Di HP ajakannya bisa dua baris; tempatnya disediakan supaya halaman tidak bergeser saat tahapnya diganti. */}
      <div className={`max-[30rem]:min-h-22 ${hari === undefined ? "invisible" : ""}`}>
        <h2 id="judul-semester" className="text-sm font-bold text-redup">
          Target lulus {nama.toLowerCase()}
        </h2>
        <p className="huruf-judul mt-0.5 text-lg leading-tight text-balance lg:text-xl">{judul}</p>
        {ajakan && (
          <p className="mt-1 flex gap-1.5 text-sm font-bold text-pretty text-tautan lg:text-base">
            <IkonPosPeta nama="toga" aktif className="size-5 shrink-0 lg:size-6" /> {ajakan}
          </p>
        )}
        {catatan && <p className="mt-1 text-sm text-pretty">{catatan}</p>}
      </div>
      <dl className="flex justify-between gap-x-8 text-sm leading-snug lg:text-right">
        <div>
          <dt className="text-redup">Mulai bimbingan</dt>
          <dd className="font-extrabold">{tanggalPanjang(mulai)}</dd>
        </div>
        <div className="text-right">
          <dt className="text-redup">Batas lulus</dt>
          <dd className="font-extrabold">{tanggalPanjang(batas)}</dd>
        </div>
      </dl>
      <ol className="grid grid-cols-4 gap-x-1.5 lg:col-span-2 lg:gap-x-3">
        {target.map((t) => (
          <TahapTarget key={t.dunia.kode} target={t} hari={hari} selesai={selesai(t)} dibuka={t === dibuka} />
        ))}
      </ol>
      <div className="grid gap-x-10 gap-y-3 border-t border-garis pt-3 lg:col-span-2 lg:grid-cols-[1fr_auto] lg:items-center">
        <p className="text-sm text-pretty">
          Tenggat tiap tahap adalah perkiraan, dihitung mundur dari batas lulus. Kalau belum lulus sampai{" "}
          {tanggalPanjang(batas)}, kamu harus bayar UKT lagi. UKT {ukt.semester} dibayar{" "}
          <span className="whitespace-nowrap">
            {tanggalRentang({ awal: nomorHari(ukt.dari), akhir: nomorHari(ukt.sampai) })}
          </span>
          .
        </p>
        {kini && (hari ?? 0) <= nomorHari(batas) && (
          <RencanaDarurat
            semester={semester}
            libur={libur}
            hari={hari ?? nomorHari(mulai)}
            belum={belum}
            className={`w-full lg:w-auto ${hari === undefined ? "invisible" : ""}`}
          />
        )}
      </div>
    </Kartu>
  );
}

/** `ajakan` tampil menonjol; `catatan` keterangan tambahannya. */
type KabarTarget = { judul: string; ajakan?: string; catatan?: string };

/** `lebihCepat` berarti tahap ini sudah dikerjakan sebelum waktunya. */
function kabarTarget({ dunia, akhir }: Target, semester: Semester, hari: number, lebihCepat: boolean): KabarTarget {
  const tahap = dunia.nama;
  const { batas, tujuan } = semester;
  const sisa = akhir - hari;
  const batasLulus = kabarSemester(semester, hari);
  if (hari > nomorHari(batas)) return { judul: batasLulus, catatan: `Lanjutkan ${tahap} di semester berikutnya.` };
  if (sisa < 0) {
    return {
      judul: `${tahap} tertinggal ${-sisa} hari dari target`,
      ajakan: `${batasLulus}. Percepat supaya tetap ${tujuan}.`,
      catatan: "Kalau sebenarnya sudah selesai, centang tugasnya di peta.",
    };
  }
  return {
    judul: dunia.kode === "tutup" ? "Ayo selesaikan studi kamu!" : `Selesaikan ${tahap}`,
    ajakan: `Paling telat ${sisa === 0 ? "hari ini" : lagi(sisa)} untuk ${tujuan}.`,
    catatan: lebihCepat ? "Kamu lebih cepat dari target." : undefined,
  };
}

function TahapTarget({ target: t, hari, selesai, dibuka }: { target: Target; hari?: number; selesai: boolean; dibuka: boolean }) {
  const { nama, kode } = t.dunia;
  const sisa = hari === undefined ? undefined : t.akhir - hari;
  const lewat = !selesai && sisa !== undefined && sisa < 0;
  const berjalan = hari === undefined ? 0 : Math.min(Math.max((hari - t.awal + 1) / (t.akhir - t.awal + 1), 0), 1);
  const isi = selesai ? 1 : berjalan;
  let kabar = "";
  if (selesai) kabar = "Selesai";
  else if (lewat) kabar = `Lewat ${-sisa} hari`;
  else if (dibuka && sisa !== undefined) kabar = sisa === 0 ? "Hari ini" : lagi(sisa);

  return (
    <li className="min-w-0 text-xs leading-snug lg:text-sm">
      <div aria-hidden className="h-2 overflow-hidden rounded-full bg-kunci">
        <div
          className={`h-full rounded-full transition-transform duration-500 ${lewat ? "bg-galat" : "bg-utama"} ${
            isi > 0 && isi < 1 ? "bar-berjalan" : ""
          }`}
          style={{ transform: `translateX(${isi * 100 - 100}%)` }}
        />
      </div>
      <div className="mt-2 lg:flex lg:gap-2.5">
        <span className={`block size-5 shrink-0 lg:size-6 ${dibuka || selesai ? "text-tautan" : "text-redup"}`}>
          {selesai ? <IkonCentang className="size-full" /> : <IkonPosPeta nama={IKON_TAHAP[kode]} aktif={dibuka} className="size-full" />}
        </span>
        <div className="min-w-0 max-lg:mt-1">
          {/* Di HP kecil namanya bisa dua baris; tingginya disamakan supaya tanggalnya sejajar. */}
          <p className={`font-bold max-[32rem]:min-h-[2lh] ${dibuka ? "" : "text-redup"}`}>{nama}</p>
          <p className="font-extrabold">
            <span className="sr-only">paling lambat </span>
            {tanggalSingkat(t.akhir)}
          </p>
          <p className={`min-h-[1lh] font-bold first-letter:uppercase ${lewat ? "text-galat" : "text-tautan"}`}>{kabar}</p>
        </div>
      </div>
    </li>
  );
}
