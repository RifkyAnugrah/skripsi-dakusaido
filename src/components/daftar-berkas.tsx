"use client";

import { useState } from "react";
import { saringBerkas, type KodeBerkas } from "@/lib/berkas";
import { goyangkanSekali } from "@/lib/gerak";
import { IkonGoyang } from "./ikon-goyang";
import { IkonLatar, type NamaHias } from "./ikon-latar";
import { Baris, gayaIsian } from "./isian";
import { gayaKartu } from "./kartu";
import { gayaTombol, TautanTombol } from "./tombol";

const HIAS: Record<KodeBerkas, NamaHias> = {
  "formulir-pengajuan-judul": "pensil",
  "persetujuan-publikasi-skripsi": "lembar",
  "panduan-tugas-akhir": "buku",
  "background-seminar-proposal": "ide",
  "background-seminar-hasil": "piala",
};

export function DaftarBerkas() {
  const [kueri, setKueri] = useState("");
  const hasil = saringBerkas(kueri);

  return (
    <>
      <Baris id="cari-berkas" label="Cari berkas">
        <input
          id="cari-berkas"
          type="search"
          className={gayaIsian}
          autoComplete="off"
          maxLength={100}
          placeholder="Misalnya: formulir judul"
          value={kueri}
          onChange={(e) => setKueri(e.target.value)}
        />
      </Baris>
      <p role="status" className="mt-3 text-sm text-redup">
        {hasil.length > 0 ? `${hasil.length} berkas` : "Berkas tidak ditemukan. Coba kata lain."}
      </p>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {hasil.map((b) => (
          <li key={b.kode} className={`${gayaKartu} relative isolate flex min-w-0 flex-col items-start overflow-hidden p-4 sm:p-5`}>
            <IkonLatar nama={HIAS[b.kode]} className="-right-3 -bottom-3 size-20 -rotate-12" />
            <h2 className="font-extrabold">{b.nama}</h2>
            <p className="mt-1 text-sm text-redup">
              {b.jenis} · {b.ukuran}
            </p>
            <p className="mt-2 mb-4 text-sm text-pretty">{b.keterangan}</p>
            <div className="mt-auto flex flex-wrap gap-2">
              <a
                href={b.lokasi}
                download
                onClick={goyangkanSekali}
                aria-label={`Unduh ${b.nama}`}
                className={gayaTombol({ jenis: "utama" })}
              >
                <IkonGoyang nama="unduh" ukuran={20} /> Unduh
              </a>
              {b.lembar && (
                <TautanTombol href={`/isi/${b.lembar}`} aria-label={`Isi di web: ${b.nama}`}>
                  Isi di web
                </TautanTombol>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
