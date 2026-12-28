import { useEffect, useRef, type ReactNode, type SyntheticEvent } from "react";
import { SEMUA_POS, type Dunia, type Pos } from "@/lib/alur";
import { useLayarLebar } from "@/lib/layar";
import { hitungTahap, posBerikut, type Centang } from "@/lib/progres";
import { Confetti } from "./confetti";
import { IkonGoyang } from "./ikon-goyang";
import { Bintang, IkonPosPeta, IkonTutup, SatuBintang } from "./ikon-peta";
import { ItemTugas } from "./item-tugas";

const gayaTombol =
  "tombol-3d inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-5 font-bold " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus";

/** Yang baru saja diselesaikan dan sedang dirayakan. */
export type Rayakan = "pos" | "dunia" | undefined;

/** Naik dari bawah di HP, di tengah layar mulai dari tablet. */
export function DialogPos({
  terbuka,
  dunia,
  saatTutup,
  children,
}: {
  terbuka: boolean;
  dunia: Dunia;
  /** Dipanggil setelah dialog benar-benar tertutup. */
  saatTutup: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Ditutup juga saat pindah halaman, supaya halaman berikutnya tidak ikut terkunci.
  useEffect(() => {
    if (!terbuka) return;
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, [terbuka]);

  return (
    <dialog
      ref={dialog}
      data-dunia={dunia.kode}
      aria-labelledby="judul-panel"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      onClose={(e) => {
        // Peristiwa tertunda dari penutupan sebelumnya, padahal panel sudah dibuka lagi.
        if (!e.currentTarget.open) saatTutup();
      }}
      className="panel stiker mx-0 mt-auto mb-0 max-h-[88dvh] w-full max-w-none flex-col overflow-hidden rounded-t-3xl bg-kartu p-0 text-tinta backdrop:bg-black/60 open:flex sm:m-auto sm:max-h-[min(46rem,calc(100dvh-3rem))] sm:max-w-xl sm:rounded-3xl lg:max-h-[85dvh] lg:max-w-160"
    >
      {terbuka && children}
    </dialog>
  );
}

/** Isi pos beserta perayaannya. */
export function IsiPos({
  dunia,
  pos,
  centang,
  berikutnya,
  rayakan,
  saatUbah,
  saatTutup,
  saatLanjut,
  saatPindahPos,
}: {
  dunia: Dunia;
  pos: Pos;
  centang: Centang;
  /** Tahap yang ditawarkan setelah tahap ini selesai; kosong bila semuanya selesai. */
  berikutnya?: Dunia;
  rayakan: Rayakan;
  saatUbah: (id: string, selesai: boolean) => void;
  saatTutup: () => void;
  saatLanjut: (tujuan: Dunia) => void;
  /** Mengganti isi panel tanpa menutupnya. */
  saatPindahPos: (tujuan: { dunia: Dunia; pos: Pos }) => void;
}) {
  const lebar = useLayarLebar();
  const h = hitungTahap(pos, centang);
  const lanjutan = h.tuntas ? posBerikut(centang, pos.kode) : undefined;

  return (
    <>
      {rayakan === "dunia" && (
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
                  saatTutup();
                }}
                className={`${gayaTombol} warna-dunia`}
              >
                Lanjut ke {berikutnya.nama}
              </button>
            )}
            <button
              type="button"
              autoFocus={!berikutnya}
              onClick={saatTutup}
              className={`${gayaTombol} bg-kartu text-tinta`}
            >
              Lihat peta
            </button>
          </div>
        </div>
      )}

      {rayakan !== "dunia" && (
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
              onClick={saatTutup}
              aria-label="Tutup"
              className="tombol-3d grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-kartu text-tinta focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-arang"
            >
              <IkonTutup />
            </button>
          </div>
          <div key={pos.kode} className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-6">
            {pos.panduan && !lebar && (
              <section className="mt-4 rounded-2xl bg-biru-muda p-4">
                <h3 className="flex items-center gap-2 font-extrabold">
                  <IkonGoyang nama="ide" /> Belum punya judul? Mulai dari sini
                </h3>
                <Panduan isi={pos.panduan} />
              </section>
            )}
            <ul className="divide-y-2 divide-garis">
              {pos.tugas.map((t) => (
                <ItemTugas
                  key={t.id}
                  tugas={t}
                  selesai={!!centang[t.id]}
                  saatUbah={(selesai) => saatUbah(t.id, selesai)}
                />
              ))}
            </ul>
            {pos.panduan && lebar && (
              <details className="mt-2 rounded-2xl bg-biru-muda px-4">
                <summary
                  onPointerEnter={goyangkanIkon}
                  onFocus={goyangkanIkon}
                  className="min-h-11 cursor-pointer py-2.5 font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus"
                >
                  <IkonGoyang nama="ide" className="mr-1.5 align-[-0.3rem]" />
                  Belum punya judul? Mulai dari sini
                </summary>
                <div className="pb-4">
                  <Panduan isi={pos.panduan} />
                </div>
              </details>
            )}
          </div>
          <div role="status">
            {h.tuntas && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t-[2.5px] border-tepi bg-biru-muda px-4 pt-3 pb-4 sm:px-6">
                {rayakan === "pos" && <Confetti />}
                <div>
                  <Bintang jumlah={3} muncul={rayakan === "pos"} ukuran="size-8" />
                  <p className="huruf-judul mt-1 text-lg">Mantap, pos ini beres!</p>
                </div>
                {lebar ? null : lanjutan ? (
                  <button
                    type="button"
                    data-dunia={lanjutan.dunia.kode}
                    onClick={() => {
                      saatPindahPos(lanjutan);
                      document.getElementById("judul-panel")?.focus();
                    }}
                    className={`${gayaTombol} warna-dunia`}
                  >
                    Lanjut: {lanjutan.pos.nama}
                  </button>
                ) : (
                  <button type="button" onClick={saatTutup} className={`${gayaTombol} warna-dunia`}>
                    Kembali ke peta
                  </button>
                )}
              </div>
            )}
          </div>
          {lebar && <PindahPos pos={pos} tuntas={h.tuntas} saatPindah={saatPindahPos} />}
        </>
      )}
    </>
  );
}

