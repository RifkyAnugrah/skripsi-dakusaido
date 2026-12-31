"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { JUDUL_MAKS } from "@/lib/data";
import { tunjukkanElemen } from "@/lib/gerak";
import { PILIHAN_PRODI } from "@/lib/pejabat";
import { ubahData, useDataBerkas } from "@/lib/penyimpanan";
import {
  DAFTAR_ACARA,
  JENIS_PESAN,
  NAMA_PERAN_PESAN,
  jamKerja,
  susunPesan,
  tautanWa,
  waktuMakassar,
  yangKosong,
  type JenisPesan,
  type PeranPesan,
  type RincianPesan,
} from "@/lib/pesan";
import { rincianDariAlamat } from "@/lib/pesan-tugas";
import { mainkan } from "@/lib/mainkan";
import { IkonKirimWa } from "./ikon";
import { Bagian, Baris, gayaIsian } from "./isian";
import { IsianDosen } from "./isian-dosen";
import { Kartu } from "./kartu";
import { Pilihan } from "./pilihan";
import { SorotPesan } from "./sorot-pesan";
import { gayaTombol, Tombol } from "./tombol";

const PILIHAN_JENIS = JENIS_PESAN.map((j) => [j.kode, j.nama] as const);
const PILIHAN_ACARA = DAFTAR_ACARA.map((a) => [a, a] as const);
const PILIHAN_PERAN = Object.entries(NAMA_PERAN_PESAN).map(([k, n]) => [k as PeranPesan, n] as const);
const PILIHAN_SAPAAN = [["Bapak", "Bapak"], ["Ibu", "Ibu"]] as const;

