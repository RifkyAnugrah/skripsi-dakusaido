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
  else kabar = kabarTarget(dibuka, semester, hari ?? dibuka.awal, dibuka === kini);
  const { judul, ajakan, catatan } = kabar;

  return (
    <Kartu
      aria-labelledby="judul-semester"
      className="mt-4 grid gap-x-10 gap-y-3 px-4 py-3 lg:grid-cols-[1fr_auto] lg:px-6 lg:py-4"
    >
      {/* Tempat ajakan (dua baris di HP) dan catatannya disediakan supaya halaman tidak bergeser saat tahapnya diganti. */}
      <div className={hari === undefined ? "invisible" : ""}>
        <h2 id="judul-semester" className="text-sm font-bold text-redup">
          Target lulus {nama.toLowerCase()}
        </h2>
        <p className="huruf-judul mt-0.5 text-lg leading-tight text-balance lg:text-xl">{judul}</p>
        {ajakan && (
          <p className="mt-1 flex gap-1.5 text-sm font-bold text-pretty text-tautan max-[30rem]:min-h-[2lh] lg:text-base">
            <IkonPosPeta nama="toga" aktif className="size-5 shrink-0 lg:size-6" /> {ajakan}
          </p>
        )}
        <p className="mt-1 min-h-[1lh] text-sm text-pretty">{catatan}</p>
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
          <TahapTarget
            key={t.dunia.kode}
            target={t}
            hari={hari}
            selesai={selesai(t)}
            nanti={hari !== undefined && belumWaktunya(t, semester, hari)}
            dibuka={t === dibuka}
          />
        ))}
      </ol>
      <div className="grid gap-x-10 gap-y-3 border-t border-garis pt-3 lg:col-span-2 lg:grid-cols-[1fr_auto] lg:items-center">
        <p className="text-sm text-pretty">
          Tenggat dan lama tiap tahap adalah perkiraan, dihitung mundur dari batas lulus. Lebih cepat lebih baik.
          Kalau belum lulus sampai {tanggalPanjang(batas)}, kamu harus bayar UKT lagi. UKT {ukt.semester} dibayar{" "}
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

/**
 * Sisa hari sampai tenggatnya ikut menghitung waktu tahap sebelumnya, jadi yang ditampilkan lama tahap itu saja.
 * Tahap pertama selalu memakai sisa hari, juga sebelum bimbingan dimulai.
 */
const belumWaktunya = ({ awal }: Target, { mulai }: Semester, hari: number) => hari < awal && awal > nomorHari(mulai);

const lamaTahap = ({ awal, akhir }: Target) => `${akhir - awal + 1} hari`;

/** `kini` berarti tahap inilah yang sedang dikerjakan. */
function kabarTarget(target: Target, semester: Semester, hari: number, kini: boolean): KabarTarget {
  const { dunia, awal, akhir } = target;
  const tahap = dunia.nama;
  const { mulai, batas, tujuan } = semester;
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
  const judul = dunia.kode === "tutup" ? "Ayo selesaikan studi kamu!" : `Selesaikan ${tahap}`;
  if (belumWaktunya(target, semester, hari)) {
    const lebihCepat = awal - Math.max(hari, nomorHari(mulai));
    return {
      judul,
      ajakan: `Kerjakan dalam ${lamaTahap(target)} untuk ${tujuan}.`,
      catatan: kini ? `Kamu lebih cepat ${lebihCepat} hari dari target.` : `Jadwalnya ${tanggalRentang(target)}.`,
    };
  }
  return {
    judul,
    ajakan: `Paling telat ${sisa === 0 ? "hari ini" : lagi(sisa)} untuk ${tujuan}.`,
    catatan: `Tenggatnya ${tanggalPanjang(akhir)}.`,
  };
}

/** `nanti` berarti tahapnya belum waktunya menurut jadwal. */
type IsiTahap = { target: Target; hari?: number; selesai: boolean; nanti: boolean; dibuka: boolean };

function TahapTarget({ target: t, hari, selesai, nanti, dibuka }: IsiTahap) {
  const { nama, kode } = t.dunia;
  const sisa = hari === undefined ? undefined : t.akhir - hari;
  const lewat = !selesai && sisa !== undefined && sisa < 0;
  const berjalan = hari === undefined ? 0 : Math.min(Math.max((hari - t.awal + 1) / (t.akhir - t.awal + 1), 0), 1);
  const isi = selesai ? 1 : berjalan;
  let kabar = "";
  if (selesai) kabar = "Selesai";
  else if (lewat) kabar = `Lewat ${-sisa} hari`;
  else if (nanti) kabar = lamaTahap(t);
  else if (sisa !== undefined) kabar = sisa === 0 ? "Hari ini" : lagi(sisa);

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
