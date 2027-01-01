import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { KodePeragaan } from "@/lib/alur";
import { gerakDikurangi } from "@/lib/gerak";
import { Jendela, type Adegan } from "./adegan-bagian";
import { ADEGAN_AKUN_SIMPEL } from "./adegan-akun-simpel";
import { ADEGAN_BEBAS_LAB } from "./adegan-bebas-lab";
import { ADEGAN_BERITA_ACARA } from "./adegan-berita-acara";
import { ADEGAN_BERKAS_PROPOSAL } from "./adegan-berkas-proposal";
import { ADEGAN_DAFTAR_SEMINAR } from "./adegan-daftar-seminar";
import { ADEGAN_FINALISASI_AWAL } from "./adegan-finalisasi-awal";
import { ADEGAN_KIRIM_UNDANGAN } from "./adegan-kirim-undangan";
import { ADEGAN_PUSTAKA_JTIK } from "./adegan-pustaka-jtik";
import { ADEGAN_PUSTAKA_UNM } from "./adegan-pustaka-unm";
import { ADEGAN_SIAKAD } from "./adegan-siakad";
import { ADEGAN_SK_PEMBIMBING } from "./adegan-sk-pembimbing";
import { ADEGAN_TTD_BERITA_ACARA } from "./adegan-ttd-berita-acara";
import { ADEGAN_UNDANGAN } from "./adegan-undangan";
import { Popup, TombolTutup } from "./popup";
import { Tombol } from "./tombol";

/** Yang di atas kertas tidak punya `alamat`. */
type Peragaan = { judul: string; alamat?: string; adegan: Adegan[]; tombol?: string };

const PERAGAAN: Record<KodePeragaan, Peragaan> = {
  "akun-simpel": { judul: "Cara mengajukan akun SIMPEL", alamat: "my-sams.ftunm.com", adegan: ADEGAN_AKUN_SIMPEL },
  siakad: { judul: "Cara mengajukan di SIAKAD", alamat: "siakad.unm.ac.id", adegan: ADEGAN_SIAKAD },
  "bebas-lab": { judul: "Cara membuat surat bebas lab", alamat: "sim.lab-jtik.id", adegan: ADEGAN_BEBAS_LAB },
  "pustaka-jtik": { judul: "Cara mengurus bebas pustaka JTIK", alamat: "pustaka-jtik.lab-jtik.id", adegan: ADEGAN_PUSTAKA_JTIK },
  "pustaka-unm": { judul: "Cara mengurus bebas pustaka UNM", alamat: "lib.unm.ac.id", adegan: ADEGAN_PUSTAKA_UNM },
  "sk-pembimbing": { judul: "Cara mengunduh SK Pembimbing", alamat: "my-sams.ftunm.com", adegan: ADEGAN_SK_PEMBIMBING },
  "finalisasi-awal": { judul: "Cara mengajukan finalisasi nilai awal", alamat: "my-sams.ftunm.com", adegan: ADEGAN_FINALISASI_AWAL },
  "daftar-proposal": { judul: "Cara mendaftar seminar proposal", alamat: "my-sams.ftunm.com", adegan: ADEGAN_DAFTAR_SEMINAR.proposal },
  "berkas-proposal": { judul: "Contoh berkas seminar proposal", adegan: ADEGAN_BERKAS_PROPOSAL, tombol: "Lihat contoh berkas" },
  "daftar-hasil": { judul: "Cara mendaftar seminar hasil", alamat: "my-sams.ftunm.com", adegan: ADEGAN_DAFTAR_SEMINAR.hasil },
  "undangan-proposal": { judul: "Cara mengunduh undangan proposal", alamat: "my-sams.ftunm.com", adegan: ADEGAN_UNDANGAN.proposal },
  "undangan-hasil": { judul: "Cara mengunduh undangan hasil", alamat: "my-sams.ftunm.com", adegan: ADEGAN_UNDANGAN.hasil },
  "kirim-undangan-proposal": { judul: "Cara mengirim undangan ke dosen", alamat: "web.whatsapp.com", adegan: ADEGAN_KIRIM_UNDANGAN.proposal },
  "kirim-undangan-hasil": { judul: "Cara mengirim undangan ke dosen", alamat: "web.whatsapp.com", adegan: ADEGAN_KIRIM_UNDANGAN.hasil },
  "berita-acara-proposal": { judul: "Cara mengunggah berita acara proposal", alamat: "my-sams.ftunm.com", adegan: ADEGAN_BERITA_ACARA.proposal },
  "berita-acara-hasil": { judul: "Cara mengunggah berita acara hasil", alamat: "my-sams.ftunm.com", adegan: ADEGAN_BERITA_ACARA.hasil },
  "ttd-berita-acara-proposal": { judul: "Contoh melengkapi berita acara proposal", adegan: ADEGAN_TTD_BERITA_ACARA.proposal, tombol: "Lihat contohnya" },
  "ttd-berita-acara-hasil": { judul: "Contoh melengkapi berita acara hasil", adegan: ADEGAN_TTD_BERITA_ACARA.hasil, tombol: "Lihat contohnya" },
};

