"use client";

import { useState } from "react";
import { useAkun, type Akun } from "@/lib/progres";
import {
  hapusProgresAkun,
  keluar,
  LOGIN_TERSEDIA,
  masuk,
  useKeadaan,
  useStatus,
  type Status,
} from "@/lib/sinkron";

const gayaTombol =
  "tombol-3d min-h-11 shrink-0 cursor-pointer rounded-xl px-4 font-bold disabled:cursor-default disabled:opacity-60 " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus";

const WARNA_STATUS: Record<Status, string> = {
  Tersimpan: "bg-[#7bd881]",
  Menyimpan: "bg-emas",
  "Belum tersambung": "bg-galat",
};

/** Login opsional: tombolnya bila belum login, akun dan status simpan bila sudah. */
export function AkunProgres({ ringkas = false, bisaHapus = false }: { ringkas?: boolean; bisaHapus?: boolean }) {
  const akun = useAkun();
  const { sedangMasuk, gagalMasuk, sesiHabis } = useKeadaan();
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState("");
  if (!LOGIN_TERSEDIA) return null;

  async function jalankan(kerja: () => Promise<boolean>, bilaGagal: string, bilaBerhasil = "") {
    setSibuk(true);
    setPesan("");
    const berhasil = await kerja();
    setPesan(berhasil ? bilaBerhasil : bilaGagal);
    setSibuk(false);
  }

  const saatMasuk = () => jalankan(masuk, "Halaman login belum bisa dibuka. Periksa internetmu, lalu coba lagi.");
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

  const tombolMasuk = (label: string) => (
    <button type="button" onClick={saatMasuk} disabled={sibuk || sedangMasuk} className={`${gayaTombol} bg-biru text-arang`}>
      {label}
    </button>
  );
  const galat = pesan || (gagalMasuk && !akun ? "Login belum berhasil. Coba lagi." : "");

  return (
    <section
      aria-label="Simpan progres"
      className={ringkas ? "max-lg:stiker max-lg:rounded-2xl max-lg:bg-kartu max-lg:p-4 lg:min-w-0" : "stiker rounded-2xl bg-kartu p-4 sm:px-6"}
    >
      <div className={`flex min-h-12 flex-wrap items-center gap-3 ${ringkas ? "lg:justify-end" : "justify-between"}`}>
        {akun ? (
          <>
            <Pemilik akun={akun} />
            <div className="flex flex-wrap items-center gap-3">
              {sesiHabis && tombolMasuk("Login lagi")}
              <button type="button" onClick={saatKeluar} disabled={sibuk} className={`${gayaTombol} bg-kartu`}>
                Keluar
              </button>
              {bisaHapus && !sesiHabis && (
                <button type="button" onClick={saatHapus} disabled={sibuk} className={`${gayaTombol} bg-kartu text-galat`}>
                  Hapus progres di akun
                </button>
              )}
            </div>
          </>
        ) : (
          akun === null && (
            <>
              <p className={`min-w-0 flex-1 basis-52 text-sm text-pretty text-redup ${ringkas ? "lg:flex-none lg:basis-auto" : ""}`}>
                {sedangMasuk ? (
                  "Menyatukan progresmu…"
                ) : (
                  <>
                    <span className={ringkas ? "lg:hidden" : ""}>
                      Centang tersimpan di browser ini. Login Google bila ingin membukanya di perangkat lain.
                    </span>
                    {ringkas && (
                      <span className="max-lg:hidden">Login supaya bisa dibuka di HP dan laptop.</span>
                    )}
                  </>
                )}
              </p>
              {tombolMasuk("Simpan progresku")}
            </>
          )
        )}
      </div>
      <p role="status" className={`text-sm font-semibold text-pretty ${galat ? "mt-2" : ""}`}>
        {galat}
      </p>
    </section>
  );
}

function Pemilik({ akun }: { akun: Akun }) {
  const status = useStatus();
  const { sesiHabis } = useKeadaan();
  const [fotoGagal, setFotoGagal] = useState("");
  return (
    <div className="flex min-w-0 items-center gap-3">
      {akun.foto && fotoGagal !== akun.foto ? (
        // Foto kecil langsung dari Google, tidak perlu lewat pengolah gambar Next.js.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={akun.foto}
          alt=""
          width={44}
          height={44}
          referrerPolicy="no-referrer"
          onError={() => setFotoGagal(akun.foto)}
          className="size-11 shrink-0 rounded-full border-2 border-tepi object-cover"
        />
      ) : (
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-tepi bg-biru font-bold text-arang">
          {akun.nama.charAt(0).toUpperCase()}
        </span>
      )}
      <div className="min-w-0">
        <p className="max-w-60 truncate font-bold">{akun.nama}</p>
        <p role="status" className="flex items-center gap-2 text-sm text-redup">
          <span aria-hidden className={`size-2.5 shrink-0 rounded-full border border-tepi ${WARNA_STATUS[status]}`} />
          {status}
          {sesiHabis && ", sesi login berakhir"}
        </p>
      </div>
    </div>
  );
}
