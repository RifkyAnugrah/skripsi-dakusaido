"use client";

import { useEffect, useState } from "react";
import { mainkan } from "@/lib/mainkan";
import { IkonCetak, IkonKirimWa, IkonWa } from "./ikon";
import { IkonGoyang } from "./ikon-goyang";
import { IkonCentang } from "./ikon-peta";
import { Popup } from "./popup";
import { gayaTombol, Tombol } from "./tombol";

/** Di HP, PDF bisa langsung diteruskan ke WhatsApp lewat menu berbagi bawaan. */
function bisaBagikanBerkas() {
  if (!window.matchMedia("(pointer: coarse)").matches) return false;
  const contoh = new File([""], "contoh.pdf", { type: "application/pdf" });
  return navigator.canShare?.({ files: [contoh] }) ?? false;
}

function simpanKePerangkat(pdf: Blob, namaBerkas: string) {
  const url = URL.createObjectURL(pdf);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaBerkas;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

type JenisBerkas = "PDF" | "Word";

/** Lama centang tampil di tombol yang berkasnya baru tersimpan. */
const LAMA_CENTANG = 1500;
/** Berkas sering jadi seketika; ikonnya tetap sempat bergerak turun dulu. */
const LAMA_TURUN = 300;

const gagalDibuat = (jenis: string) =>
  `${jenis} gagal dibuat. Muat ulang halaman ini, lalu coba lagi. Isianmu tetap tersimpan.`;

/**
 * Tiga cara memakai PDF: disimpan, dikirim ke WhatsApp, atau dicetak.
 * `siapkanPdf` mengembalikan undefined bila isian belum lengkap.
 */
export function useAksiBerkas(
  siapkanPdf: () => Promise<Blob | undefined>,
  namaBerkas: string,
  lengkap: boolean,
) {
  const [gagal, setGagal] = useState("");
  /** Jenis berkas yang baru disimpan. */
  const [tersimpan, setTersimpan] = useState<JenisBerkas>();
  /** Untuk ikon di tombol simpannya. */
  const [simpanan, setSimpanan] = useState<{ jenis: JenisBerkas; selesai: boolean }>();
  /** Bertahan sampai lembarnya diganti, tidak seperti pesan singkat `tersimpan`. */
  const [sudahDibuat, setSudahDibuat] = useState(false);
  const [panduanWa, setPanduanWa] = useState(false);

  useEffect(() => {
    if (!tersimpan) return;
    const jeda = setTimeout(() => setTersimpan(undefined), 6000);
    return () => clearTimeout(jeda);
  }, [tersimpan]);

  useEffect(() => {
    if (!simpanan?.selesai) return;
    const jeda = setTimeout(() => setSimpanan(undefined), LAMA_CENTANG);
    return () => clearTimeout(jeda);
  }, [simpanan]);

  /** Membuat berkas sambil mengatur ikon di tombol simpannya. */
  async function buatUntukDisimpan(jenis: JenisBerkas, siapkan?: () => Promise<Blob | undefined>) {
    const mulai = performance.now();
    setSimpanan({ jenis, selesai: false });
    const berkas = await buat(siapkan, jenis === "Word" ? "Berkas Word" : jenis);
    if (berkas) setTimeout(() => setSimpanan({ jenis, selesai: true }), Math.max(LAMA_TURUN - (performance.now() - mulai), 0));
    else setSimpanan(undefined);
    return berkas;
  }

  async function buat(siapkan = siapkanPdf, jenis = "PDF") {
    setGagal("");
    setTersimpan(undefined);
    try {
      return await siapkan();
    } catch {
      setGagal(gagalDibuat(jenis));
      return undefined;
    }
  }

  async function simpan() {
    const pdf = await buatUntukDisimpan("PDF");
    if (!pdf) return;
    simpanKePerangkat(pdf, namaBerkas);
    setTersimpan("PDF");
    setSudahDibuat(true);
  }

  async function simpanWord(siapkanWord: () => Promise<Blob | undefined>) {
    const word = await buatUntukDisimpan("Word", siapkanWord);
    if (!word) return;
    simpanKePerangkat(word, namaBerkas.replace(/\.pdf$/, ".docx"));
    setTersimpan("Word");
    setSudahDibuat(true);
  }

  async function kirimWa() {
    const pdf = await buat();
    if (!pdf) return;
    if (bisaBagikanBerkas()) {
      try {
        await navigator.share({
          files: [new File([pdf], namaBerkas, { type: "application/pdf" })],
        });
        setSudahDibuat(true);
        return;
      } catch (e) {
        // Menu berbagi ditutup oleh pengguna: bukan kegagalan.
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    // WhatsApp Web tidak menerima lampiran dari situs lain, jadi PDF disimpan dulu.
    simpanKePerangkat(pdf, namaBerkas);
    setSudahDibuat(true);
    setPanduanWa(true);
  }

  async function cetak() {
    // Tab dibuka lebih dulu, sebelum await, supaya tidak dianggap pop-up.
    const tab = lengkap ? window.open("", "_blank") : null;
    const pdf = await buat();
    if (!pdf) return tab?.close();
    if (!tab) {
      setGagal("Tab baru diblokir browser. Izinkan pop-up untuk situs ini, atau pakai Simpan PDF.");
      return;
    }
    tab.location.href = URL.createObjectURL(pdf);
  }

  return {
    simpan,
    simpanWord,
    kirimWa,
    cetak,
    gagal,
    setGagal,
    tersimpan,
    simpanan,
    sudahDibuat,
    setSudahDibuat,
    panduanWa,
    tutupPanduanWa: () => setPanduanWa(false),
  };
}

/** Ikon unduh turun saat berkasnya dibuat, lalu menjadi centang sebentar. */
export function IkonSimpan({ aksi, jenis }: { aksi: ReturnType<typeof useAksiBerkas>; jenis: JenisBerkas }) {
  const simpanan = aksi.simpanan?.jenis === jenis ? aksi.simpanan : undefined;
  if (simpanan?.selesai) return <IkonCentang gambar className="size-5 shrink-0" />;
  return <IkonGoyang nama="unduh" ukuran={20} className={simpanan ? "unduh-turun" : ""} />;
}

/** Di HP ikon di atas teks, supaya ketiga tombol muat sampai layar 320 px. */
const berjajar = "flex-1 whitespace-nowrap px-1! max-sm:flex-col max-sm:gap-1 max-sm:leading-none sm:px-3!";

/** Ketiga tombol terkunci sampai semua isian lengkap dan benar. */
export function TombolAksi({
  aksi,
  terkunci,
  idAlasan,
}: {
  aksi: ReturnType<typeof useAksiBerkas>;
  terkunci: boolean;
  /** Elemen yang menjelaskan isian apa yang masih kurang. */
  idAlasan: string;
}) {
  const kunci = { terkunci, ukuran: "md", "aria-describedby": terkunci ? idAlasan : undefined } as const;
  return (
    <div className="mx-auto flex max-w-lg gap-2">
      <Tombol type="submit" form="formulir" jenis="utama" {...kunci} className={`text-sm! ${berjajar}`}>
        <IkonSimpan aksi={aksi} jenis="PDF" />
        Simpan PDF
      </Tombol>
      <Tombol
        onClick={(e) => {
          mainkan(e.currentTarget, "kirim");
          aksi.kirimWa();
        }}
        {...kunci}
        className={`text-sm! ${berjajar}`}
      >
        <IkonKirimWa />
        Kirim ke WA
      </Tombol>
      <Tombol
        onClick={(e) => {
          mainkan(e.currentTarget, "cetak");
          aksi.cetak();
        }}
        {...kunci}
        className={`text-sm! ${berjajar} max-w-24`}
      >
        <IkonCetak />
        Cetak
      </Tombol>
    </div>
  );
}

/** Dipakai bila perangkat tidak bisa meneruskan berkas langsung, misalnya di laptop. */
export function PanduanWa({
  buka,
  namaBerkas,
  namaLembar,
  onTutup,
}: {
  buka: boolean;
  namaBerkas: string;
  namaLembar: string;
  onTutup: () => void;
}) {
  return (
    <Popup terbuka={buka} saatTutup={onTutup} idJudul="judul-wa" className="sm:max-w-md">
      <div className="overflow-y-auto p-5 pb-6 sm:p-6">
        <h2 id="judul-wa" className="huruf-judul text-xl">
          PDF tersimpan, tinggal dilampirkan
        </h2>
        <ol className="mt-4 grid list-decimal gap-2.5 pl-5">
          <li>Buka WhatsApp, lalu pilih chat tujuan.</li>
          <li>Tekan tombol lampiran, lalu pilih Dokumen.</li>
          <li>
            Pilih <strong className="break-words">{namaBerkas}</strong> di folder Unduhan
            (Download).
          </li>
        </ol>
        <div className="mt-6 flex flex-wrap gap-2">
          {/* Teks hanya berisi nama lembar; nama dan NIM tidak ikut masuk ke tautan. */}
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${namaLembar} (PDF terlampir)`)}`}
            target="_blank"
            rel="noreferrer"
            className={`${gayaTombol({ jenis: "utama", ukuran: "md" })} flex-1 whitespace-nowrap`}
          >
            <IkonWa />
            Buka WhatsApp
          </a>
          <Tombol ukuran="md" onClick={onTutup}>
            Tutup
          </Tombol>
        </div>
      </div>
    </Popup>
  );
}