/** Tombol yang membuka animasi cara mengerjakan tugas, di situs kampus atau di atas kertas. */
export function PeragaanSitus({ kode, utama }: { kode: KodePeragaan; utama: boolean }) {
  const { judul, alamat, adegan, tombol = "Lihat caranya" } = PERAGAAN[kode];
  return (
    <TombolPemutar
      judul={judul}
      utama={utama}
      tombol={
        <>
          <IkonPutar /> {tombol}
        </>
      }
    >
      <Pemutar alamat={alamat} adegan={adegan} />
    </TombolPemutar>
  );
}

/** Tombol beserta pop-up tempat `Pemutar` ditampilkan. */
export function TombolPemutar({ judul, utama = false, tombol, children }: { judul: string; utama?: boolean; tombol: ReactNode; children: ReactNode }) {
  const [terbuka, setTerbuka] = useState(false);
  const tutup = () => setTerbuka(false);
  return (
    <>
      <Tombol jenis={utama ? "utama" : "kedua"} aria-haspopup="dialog" onClick={() => setTerbuka(true)}>
        {tombol}
      </Tombol>
      <Popup terbuka={terbuka} saatTutup={tutup} idJudul="judul-peragaan" className="sm:max-w-xl">
        <div className="flex items-center justify-between gap-3 px-4 pt-3 sm:px-6 sm:pt-4">
          <h2 id="judul-peragaan" className="huruf-judul text-xl leading-tight text-balance">
            {judul}
          </h2>
          <TombolTutup saatTutup={tutup} />
        </div>
        {children}
      </Popup>
    </>
  );
}

/** Animasi per langkah. Untuk mengganti adegannya, ganti juga `key`-nya supaya waktunya mulai lagi. */
export function Pemutar({ alamat, adegan, mulaiDari = 0 }: { alamat?: string; adegan: Adegan[]; mulaiDari?: number }) {
  /** Waktu mulai tiap adegan, dan waktu habisnya di akhir. */
  const mulai = useMemo(() => adegan.reduce((m, a) => [...m, m[m.length - 1] + a.lama], [0]), [adegan]);
  const akhir = mulai[adegan.length];
  // Bila gerakan dikurangi, tiap adegan tampil sudah selesai dan digeser sendiri oleh pengguna.
  const [jeda, setJeda] = useState(gerakDikurangi);
  const [waktu, setWaktu] = useState(() => (gerakDikurangi() ? mulai[mulaiDari + 1] - 1 : mulai[mulaiDari]));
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
  const { judul, keterangan, alamat: alamatAdegan = alamat, Gambar } = adegan[langkah];
  const terakhir = langkah === adegan.length - 1;

  /** Selama dijeda, yang ditampilkan hasil akhir adegannya. */
  const menuju = (i: number) => setWaktu(jeda ? mulai[i + 1] - 1 : mulai[i]);

  return (
    <>
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-2 sm:px-6 sm:pt-2 sm:pb-3">
        {/* Mengecil di jendela yang pendek, supaya keterangannya tetap terlihat tanpa digulir. `--lain` = tinggi isi pop-up selain gambarnya. */}
        <div className="mx-auto overflow-hidden rounded-2xl border border-garis-tegas max-w-[max(15rem,calc((88dvh-var(--lain,18rem))*1.37))] sm:max-w-[max(20rem,calc((85dvh-var(--lain,18rem))*1.37))]">
          <Jendela alamat={alamatAdegan}>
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