/** IkonGoyang hanya mengenali tautan, tombol, dan label; `summary` meneruskannya sendiri. */
function goyangkanIkon(e: SyntheticEvent<HTMLElement>) {
  e.currentTarget.querySelector("span")?.dispatchEvent(new PointerEvent("pointerenter"));
}

const Panduan = ({ isi }: { isi: readonly string[] }) => (
  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-pretty">
    {isi.map((p) => (
      <li key={p}>{p}</li>
    ))}
  </ol>
);

/** Ke pos di sebelahnya tanpa menutup panel; menyambung juga ke tahap lain. */
function PindahPos({
  pos,
  tuntas,
  saatPindah,
}: {
  pos: Pos;
  tuntas: boolean;
  saatPindah: (tujuan: { dunia: Dunia; pos: Pos }) => void;
}) {
  const i = SEMUA_POS.findIndex((x) => x.pos === pos);
  return (
    <nav aria-label="Pindah pos" className="grid grid-cols-2 gap-4 border-t-[2.5px] border-tepi px-6 pt-3 pb-4">
      {[
        { nama: "Pos sebelumnya", tujuan: SEMUA_POS[i - 1], gaya: "col-start-1 text-left", utama: false },
        { nama: "Pos berikutnya", tujuan: SEMUA_POS[i + 1], gaya: "col-start-2 text-right", utama: tuntas },
      ].map(
        ({ nama, tujuan, gaya, utama }) =>
          tujuan && (
            <button
              key={nama}
              type="button"
              data-dunia={tujuan.dunia.kode}
              onClick={() => {
                saatPindah(tujuan);
                // Judulnya difokuskan supaya pembaca layar membacakan pos yang baru.
                document.getElementById("judul-panel")?.focus();
              }}
              className={`tombol-3d min-h-12 min-w-0 cursor-pointer rounded-xl px-4 py-1.5 leading-tight focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus ${gaya} ${
                utama ? "warna-dunia" : "bg-kartu text-tinta"
              }`}
            >
              <span className="block text-xs font-semibold">{nama}</span>
              <span className="block truncate font-bold">{tujuan.pos.nama}</span>
            </button>
          ),
      )}
    </nav>
  );
}
