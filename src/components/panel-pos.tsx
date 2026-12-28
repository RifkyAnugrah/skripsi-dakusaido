import { useEffect, useRef, useState } from "react";
import type { Dunia, Pos } from "@/lib/alur";
import { hitungTahap, posBerikut, ubahCentang, type Centang } from "@/lib/progres";
import { Confetti } from "./confetti";
import { Bintang, IkonPosPeta, IkonTutup, SatuBintang } from "./ikon-peta";
import { ItemTugas } from "./item-tugas";

const gayaTombol =
  "tombol-3d inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-5 font-bold " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus";

/** Panel isi pos: naik dari bawah di HP, dialog di tengah di layar lebar. */
export function PanelPos({
  dunia,
  pos,
  centang,
  berikutnya,
  saatUbah,
  saatTutup,
  saatLanjut,
  saatPindahPos,
}: {
  dunia: Dunia;
  /** Kosong berarti panel tertutup. */
  pos?: Pos;
  centang: Centang;
  /** Tahap yang ditawarkan setelah tahap ini selesai; kosong bila semuanya selesai. */
  berikutnya?: Dunia;
  saatUbah: () => void;
  /** Dipanggil setelah dialog benar-benar tertutup; `tuntas` bila posnya baru saja diselesaikan. */
  saatTutup: (tuntas: boolean) => void;
  saatLanjut: (tujuan: Dunia) => void;
  /** Mengganti isi panel tanpa menutupnya. */
  saatPindahPos: (tujuan: { dunia: Dunia; pos: Pos }) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rayakan, setRayakan] = useState<"pos" | "dunia">();
  const terbuka = !!pos;

  // Ditutup juga saat pindah halaman, supaya halaman berikutnya tidak ikut terkunci.
  useEffect(() => {
    if (!terbuka) return;
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, [terbuka]);

  function ubah(id: string, selesai: boolean) {
    ubahCentang(id, selesai);
    saatUbah();
    if (!selesai || !pos) return setRayakan(undefined);
    const nanti = { ...centang, [id]: true as const };
    if (hitungTahap(dunia, nanti).tuntas) setRayakan("dunia");
    else setRayakan(hitungTahap(pos, nanti).tuntas ? "pos" : undefined);
  }

  const tutup = () => dialog.current?.close();
  const h = pos && hitungTahap(pos, centang);
  const lanjutan = h?.tuntas ? posBerikut(centang, pos?.kode) : undefined;

  return (
    <dialog
      ref={dialog}
      data-dunia={dunia.kode}
      aria-labelledby="judul-panel"
      onClick={(e) => e.target === e.currentTarget && tutup()}
      onClose={(e) => {
        // Peristiwa tertunda dari penutupan sebelumnya, padahal panel sudah dibuka lagi.
        if (e.currentTarget.open) return;
        saatTutup(!!rayakan);
        setRayakan(undefined);
      }}
      className="panel stiker mx-0 mt-auto mb-0 max-h-[88dvh] w-full max-w-none flex-col overflow-hidden rounded-t-3xl bg-kartu p-0 text-tinta backdrop:bg-black/60 open:flex sm:m-auto sm:max-h-[min(46rem,calc(100dvh-3rem))] sm:max-w-xl sm:rounded-3xl"
    >
      {pos && h && rayakan === "dunia" && (
        <div className="grid justify-items-center gap-4 overflow-y-auto px-6 py-10 text-center">
          <Confetti />
          <span className="stiker warna-dunia bintang-muncul grid size-28 place-items-center rounded-full">
            <SatuBintang className="size-16" />
          </span>
          <h2 id="judul-panel" className="huruf-judul text-3xl text-balance">
            {berikutnya ? `${dunia.nama} selesai!` : "Semua tahap selesai!"}
          </h2>
          <p role="status" className="max-w-sm text-pretty text-redup">
            {berikutnya
              ? `Semua ${dunia.tugas.length} tugasnya beres. Istirahat sebentar, lalu lanjut lagi.`
              : "Selamat, perjuanganmu terbayar!"}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {berikutnya && (
              <button
                type="button"
                autoFocus
                data-dunia={berikutnya.kode}
                onClick={() => {
                  saatLanjut(berikutnya);
                  tutup();
                }}
                className={`${gayaTombol} warna-dunia`}
              >
                Lanjut ke {berikutnya.nama}
              </button>
            )}
            <button
              type="button"
              autoFocus={!berikutnya}
              onClick={tutup}
              className={`${gayaTombol} bg-kartu text-tinta`}
            >
              Lihat peta
            </button>
          </div>
        </div>
      )}

      {pos && h && rayakan !== "dunia" && (
        <>
          <div className="warna-dunia flex items-center gap-3 border-b-[2.5px] border-tepi px-4 py-3 sm:px-6">
            <IkonPosPeta nama={pos.ikon} className="size-8 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 id="judul-panel" tabIndex={-1} className="huruf-judul text-xl leading-tight outline-none">
                {pos.nama}
              </h2>
              <p className="text-sm font-semibold">
                {h.selesai} dari {h.jumlah} tugas selesai
              </p>
            </div>
            <button
              type="button"
              onClick={tutup}
              aria-label="Tutup"
              className="tombol-3d grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-kartu text-tinta focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-arang"
            >
              <IkonTutup />
            </button>
          </div>
          <div key={pos.kode} className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-6">
            {pos.panduan && (
              <section className="mt-4 rounded-2xl bg-biru-muda p-4">
                <h3 className="font-extrabold">Belum punya judul? Mulai dari sini</h3>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-pretty">
                  {pos.panduan.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ol>
              </section>
            )}
            <ul className="divide-y-2 divide-garis">
            {pos.tugas.map((t) => (
              <ItemTugas
                key={t.id}
                tugas={t}
                selesai={!!centang[t.id]}
                saatUbah={(selesai) => ubah(t.id, selesai)}
              />
            ))}
            </ul>
          </div>
          <div role="status">
            {h.tuntas && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t-[2.5px] border-tepi bg-biru-muda px-4 pt-3 pb-4 sm:px-6">
                {rayakan === "pos" && <Confetti />}
                <div>
                  <Bintang jumlah={3} muncul={rayakan === "pos"} ukuran="size-8" />
                  <p className="huruf-judul mt-1 text-lg">Mantap, pos ini beres!</p>
                </div>
                {lanjutan ? (
                  <button
                    type="button"
                    data-dunia={lanjutan.dunia.kode}
                    onClick={() => {
                      setRayakan(undefined);
                      saatPindahPos(lanjutan);
                      document.getElementById("judul-panel")?.focus();
                    }}
                    className={`${gayaTombol} warna-dunia`}
                  >
                    Lanjut: {lanjutan.pos.nama}
                  </button>
                ) : (
                  <button type="button" onClick={tutup} className={`${gayaTombol} warna-dunia`}>
                    Kembali ke peta
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
