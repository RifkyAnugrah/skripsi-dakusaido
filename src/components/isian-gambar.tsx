"use client";

import { useRef, useState } from "react";
import type { UrutanJudul } from "@/lib/data";
import { hapusGambar, pasangGambar } from "@/lib/gambar-kerangka";
import type { Gambar } from "@/lib/kanvas";
import { IkonCentang } from "./ikon-peta";
import { Tombol } from "./tombol";

/** Unggahan kerangka pikir untuk satu judul. */
export function IsianGambar({ urutan, gambar, beres, galat }: { urutan: UrutanJudul; gambar?: Gambar; beres: boolean; galat?: string }) {
  const masukan = useRef<HTMLInputElement>(null);
  const [pesan, setPesan] = useState("");
  const [gagal, setGagal] = useState(false);
  const id = `gambar${urutan}`;

  async function pilih(berkas: File | undefined) {
    if (!berkas) return;
    setPesan("");
    setGagal(false);
    if (!["image/png", "image/jpeg"].includes(berkas.type)) {
      setGagal(true);
      return setPesan("Pilih gambar PNG atau JPG.");
    }
    try {
      const tersimpan = await pasangGambar(urutan, berkas);
      if (!tersimpan) setPesan("Gambar perlu diunggah ulang setelah halaman ini ditutup.");
    } catch {
      setGagal(true);
      setPesan("Gambar tidak bisa dibuka. Coba simpan ulang sebagai PNG atau JPG.");
    }
  }

  return (
    <div role="group" aria-labelledby={`${id}-label`} className="grid gap-1.5">
      <p id={`${id}-label`} className="flex w-fit items-center gap-1 text-sm font-bold">
        Kerangka pikir
        {beres && <IkonCentang gambar className="size-4 text-tautan" />}
      </p>
      <input
        ref={masukan}
        type="file"
        hidden
        accept="image/png,image/jpeg"
        data-untuk={id}
        onChange={(e) => {
          pilih(e.target.files?.[0]);
          // Berkas yang sama tetap bisa dipilih lagi.
          e.target.value = "";
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        {gambar && (
          // eslint-disable-next-line @next/next/no-img-element -- gambarnya hanya ada di browser ini
          <img src={gambar.url} alt={`Kerangka pikir judul ${urutan}`} className="size-16 rounded-xl border border-garis bg-white object-contain" />
        )}
        <Tombol
          id={id}
          aria-describedby={`${id}-label ${id}-pesan`}
          className={`scroll-mt-24 scroll-mb-64 ${galat ? "border-galat!" : ""}`}
          onClick={() => masukan.current?.click()}>
          {gambar ? "Ganti gambar" : "Pilih gambar"}
        </Tombol>
        {gambar && (
          <Tombol
            onClick={() => {
              setPesan("");
              hapusGambar(urutan);
              document.getElementById(id)?.focus();
            }}
          >
            Hapus
          </Tombol>
        )}
      </div>
      <p id={`${id}-pesan`} role="status" className={`text-sm ${gagal || (galat && !pesan) ? "text-galat" : "text-redup"}`}>
        {pesan || galat || (gambar ? "" : "PNG atau JPG, misalnya flowchart. Gambarnya tidak dikirim ke server.")}
      </p>
    </div>
  );
}
