import { useEffect, useState } from "react";
import type { KodePeragaan } from "@/lib/alur";
import { gerakDikurangi } from "@/lib/gerak";
import { Jendela, type Adegan } from "./adegan-bagian";
import { ADEGAN_BEBAS_LAB } from "./adegan-bebas-lab";
import { ADEGAN_BERITA_ACARA } from "./adegan-berita-acara";
import { ADEGAN_FINALISASI_AWAL } from "./adegan-finalisasi-awal";
import { ADEGAN_PUSTAKA_JTIK } from "./adegan-pustaka-jtik";
import { ADEGAN_PUSTAKA_UNM } from "./adegan-pustaka-unm";
import { ADEGAN_SIAKAD } from "./adegan-siakad";
import { ADEGAN_SK_PEMBIMBING } from "./adegan-sk-pembimbing";
import { Popup, TombolTutup } from "./popup";
import { Tombol } from "./tombol";

type Peragaan = { judul: string; alamat: string; adegan: Adegan[]; mulai: number[] };

const susun = (judul: string, alamat: string, adegan: Adegan[]): Peragaan => ({
  judul,
  alamat,
  adegan,
  /** Waktu mulai tiap adegan, dan waktu habisnya di akhir. */
  mulai: adegan.reduce((m, a) => [...m, m[m.length - 1] + a.lama], [0]),
});

const PERAGAAN: Record<KodePeragaan, Peragaan> = {
  siakad: susun("Cara mengajukan di SIAKAD", "siakad.unm.ac.id", ADEGAN_SIAKAD),
  "bebas-lab": susun("Cara membuat surat bebas lab", "sim.lab-jtik.id", ADEGAN_BEBAS_LAB),
  "pustaka-jtik": susun("Cara mengurus bebas pustaka JTIK", "pustaka-jtik.lab-jtik.id", ADEGAN_PUSTAKA_JTIK),
  "pustaka-unm": susun("Cara mengurus bebas pustaka UNM", "lib.unm.ac.id", ADEGAN_PUSTAKA_UNM),
  "sk-pembimbing": susun("Cara mengunduh SK Pembimbing", "my-sams.ftunm.com", ADEGAN_SK_PEMBIMBING),
  "finalisasi-awal": susun("Cara mengajukan finalisasi nilai awal", "my-sams.ftunm.com", ADEGAN_FINALISASI_AWAL),
  "berita-acara-proposal": susun("Cara mengunggah berita acara proposal", "my-sams.ftunm.com", ADEGAN_BERITA_ACARA.proposal),
  "berita-acara-hasil": susun("Cara mengunggah berita acara hasil", "my-sams.ftunm.com", ADEGAN_BERITA_ACARA.hasil),
};

/** Tombol yang membuka animasi cara mengerjakan tugas di situs kampus. */
export function PeragaanSitus({ kode, utama }: { kode: KodePeragaan; utama: boolean }) {
  const [terbuka, setTerbuka] = useState(false);
  const tutup = () => setTerbuka(false);
  return (
    <>
      <Tombol jenis={utama ? "utama" : "kedua"} aria-haspopup="dialog" onClick={() => setTerbuka(true)}>
        <IkonPutar /> Lihat caranya
      </Tombol>
      <Popup terbuka={terbuka} saatTutup={tutup} idJudul="judul-peragaan" className="sm:max-w-xl">
        <Pemutar {...PERAGAAN[kode]} saatTutup={tutup} />
      </Popup>
    </>
  );
}

function Pemutar({ judul: judulPeragaan, alamat, adegan, mulai, saatTutup }: Peragaan & { saatTutup: () => void }) {
  const akhir = mulai[adegan.length];
  // Bila gerakan dikurangi, tiap adegan tampil sudah selesai dan digeser sendiri oleh pengguna.
  const [jeda, setJeda] = useState(gerakDikurangi);
  const [waktu, setWaktu] = useState(() => (gerakDikurangi() ? mulai[1] - 1 : 0));
  const habis = waktu >= akhir;
  const jalan = !jeda && !habis;

  useEffect(() => {
    if (!jalan) return;
    let lalu = performance.now();
    let bingkai = requestAnimationFrame(function maju(kini) {
      // Dibatasi supaya tidak melompat jauh setelah tab ditinggalkan.
      const lewat = Math.min(Math.max(kini - lalu, 0), 100);
      lalu = kini;
      setWaktu((w) => Math.min(w + lewat, akhir));
      bingkai = requestAnimationFrame(maju);
    });
    return () => cancelAnimationFrame(bingkai);
  }, [jalan, akhir]);

  const langkah = habis ? adegan.length - 1 : mulai.findLastIndex((m) => waktu >= m);
  const { judul, keterangan, Gambar } = adegan[langkah];
  const terakhir = langkah === adegan.length - 1;

  /** Selama dijeda, yang ditampilkan hasil akhir adegannya. */
  const menuju = (i: number) => setWaktu(jeda ? mulai[i + 1] - 1 : mulai[i]);

  return (
    <>
      <div className="flex items-center justify-between gap-3 px-4 pt-3 sm:px-6 sm:pt-4">
        <h2 id="judul-peragaan" className="huruf-judul text-xl leading-tight text-balance">
          {judulPeragaan}
        </h2>
        <TombolTutup saatTutup={saatTutup} />
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-2 sm:px-6 sm:pt-2 sm:pb-3">
        {/* Mengecil di jendela yang pendek, supaya keterangannya tetap terlihat tanpa digulir. */}
        <div className="mx-auto overflow-hidden rounded-2xl border border-garis-tegas sm:max-w-[max(20rem,calc((85dvh-18rem)*1.37))]">
          <Jendela alamat={alamat}>
            <Gambar t={waktu - mulai[langkah]} />
          </Jendela>
        </div>
        <div aria-hidden className="mt-3 flex gap-1.5">
          {adegan.map((a, i) => (
            <div key={a.judul} className="h-1.5 flex-1 overflow-hidden rounded-full bg-kunci">
              <div
                className="h-full rounded-full bg-utama"
                style={{ transform: `translateX(${Math.min(Math.max((waktu - mulai[i]) / a.lama, 0), 1) * 100 - 100}%)` }}
              />
            </div>
          ))}
        </div>
        {/* Tingginya tetap, supaya tombolnya tidak bergeser saat langkahnya berganti. */}
        <div aria-live={jeda ? "polite" : "off"} className="mt-3 min-h-27 sm:min-h-22">
          <p className="text-sm font-bold text-tautan">
            Langkah {langkah + 1} dari {adegan.length}
          </p>
          <h3 className="leading-snug font-extrabold">{judul}</h3>
          <p className="mt-0.5 text-sm text-pretty">{keterangan}</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 border-t border-garis px-4 pt-3 pb-4 sm:gap-3 sm:px-6">
        <Tombol disabled={langkah === 0} onClick={() => menuju(langkah - 1)} className="px-2!">
          Sebelumnya
        </Tombol>
        <Tombol disabled={habis} onClick={() => setJeda(!jeda)} className="px-2!">
          {jeda ? "Putar" : "Jeda"}
        </Tombol>
        <Tombol jenis="utama" onClick={() => menuju(terakhir ? 0 : langkah + 1)} className="px-2!">
          {terakhir ? "Ulangi" : "Berikutnya"}
        </Tombol>
      </div>
    </>
  );
}

const IkonPutar = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="currentColor">
    <path d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10.3-6.4a1 1 0 0 0 0-1.8L9.5 4.7A1 1 0 0 0 8 5.6Z" />
  </svg>
);
