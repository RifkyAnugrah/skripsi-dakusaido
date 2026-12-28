"use client";

import { useState } from "react";
import { useAkun, type Akun } from "@/lib/progres";
import { hapusProgresAkun, keluar, LOGIN_TERSEDIA, useKeadaan, useStatus, type Status } from "@/lib/sinkron";
import { PilihTema } from "./pilih-tema";
import { Popup, TombolTutup } from "./popup";
import { TautanMasuk } from "./tautan-masuk";
import { Tombol } from "./tombol";

const WARNA_STATUS: Record<Status, string> = {
  Tersimpan: "bg-utama",
  Menyimpan: "bg-garis-tegas",
  "Belum tersambung": "bg-galat",
};

/** Akun, tema, dan tombol keluar; dibuka dari menu di semua halaman. */
export function PopupProfil({ terbuka, saatTutup }: { terbuka: boolean; saatTutup: () => void }) {
  return (
    <Popup terbuka={terbuka} saatTutup={saatTutup} idJudul="judul-profil" className="sm:max-w-md">
      <div className="overflow-y-auto p-4 pb-6 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="judul-profil" className="huruf-judul text-xl">
            Profil
          </h2>
          <TombolTutup saatTutup={saatTutup} />
        </div>
        {LOGIN_TERSEDIA && <AkunSaya saatPindah={saatTutup} />}
        <h3 className="mt-6 mb-2 text-sm font-extrabold">Tema</h3>
        <PilihTema />
      </div>
    </Popup>
  );
}

function AkunSaya({ saatPindah }: { saatPindah: () => void }) {
  const akun = useAkun();
  const { sedangMasuk, sesiHabis } = useKeadaan();
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState("");

  async function jalankan(kerja: () => Promise<boolean>, bilaGagal: string, bilaBerhasil = "") {
    setSibuk(true);
    setPesan("");
    const berhasil = await kerja();
    setPesan(berhasil ? bilaBerhasil : bilaGagal);
    setSibuk(false);
  }

  const saatKeluar = () =>
    jalankan(keluar, "Belum bisa keluar karena masih ada perubahan yang belum terkirim. Sambungkan internet, lalu coba lagi.");
  function saatHapus() {
    const yakin = window.confirm(
      "Hapus semua progres di akunmu?\n\nKamu juga akan keluar. Centang di browser ini tetap ada, tetapi tidak lagi tersimpan di akun.",
    );
    if (!yakin) return;
    void jalankan(
      hapusProgresAkun,
      "Progres di akun belum terhapus. Periksa internetmu, lalu coba lagi.",
      "Progres di akun sudah dihapus. Centangmu tetap ada di browser ini.",
    );
  }

  return (
    <>
      {akun ? (
        <div className="grid gap-3">
          <Pemilik akun={akun} />
          {sesiHabis && (
            <TautanMasuk saatPindah={saatPindah} jenis="utama" ukuran="md">
              Masuk lagi
            </TautanMasuk>
          )}
          <Tombol onClick={saatKeluar} disabled={sibuk} ukuran="md">
            Keluar
          </Tombol>
          {!sesiHabis && (
            <Tombol onClick={saatHapus} disabled={sibuk} jenis="bahaya" ukuran="md">
              Hapus progres di akun
            </Tombol>
          )}
        </div>
      ) : sedangMasuk ? (
        <p className="text-sm text-redup">Menyatukan progresmu…</p>
      ) : (
        <TautanMasuk saatPindah={saatPindah} jenis="utama" ukuran="md" className="w-full">
          Masuk dengan Google
        </TautanMasuk>
      )}
      <p role="status" className={`text-sm font-semibold text-pretty ${pesan ? "mt-3" : ""}`}>
        {pesan}
      </p>
    </>
  );
}

/** Ajakan di Dashboard; hilang setelah masuk, kecuali sesinya berakhir. */
export function SimpanProgres() {
  const akun = useAkun();
  const { sedangMasuk, sesiHabis } = useKeadaan();
  if (!LOGIN_TERSEDIA || akun === undefined || (akun && !sesiHabis)) return null;
  if (sedangMasuk) {
    return (
      <p role="status" className="text-sm font-semibold text-redup">
        Menyatukan progresmu…
      </p>
    );
  }
  return <TautanMasuk className="shrink-0 px-3! sm:px-4!">{akun ? "Masuk lagi" : "Simpan progresku"}</TautanMasuk>;
}

function Pemilik({ akun }: { akun: Akun }) {
  const status = useStatus();
  const { sesiHabis } = useKeadaan();
  const [fotoGagal, setFotoGagal] = useState("");
  return (
    <div className="mb-1 flex min-w-0 items-center gap-3">
      {akun.foto && fotoGagal !== akun.foto ? (
        // Foto kecil langsung dari Google, tidak perlu lewat pengolah gambar Next.js.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={akun.foto}
          alt=""
          width={48}
          height={48}
          referrerPolicy="no-referrer"
          onError={() => setFotoGagal(akun.foto)}
          className="size-12 shrink-0 rounded-2xl border border-garis object-cover"
        />
      ) : (
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-2xl bg-utama text-xl font-extrabold text-atas-utama">
          {akun.nama.charAt(0).toUpperCase()}
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate font-extrabold">{akun.nama}</p>
        <p role="status" className="flex items-center gap-2 text-sm text-redup">
          <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${WARNA_STATUS[status]}`} />
          {status}
          {sesiHabis && ", sesi login berakhir"}
        </p>
      </div>
    </div>
  );
}
