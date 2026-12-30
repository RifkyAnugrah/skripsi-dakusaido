"use client";

import { useState } from "react";
import {
  hariBimbingan,
  nomorHari,
  tanggalIso,
  tanggalPanjang,
  tanggalRentang,
  type Libur,
  type Semester,
} from "@/lib/kalender";
import { rencanaDarurat, type RencanaDarurat as Rencana, type Target } from "@/lib/target";
import { IkonGoyang } from "./ikon-goyang";
import { IKON_TAHAP, IkonPosPeta } from "./ikon-peta";
import { Baris, gayaIsian } from "./isian";
import { Popup, TombolTutup } from "./popup";
import { Tombol } from "./tombol";

type Isi = {
  semester: Semester;
  libur: Libur[];
  hari: number;
  /** Tahap yang belum selesai sampai Ujian Tutup, dengan tenggat biasanya; paling sedikit satu. */
  belum: Target[];
};

/** Tombol yang membuka jadwal dipadatkan, untuk yang telat tetapi tetap mau lulus semester ini. */
export function RencanaDarurat({ className = "", ...isi }: Isi & { className?: string }) {
  const [terbuka, setTerbuka] = useState(false);
  const tutup = () => setTerbuka(false);
  const telat = isi.belum[0].akhir < isi.hari;
  return (
    <>
      <Tombol
        jenis={telat ? "utama" : "kedua"}
        aria-haspopup="dialog"
        onClick={() => setTerbuka(true)}
        className={className}
      >
        <IkonGoyang nama="darurat" ukuran={20} /> {telat ? "Buka rencana darurat" : "Telat mulai? Lihat rencana darurat"}
      </Tombol>
      <Popup terbuka={terbuka} saatTutup={tutup} idJudul="judul-darurat" className="sm:max-w-xl">
        <IsiRencana {...isi} saatTutup={tutup} />
      </Popup>
    </>
  );
}

function IsiRencana({ semester, libur, hari, belum, saatTutup }: Isi & { saatTutup: () => void }) {
  const { mulai, batas, tujuan, krsTerakhir } = semester;
  const pertama = belum[0];
  const [paling, terakhir] = [Math.max(hari, nomorHari(mulai)), nomorHari(batas)];
  // Yang belum telat melihat contoh kalau baru mulai setelah tenggatnya lewat.
  const contoh = hariBimbingan(libur, pertama.akhir);
  const [tanggal, setTanggal] = useState(tanggalIso(pertama.akhir < hari || contoh > terakhir ? paling : contoh));
  const dipilih = nomorHari(tanggal);
  const sah = dipilih >= paling && dipilih <= terakhir;
  const rencana = sah ? rencanaDarurat(semester, libur, dipilih, belum.map((t) => t.dunia)) : undefined;
  const { nama, kode } = pertama.dunia;

  return (
    <>
      <div className="flex items-start justify-between gap-3 px-4 pt-3 sm:px-6 sm:pt-4">
        <h2 id="judul-darurat" className="huruf-judul pt-2 text-xl leading-tight text-balance">
          Rencana darurat
        </h2>
        <TombolTutup saatTutup={saatTutup} />
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-5 sm:px-6">
        <p className="mt-1 text-sm text-pretty">
          Telat di {nama}, tapi tetap mau {tujuan}? Jadwalnya dipadatkan dari tanggal kamu mulai.
        </p>
        <div className="mt-4">
          <Baris
            id="mulai-darurat"
            label={`Mulai ${nama} tanggal`}
            galat={sah ? undefined : `Pilih tanggal antara ${tanggalPanjang(paling)} dan ${tanggalPanjang(terakhir)}.`}
          >
            <input
              id="mulai-darurat"
              type="date"
              value={tanggal}
              min={tanggalIso(paling)}
              max={batas}
              onChange={(e) => setTanggal(e.target.value)}
              aria-invalid={!sah}
              aria-describedby={sah ? undefined : "mulai-darurat-pesan"}
              className={gayaIsian}
            />
          </Baris>
        </div>
        {rencana && (
          <>
            <Kesimpulan rencana={rencana} semester={semester} mulai={dipilih} nama={nama} />
            {(kode === "judul" || kode === "proposal") && (
              <p className="mt-3 text-sm text-pretty">
                <strong className="font-extrabold">Cek KRS dulu.</strong> Skripsi harus sudah ada di KRS semester ini, dan
                perubahan KRS berakhir {tanggalPanjang(krsTerakhir)}.
              </p>
            )}
            <ol className="mt-4 divide-y divide-garis border-y border-garis">
              {rencana.tahap.map((t) => (
                <TahapDarurat key={t.dunia.kode} tahap={t} batas={terakhir} />
              ))}
            </ol>
          </>
        )}
        <p className="mt-3 text-sm text-pretty text-redup">
          Lama tiap tahap adalah perkiraan. Cepat atau lambatnya tergantung juga pada jadwal dosen dan balasan dari kampus.
        </p>
      </div>
    </>
  );
}

