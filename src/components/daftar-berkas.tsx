"use client";

import { useState } from "react";
import { saringBerkas } from "@/lib/berkas";
import { IkonGoyang } from "./ikon-goyang";
import { Baris, gayaIsian } from "./isian";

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
      <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {hasil.map((b) => (
          <li key={b.kode} className="flex min-w-0 flex-col items-start rounded-2xl bg-kartu p-4 sm:p-6 lg:stiker">
            <h2 className="text-lg font-bold">{b.nama}</h2>
            <p className="mt-1 text-sm text-redup">
              {b.jenis} · {b.ukuran}
            </p>
            <p className="mt-3 mb-5 text-pretty">{b.keterangan}</p>
            <a
              href={b.lokasi}
              download
              aria-label={`Unduh ${b.nama}`}
              className="tombol-3d mt-auto inline-flex min-h-11 items-center gap-2 rounded-xl bg-biru px-4 text-sm font-bold text-arang focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus"
            >
              <IkonGoyang nama="unduh" ukuran={20} /> Unduh
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
