"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { JUDUL_MAKS } from "@/lib/data";
import { PRODI, type KodeProdi } from "@/lib/pejabat";
import { ubahData, useDataBerkas } from "@/lib/penyimpanan";
import { NAMA_PERAN, type Peran } from "@/lib/periksa";
import {
  DAFTAR_ACARA,
  JENIS_PESAN,
  jamKerja,
  susunPesan,
  tautanWa,
  waktuMakassar,
  yangKosong,
  type Acara,
  type JenisPesan,
  type RincianPesan,
} from "@/lib/pesan";
import { IkonWa } from "./ikon";
import { Bagian, Baris, gayaIsian } from "./isian";
import { IsianDosen } from "./isian-dosen";

const MENIT = 60_000;

/** Waktu sekarang per menit; 0 sebelum halaman terbuka di browser. */
function useMenit(): number {
  return useSyncExternalStore(
    (f) => {
      const t = setInterval(f, MENIT / 2);
      return () => clearInterval(t);
    },
    () => Math.floor(Date.now() / MENIT),
    () => 0,
  );
}

const AWAL: RincianPesan = {
  peran: "pembimbing1",
  sapaan: "Bapak",
  acara: "Seminar Proposal",
  tanggal: "",
  jam: "",
  tempat: "",
};

export function PesanDosen() {
  const data = useDataBerkas();
  const menit = useMenit();
  const [jenis, setJenis] = useState<JenisPesan>("bimbingan");
  const [rincian, setRincian] = useState(AWAL);
  // Teks yang disunting pengguna; kosong berarti memakai teks otomatis.
  const [suntingan, setSuntingan] = useState<string>();

  useEffect(() => {
    // Tautan dari Alur seperti /pesan#seminar langsung memilih jenis pesannya.
    const pilih = () => {
      const kode = window.location.hash.slice(1);
      const ada = JENIS_PESAN.find((j) => j.kode === kode);
      if (ada) setJenis(ada.kode);
    };
    pilih();
    window.addEventListener("hashchange", pilih);
    return () => window.removeEventListener("hashchange", pilih);
  }, []);

  const { peran } = rincian;

  const kini = new Date(menit * MENIT);
  const otomatis = susunPesan(jenis, data, rincian, waktuMakassar(kini).jam);
  const pesan = suntingan ?? otomatis;
  const kosong = yangKosong(pesan);
  const siap = kosong.length === 0 && pesan.trim() !== "";
  const butuhJadwal = JENIS_PESAN.find((j) => j.kode === jenis)?.acara;

  const atur = (sebagian: Partial<RincianPesan>) => {
    setRincian((r) => ({ ...r, ...sebagian }));
    setSuntingan(undefined);
  };
  const aturData = (sebagian: Parameters<typeof ubahData>[0]) => {
    ubahData(sebagian);
    setSuntingan(undefined);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        className="grid min-w-0 content-start gap-10 rounded-2xl bg-kartu p-4 sm:p-7"
        onSubmit={(e) => e.preventDefault()}
      >
        <Bagian judul="Jenis pesan">
          <Baris id="jenis" label="Keperluan">
            <select
              id="jenis"
              className={`${gayaIsian} h-11.5`}
              value={jenis}
              onChange={(e) => {
                setJenis(e.target.value as JenisPesan);
                setSuntingan(undefined);
              }}
            >
              {JENIS_PESAN.map((j) => (
                <option key={j.kode} value={j.kode}>
                  {j.nama}
                </option>
              ))}
            </select>
          </Baris>
          {butuhJadwal && (
            <>
              <Baris id="acara" label="Acara">
                <select
                  id="acara"
                  className={`${gayaIsian} h-11.5`}
                  value={rincian.acara}
                  onChange={(e) => atur({ acara: e.target.value as Acara })}
                >
                  {DAFTAR_ACARA.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </Baris>
              <div className="grid gap-4 sm:grid-cols-2">
                <Baris id="tanggal-acara" label="Tanggal">
                  <input
                    id="tanggal-acara"
                    type="date"
                    className={gayaIsian}
                    value={rincian.tanggal}
                    onChange={(e) => atur({ tanggal: e.target.value })}
                  />
                </Baris>
                <Baris id="jam-acara" label="Jam (WITA)">
                  <input
                    id="jam-acara"
                    type="time"
                    className={gayaIsian}
                    value={rincian.jam}
                    onChange={(e) => atur({ jam: e.target.value })}
                  />
                </Baris>
              </div>
              <Baris id="tempat-acara" label="Tempat atau tautan">
                <input
                  id="tempat-acara"
                  className={gayaIsian}
                  maxLength={300}
                  value={rincian.tempat}
                  onChange={(e) => atur({ tempat: e.target.value })}
                />
              </Baris>
            </>
          )}
        </Bagian>

        <Bagian judul="Dosen tujuan">
          <div className="grid grid-cols-2 gap-4">
            <Baris id="peran" label="Peran">
              <select
                id="peran"
                className={`${gayaIsian} h-11.5`}
                value={peran}
                onChange={(e) => atur({ peran: e.target.value as Peran })}
              >
                {Object.entries(NAMA_PERAN).map(([k, n]) => (
                  <option key={k} value={k}>
                    {n}
                  </option>
                ))}
              </select>
            </Baris>
            <Baris id="sapaan" label="Sapaan">
              <select
                id="sapaan"
                className={`${gayaIsian} h-11.5`}
                value={rincian.sapaan}
                onChange={(e) => atur({ sapaan: e.target.value as RincianPesan["sapaan"] })}
              >
                <option>Bapak</option>
                <option>Ibu</option>
              </select>
            </Baris>
          </div>
          <IsianDosen key={peran} peran={peran} data={data} galat={{}} nipTercetak ubah={aturData} />
        </Bagian>

        <Bagian judul="Data Anda">
          <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
            <Baris id="nama" label="Nama lengkap">
              <input
                id="nama"
                className={gayaIsian}
                autoComplete="name"
                maxLength={100}
                value={data.nama}
                onChange={(e) => aturData({ nama: e.target.value })}
              />
            </Baris>
            <Baris id="nim" label="NIM">
              <input
                id="nim"
                className={`${gayaIsian} tabular-nums`}
                inputMode="numeric"
                autoComplete="off"
                maxLength={20}
                value={data.nim}
                onChange={(e) => aturData({ nim: e.target.value })}
              />
            </Baris>
          </div>
          <Baris id="prodi" label="Program studi">
            <select
              id="prodi"
              className={`${gayaIsian} h-11.5`}
              value={data.prodi}
              onChange={(e) => aturData({ prodi: e.target.value as KodeProdi | "" })}
            >
              <option value="">Pilih program studi</option>
              {Object.entries(PRODI).map(([k, p]) => (
                <option key={k} value={k}>
                  {p.nama}
                </option>
              ))}
            </select>
          </Baris>
          <Baris id="judul" label="Judul">
            <textarea
              id="judul"
              className={`${gayaIsian} min-h-24 resize-y`}
              rows={3}
              maxLength={JUDUL_MAKS}
              value={data.judul}
              onChange={(e) => aturData({ judul: e.target.value })}
            />
          </Baris>
        </Bagian>
      </form>

      <section className="min-w-0 content-start rounded-2xl bg-kartu p-4 sm:p-7 lg:sticky lg:top-6 lg:self-start">
        <h2 className="huruf-lebar text-xl font-bold">Pesan Anda</h2>
        <p className="mt-1 text-sm text-redup">
          Baca lagi sebelum dikirim. Teksnya bisa Anda ubah di sini.
        </p>
        <textarea
          aria-label="Isi pesan"
          className={`${gayaIsian} mt-4 min-h-96 resize-y leading-relaxed`}
          value={pesan}
          onChange={(e) => setSuntingan(e.target.value)}
        />
        {suntingan !== undefined && (
          <button
            type="button"
            onClick={() => setSuntingan(undefined)}
            className="mt-2 cursor-pointer rounded py-2 text-sm font-semibold text-tautan underline underline-offset-3 focus-visible:outline-3 focus-visible:outline-oranye"
          >
            Kembalikan teks otomatis
          </button>
        )}

        {menit > 0 && !jamKerja(kini) && (
          <p className="mt-4 rounded-xl bg-oranye-muda p-4 text-sm text-pretty">
            Sekarang di luar jam kerja (Senin–Jumat, 08.00–17.00 WITA). Bila tidak mendesak, kirim
            pada jam kerja berikutnya.
          </p>
        )}

        {siap ? (
          <a
            href={tautanWa(pesan)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex min-h-13 items-center justify-center gap-2 rounded-xl bg-wa px-5 font-bold text-white hover:bg-wa-tua focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-wa"
          >
            <IkonWa /> Buka di WhatsApp
          </a>
        ) : (
          <p role="status" className="mt-4 rounded-xl border border-garis p-4 text-sm">
            {kosong.length > 0
              ? `Lengkapi dulu: ${kosong.join(", ")}.`
              : "Isi pesan masih kosong."}
          </p>
        )}
        <p className="mt-3 text-sm text-redup">
          Pilih kontak dosen di WhatsApp, lalu tekan kirim.
        </p>
      </section>
    </div>
  );
}
