"use client";

import { useState } from "react";
import { susunAcara, tautanAcara, tautanLangganan } from "@/lib/acara";
import { tanggalRentang, type Libur } from "@/lib/kalender";
import { useLayarLebar } from "@/lib/layar";
import { IkonGoyang } from "./ikon-goyang";
import { KotakLogo } from "./logo-kalender";
import { Popup, TombolTutup } from "./popup";
import { gayaTombol, Tombol } from "./tombol";

const JUDUL = "Sambungkan via Google Calendar?";
/** Libur sesudahnya tidak disebut satu per satu. */
const JUMLAH_LIBUR = 3;

export function SambungGoogle(isi: { libur: Libur[]; hari: number }) {
  const [terbuka, setTerbuka] = useState(false);
  const tutup = () => setTerbuka(false);
  return (
    <>
      <Tombol aria-haspopup="dialog" onClick={() => setTerbuka(true)} className="w-full lg:w-auto">
        <IkonGoyang nama="kalender" ukuran={20} /> {JUDUL}
      </Tombol>
      <Popup terbuka={terbuka} saatTutup={tutup} idJudul="judul-sambung" className="sm:max-w-lg">
        <IsiSambung {...isi} saatTutup={tutup} />
      </Popup>
    </>
  );
}

function IsiSambung({ libur, hari, saatTutup }: { libur: Libur[]; hari: number; saatTutup: () => void }) {
  // Google hanya menerima langganan kalender dari komputer; di HP tanggalnya ditambahkan satu per satu.
  const komputer = useLayarLebar();
  const acara = susunAcara(libur).filter((a) => a.akhir >= hari);
  const terdekat = acara.filter((a) => a.id.startsWith("libur-")).slice(0, JUMLAH_LIBUR);
  const tampil = acara.filter((a) => !a.id.startsWith("libur-") || terdekat.includes(a));

  return (
    <>
      <div className="flex items-start justify-between gap-3 px-4 pt-3 sm:px-6 sm:pt-4">
        <h2 id="judul-sambung" className="huruf-judul pt-2 text-xl leading-tight text-balance">
          {JUDUL}
        </h2>
        <TombolTutup saatTutup={saatTutup} />
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-6">
        <p className="mt-1 text-sm text-pretty">
          {komputer
            ? "Jadwal semester dan semua libur kampus masuk ke Google Calendar kamu, dan ikut berubah kalau tanggalnya berubah."
            : "Pilih tanggal yang mau kamu masukkan ke Google Calendar."}
        </p>
        <ul className="mt-3 divide-y divide-garis border-y border-garis">
          {tampil.map((a) => (
            <li key={a.id} className="flex items-center gap-3 py-2.5">
              <KotakLogo nama={a.logo} />
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-snug font-extrabold text-pretty">{a.judul}</p>
                <p className="text-sm text-redup">{tanggalRentang(a)}</p>
              </div>
              {!komputer && (
                <a
                  href={tautanAcara(a)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Tambah ${a.judul} ke Google Calendar`}
                  className={`${gayaTombol()} shrink-0`}
                >
                  Tambah
                </a>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-pretty text-redup">
          {komputer
            ? "Google akan meminta persetujuanmu dulu. Setelah tersambung, jadwalnya juga tampil di aplikasi Google Calendar di HP."
            : "Mau semuanya sekaligus dan ikut diperbarui? Buka halaman ini di laptop."}
        </p>
      </div>
      {komputer && (
        <div className="grid grid-cols-2 gap-3 border-t border-garis px-6 pt-3 pb-4">
          <Tombol ukuran="md" onClick={saatTutup}>
            Nanti saja
          </Tombol>
          <a
            href={tautanLangganan(window.location.host)}
            target="_blank"
            rel="noreferrer"
            onClick={saatTutup}
            className={gayaTombol({ jenis: "utama", ukuran: "md" })}
          >
            Sambungkan
          </a>
        </div>
      )}
    </>
  );
}
