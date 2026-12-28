"use client";

import { useState } from "react";
import { saringBerkas } from "@/lib/berkas";
import { IkonGoyang } from "./ikon-goyang";
import { Baris, gayaIsian } from "./isian";
import { gayaKartu } from "./kartu";
import { gayaTombol } from "./tombol";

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
      <ul className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {hasil.map((b) => (
          <li key={b.kode} className={`${gayaKartu} flex min-w-0 flex-col items-start p-4 sm:p-5`}>
            <h2 className="font-extrabold">{b.nama}</h2>
            <p className="mt-1 text-sm text-redup">
              {b.jenis} · {b.ukuran}
            </p>
            <p className="mt-2 mb-4 text-sm text-pretty">{b.keterangan}</p>
            <a
              href={b.lokasi}
              download
              aria-label={`Unduh ${b.nama}`}
              className={`${gayaTombol({ jenis: "utama" })} mt-auto`}
            >
              <IkonGoyang nama="unduh" ukuran={20} /> Unduh
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