/** Isian untuk tiap penanda di pesan, sesuai urutannya di halaman. */
const ISIAN_PENANDA: [penanda: string, id: string][] = [
  ["hari dan tanggal", "tanggal-acara"],
  ["jam", "jam-acara"],
  ["tempat atau tautan", "tempat-acara"],
  ["nama", "nama"],
  ["NIM", "nim"],
  ["program studi", "prodi"],
  ["judul skripsi", "judul"],
];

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
  const lapisan = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Tautan dari peta seperti /pesan?peran=pembimbing2#bimbingan langsung memilih dosen dan jenis pesannya.
    const pilih = () => {
      const kode = window.location.hash.slice(1);
      const ada = JENIS_PESAN.find((j) => j.kode === kode);
      if (ada) setJenis(ada.kode);
      setRincian((r) => ({ ...r, ...rincianDariAlamat(window.location.search) }));
    };
    pilih();
    window.addEventListener("hashchange", pilih);
    return () => window.removeEventListener("hashchange", pilih);
  }, []);

  // Di HP, data yang sudah lengkap diringkas jadi satu baris supaya pesannya cepat terlihat.
  const [ubahDatamu, setUbahDatamu] = useState(false);
  const ringkas = !ubahDatamu && [data.nama, data.nim, data.prodi, data.judul].every((x) => x.trim());

  const { peran } = rincian;

  const kini = new Date(menit * MENIT);
  const otomatis = susunPesan(jenis, data, rincian, waktuMakassar(kini).jam);
  const pesan = suntingan ?? otomatis;
  const kosong = yangKosong(pesan);
  const siap = kosong.length === 0 && pesan.trim() !== "";
  const { acara: butuhAcara, jadwal: butuhJadwal, tujuan } = JENIS_PESAN.find((j) => j.kode === jenis)!;

  const atur = (sebagian: Partial<RincianPesan>) => {
    setRincian((r) => ({ ...r, ...sebagian }));
    setSuntingan(undefined);
  };
  const aturData = (sebagian: Parameters<typeof ubahData>[0]) => {
    ubahData(sebagian);
    setSuntingan(undefined);
  };

  function tunjukkanYangKurang() {
    const isian = ISIAN_PENANDA.find(([penanda]) => kosong.includes(penanda));
    // Datanya mungkin sedang diringkas di HP.
    flushSync(() => setUbahDatamu(true));
    if (isian) tunjukkanElemen(document.getElementById(isian[1]));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form
        className="grid min-w-0 content-start gap-8"
        onSubmit={(e) => e.preventDefault()}
      >
        <Bagian judul="Jenis pesan">
          <Baris id="jenis" label="Keperluan">
            <Pilihan
              id="jenis"
              nilai={jenis}
              opsi={PILIHAN_JENIS}
              onPilih={(baru) => {
                setJenis(baru);
                // Peran Validator ikut terpilih bersama pesannya, dan dilepas saat pindah ke pesan lain.
                if (baru === "validator") atur({ peran: "validator" });
                else atur(jenis === "validator" && peran === "validator" ? { peran: AWAL.peran } : {});
              }}
            />
          </Baris>
          {butuhAcara && (
            <Baris id="acara" label="Acara">
              <Pilihan id="acara" nilai={rincian.acara} opsi={PILIHAN_ACARA} onPilih={(acara) => atur({ acara })} />
            </Baris>
          )}
          {butuhJadwal && (
            <>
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

        {!tujuan && (
          <Bagian judul="Dosen tujuan">
            <div className="grid grid-cols-2 gap-4">
              <Baris id="peran" label="Peran">
                <Pilihan id="peran" nilai={peran} opsi={PILIHAN_PERAN} onPilih={(p) => atur({ peran: p })} />
              </Baris>
              <Baris id="sapaan" label="Sapaan">
                <Pilihan id="sapaan" nilai={rincian.sapaan} opsi={PILIHAN_SAPAAN} onPilih={(sapaan) => atur({ sapaan })} />
              </Baris>
            </div>
            {/* Nama validator tidak disimpan, karena data dosen di sini juga dipakai lembar PDF. */}
            {peran !== "validator" && (
              <IsianDosen key={peran} peran={peran} data={data} galat={{}} nipTercetak ubah={aturData} />
            )}
          </Bagian>
        )}

        {ringkas && (
          <div className="flex min-w-0 items-center gap-3 lg:hidden">
            <p className="shrink-0 font-extrabold">Datamu</p>
            <p className="min-w-0 flex-1 truncate text-sm text-redup">
              {data.nama} · {data.nim}
            </p>
            <Tombol
              onClick={() => {
                flushSync(() => setUbahDatamu(true));
                document.getElementById("nama")?.focus();
              }}
            >
              Ubah
            </Tombol>
          </div>
        )}
        {/* Selama diisi tidak ikut meringkas sendiri; di layar lebar selalu tampil penuh. */}
        <div className={`min-w-0 ${ringkas ? "max-lg:hidden" : ""}`} onFocus={() => setUbahDatamu(true)}>
          <Bagian judul="Datamu">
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
              <Pilihan
                id="prodi"
                nilai={data.prodi}
                opsi={PILIHAN_PRODI}
                placeholder="Pilih program studi"
                onPilih={(prodi) => aturData({ prodi })}
              />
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
        </div>
      </form>

      <Kartu className="min-w-0 content-start p-4 sm:p-6 lg:sticky lg:top-22 lg:self-start">
        <h2 className="font-extrabold">Pesanmu</h2>
        <div className="relative mt-4 grid">
          {/* Ukuran dan jarak hurufnya harus sama dengan kotak pesan di atasnya. */}
          <div
            ref={lapisan}
            aria-hidden
            className={`${gayaIsian} absolute inset-0 overflow-hidden leading-relaxed wrap-break-word whitespace-pre-wrap text-transparent! [scrollbar-gutter:stable]`}
          >
            <SorotPesan pesan={pesan} kunci={`${jenis}-${menit > 0}`} disunting={suntingan !== undefined} />
          </div>
          <textarea
            aria-label="Isi pesan"
            className={`${gayaIsian} relative min-h-96 resize-y bg-transparent! leading-relaxed [scrollbar-gutter:stable]`}
            value={pesan}
            onScroll={(e) => lapisan.current?.scrollTo(0, e.currentTarget.scrollTop)}
            onChange={(e) => setSuntingan(e.target.value)}
          />
        </div>
        {suntingan !== undefined && (
          <button
            type="button"
            onClick={() => setSuntingan(undefined)}
            className="mt-1 min-h-11 cursor-pointer rounded text-sm font-extrabold text-tautan underline underline-offset-3 focus-visible:outline-3 focus-visible:outline-fokus"
          >
            Kembalikan teks otomatis
          </button>
        )}

        {menit > 0 && !jamKerja(kini) && (
          <p className="mt-4 text-sm text-pretty">
            Sekarang di luar jam kerja (Senin–Jumat, 08.00–17.00 WITA).
          </p>
        )}

        {siap ? (
          <a
            href={tautanWa(pesan, tujuan?.nomor)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => mainkan(e.currentTarget, "kirim")}
            className={`${gayaTombol({ jenis: "utama", ukuran: "md" })} mt-4 w-full`}
          >
            <IkonKirimWa /> Kirim ke WA
          </a>
        ) : (
          <>
            <Tombol jenis="utama" ukuran="md" terkunci aria-describedby="kelengkapan" className="mt-4 w-full">
              <IkonKirimWa /> Kirim ke WA
            </Tombol>
            <p id="kelengkapan" className="mt-3 text-center text-sm text-pretty text-redup">
              {kosong.length > 0 ? (
                <>
                  Lengkapi{" "}
                  <span key={kosong.length} className="angka-ganti tabular-nums">
                    {kosong.length}
                  </span>{" "}
                  isian lagi: {kosong.join(", ")}.{" "}
                  <button
                    type="button"
                    onClick={tunjukkanYangKurang}
                    className="-my-3 min-h-11 cursor-pointer rounded px-1 font-extrabold text-tautan underline underline-offset-3 hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus"
                  >
                    Tunjukkan
                  </button>
                </>
              ) : (
                "Isi pesan masih kosong."
              )}
            </p>
          </>
        )}
        {siap && (
          <p className="mt-3 text-sm text-redup">
            {tujuan
              ? `Langsung terbuka ke ${tujuan.nama} (${tujuan.tampil}). Tinggal tekan kirim.`
              : "Pilih kontak dosen di WhatsApp, lalu tekan kirim."}
          </p>
        )}
      </Kartu>
    </div>
  );
}
