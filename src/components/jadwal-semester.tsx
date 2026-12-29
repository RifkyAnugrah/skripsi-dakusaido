"use client";

import { useHariIni } from "@/lib/hari-ini";
import { hitungSemester, nomorHari, semesterKini, SEMESTER, tanggalPanjang, tanggalRentang } from "@/lib/kalender";
import { BarProgres } from "./bar-progres";
import { Kartu } from "./kartu";

/** Awal bimbingan, batas lulus, dan jadwal UKT semester ini. */
export function JadwalSemester() {
  const hari = useHariIni();
  const semester = hari === undefined ? SEMESTER[0] : semesterKini(hari);
  const { nama, mulai, batas, uktBerikutnya: ukt } = semester;
  const { persen, kabar } =
    hari === undefined ? { persen: 0, kabar: "Jadwal skripsi" } : hitungSemester(semester, hari);

  return (
    <Kartu
      aria-labelledby="judul-semester"
      className="mt-4 grid gap-x-10 gap-y-3 px-4 py-3 lg:grid-cols-2 lg:items-center lg:px-6 lg:py-4"
    >
      <div>
        <h2 id="judul-semester" className="text-sm font-bold text-redup">
          {nama}
        </h2>
        <p className="huruf-judul mt-0.5 text-lg leading-tight lg:text-xl">{kabar}</p>
      </div>
      <div>
        <BarProgres persen={persen} label="Waktu semester yang sudah berjalan" />
        <dl className="mt-2 flex justify-between gap-4 text-sm leading-snug">
          <div>
            <dt className="text-redup">Mulai bimbingan</dt>
            <dd className="font-extrabold">{tanggalPanjang(mulai)}</dd>
          </div>
          <div className="text-right">
            <dt className="text-redup">Batas lulus</dt>
            <dd className="font-extrabold">{tanggalPanjang(batas)}</dd>
          </div>
        </dl>
      </div>
      <p className="border-t border-garis pt-3 text-sm text-pretty lg:col-span-2">
        Kalau belum lulus sampai {tanggalPanjang(batas)}, kamu harus bayar UKT lagi. UKT {ukt.semester} dibayar{" "}
        <span className="whitespace-nowrap">
          {tanggalRentang({ awal: nomorHari(ukt.dari), akhir: nomorHari(ukt.sampai) })}
        </span>.
      </p>
    </Kartu>
  );
}