function Kesimpulan({
  rencana: { keadaan, tahap, mulaiTerakhir },
  semester: { batas, uktBerikutnya: ukt },
  mulai,
  nama,
}: {
  rencana: Rencana;
  semester: Semester;
  mulai: number;
  nama: string;
}) {
  const hariBiasa = tahap.reduce((n, t) => n + t.hariBiasa, 0);
  const batasMulai = `Paling telat mulai ${nama} ${tanggalPanjang(mulaiTerakhir)}.`;
  const [judul, isi] = {
    cukup: ["Waktunya masih cukup", `Belum perlu rencana darurat, ikuti saja jadwal biasa ini. ${batasMulai}`],
    padat: [
      `Masih bisa lulus ${tanggalPanjang(batas)}`,
      `Waktunya ${nomorHari(batas) - mulai} hari, padahal biasanya ${hariBiasa} hari. ${batasMulai}`,
    ],
    mustahil: [
      `Sulit lulus sebelum ${tanggalPanjang(batas)}`,
      `Paling cepat selesai sekitar ${tanggalPanjang(tahap[tahap.length - 1].akhir)}. Bicarakan dengan Penasihat Akademik atau pembimbingmu, dan siapkan UKT ${ukt.semester} yang dibayar ${tanggalRentang({ awal: nomorHari(ukt.dari), akhir: nomorHari(ukt.sampai) })}.`,
    ],
  }[keadaan];
  return (
    <div
      role="status"
      className={`mt-4 rounded-2xl border p-3.5 ${
        keadaan === "mustahil" ? "border-galat/40 bg-galat/10" : keadaan === "padat" ? "border-utama/60 bg-utama/12" : "border-garis"
      }`}
    >
      <p className={`huruf-judul text-lg leading-tight text-balance ${keadaan === "mustahil" ? "text-galat" : ""}`}>{judul}</p>
      <p className="mt-1 text-sm text-pretty">{isi}</p>
    </div>
  );
}

function TahapDarurat({ tahap: t, batas }: { tahap: Rencana["tahap"][number]; batas: number }) {
  const lama = t.akhir - t.awal + 1;
  return (
    <li className="flex gap-3 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-utama/12 text-tautan">
        <IkonPosPeta nama={IKON_TAHAP[t.dunia.kode]} aktif className="size-6" />
      </span>
      <div className="min-w-0 text-sm leading-snug">
        <h3 className="font-extrabold">{t.dunia.nama}</h3>
        <p className={`mt-0.5 font-bold ${t.akhir > batas ? "text-galat" : "text-tautan"}`}>{tanggalRentang(t)}</p>
        <p className="text-redup">
          {lama} hari{lama < t.hariBiasa && `, biasanya ${t.hariBiasa} hari`}
        </p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-pretty">
          {t.caraCepat.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    </li>
  );
}
