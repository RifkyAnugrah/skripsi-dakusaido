import type { ReactNode, SyntheticEvent } from "react";
import { SEMUA_POS, type Dunia, type Pos } from "@/lib/alur";
import { cariBerkas } from "@/lib/berkas";
import { goyangkanSekali } from "@/lib/gerak";
import { useLayarLebar } from "@/lib/layar";
import { hitungTahap, posBerikut, type Centang } from "@/lib/progres";
import { Confetti } from "./confetti";
import { IkonGoyang } from "./ikon-goyang";
import { BarProgres } from "./bar-progres";
import { TigaBintang } from "./ikon-peta";
import { ItemTugas } from "./item-tugas";
import { Popup, TombolTutup } from "./popup";
import { IkonWajib } from "./tanda-wajib";
import { gayaTombol, Tombol } from "./tombol";
import { Urungkan } from "./urungkan";

/** Yang baru saja diselesaikan dan sedang dirayakan. */
export type Rayakan = "pos" | "dunia" | undefined;

export const DialogPos = ({
  terbuka,
  saatTutup,
  children,
}: {
  terbuka: boolean;
  saatTutup: () => void;
  children: ReactNode;
}) => (
  <Popup terbuka={terbuka} saatTutup={saatTutup} idJudul="judul-panel" className="sm:max-w-160">
    {children}
  </Popup>
);

/** Isi pos beserta perayaannya. */
export function IsiPos({
  dunia,
  pos,
  centang,
  berikutnya,
  rayakan,
  saatUrung,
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
  /** Ada selama centang terakhir masih bisa diurungkan. */
  saatUrung?: () => void;
  saatUbah: (id: string, selesai: boolean) => void;
  saatTutup: () => void;
  saatLanjut: (tujuan: Dunia) => void;
  /** Mengganti isi panel tanpa menutupnya. */
  saatPindahPos: (tujuan: { dunia: Dunia; pos: Pos }) => void;
}) {
  const lebar = useLayarLebar();
  const h = hitungTahap(pos, centang);
  const unduhan = pos.unduh && cariBerkas(pos.unduh);
  const lanjutan = h.tuntas ? posBerikut(centang, pos.kode) : undefined;

  return (
    <>
      {rayakan === "dunia" && (
        <div className="grid justify-items-center gap-4 overflow-y-auto px-6 py-10 text-center">
          <Confetti />
          <span className="bintang-muncul grid size-28 place-items-center rounded-full bg-utama text-atas-utama">
            <span className="goyang inline-flex [animation-delay:0.35s]">
              <IkonGoyang nama="piala" ukuran={64} gaya="duotone" />
            </span>
          </span>
          <h2 id="judul-panel" className="huruf-judul text-xl text-balance lg:text-2xl">
            {berikutnya ? `Tahap ${dunia.nama} selesai.` : "Semua tahap selesai."}
          </h2>
          <p role="status" className="max-w-sm text-sm text-pretty text-redup">
            {berikutnya
              ? `${dunia.tugas.length} tugas di tahap ini sudah selesai.`
              : "Tidak ada tugas yang tersisa."}
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {berikutnya && (
              <Tombol
                jenis="utama"
                ukuran="md"
                autoFocus
                onClick={() => {
                  saatLanjut(berikutnya);
                  saatTutup();
                }}
              >
                Lanjut ke {berikutnya.nama}
              </Tombol>
            )}
            <Tombol ukuran="md" autoFocus={!berikutnya} onClick={saatTutup}>
              Lihat peta
            </Tombol>
          </div>
          <p className="min-h-5 text-sm">{saatUrung && <Urungkan saatUrung={saatUrung} />}</p>
        </div>
      )}

      {rayakan !== "dunia" && (
        <>
          <div className="border-b border-garis px-4 pt-3 pb-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <h2 id="judul-panel" tabIndex={-1} className="huruf-judul text-xl leading-tight outline-none lg:text-2xl">
                  {pos.nama}
                </h2>
                <p role="status" className="text-sm text-redup">
                  {saatUrung ? (
                    <Urungkan saatUrung={saatUrung} />
                  ) : (
                    `${h.selesai} dari ${h.jumlah} tugas selesai`
                  )}
                </p>
              </div>
              <TombolTutup saatTutup={saatTutup} />
            </div>
            <div className="mt-3">
              <BarProgres persen={h.persen} label="Tugas selesai di langkah ini" />
            </div>
          </div>
          <div key={pos.kode} className="flex-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-4 sm:px-6">
            {pos.wajib && (
              <p className="mt-4 mb-1 flex gap-3 rounded-2xl border border-utama p-3 text-sm text-pretty">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-utama text-atas-utama">
                  <IkonWajib className="size-4" />
                </span>
                {pos.wajib}
              </p>
            )}
            {pos.panduan && !lebar && (
              <section className="border-b border-garis py-4">
                <h3 className="flex items-center gap-2 font-extrabold">
                  <IkonGoyang nama="ide" /> Belum punya judul? Mulai dari sini
                </h3>
                <Panduan isi={pos.panduan} />
              </section>
            )}
            <ul className="divide-y divide-garis">
              {pos.tugas.map((t) => (
                <ItemTugas
                  key={t.id}
                  tugas={t}
                  selesai={!!centang[t.id]}
                  saatUbah={(selesai) => saatUbah(t.id, selesai)}
                />
              ))}
            </ul>
            {unduhan && (
              <div className="border-t border-garis pt-4">
                <a href={unduhan.lokasi} download onClick={goyangkanSekali} className={gayaTombol()}>
                  <IkonGoyang nama="unduh" ukuran={20} /> Unduh {unduhan.nama.toLowerCase()}
                </a>
              </div>
            )}
            {pos.panduan && lebar && (
              <details className="border-t border-garis pt-1">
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
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-garis px-4 pt-3 pb-4 sm:px-6">
                {rayakan === "pos" && <Confetti />}
                <div className="flex min-w-0 items-center gap-3">
                  <TigaBintang muncul={rayakan === "pos"} className="size-7" />
                  <p className="leading-tight font-extrabold">{pos.nama} selesai.</p>
                </div>
                {lebar ? null : lanjutan ? (
                  <Tombol
                    jenis="utama"
                    ukuran="md"
                    onClick={() => {
                      saatPindahPos(lanjutan);
                      document.getElementById("judul-panel")?.focus();
                    }}
                  >
                    Lanjut: {lanjutan.pos.nama}
                  </Tombol>
                ) : (
                  <Tombol jenis="utama" ukuran="md" onClick={saatTutup}>
                    Kembali ke peta
                  </Tombol>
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
    <nav aria-label="Pindah langkah" className="grid grid-cols-2 gap-3 border-t border-garis px-6 pt-3 pb-4">
      {[
        { nama: "Sebelumnya", tujuan: SEMUA_POS[i - 1], gaya: "col-start-1 text-left!", utama: false },
        { nama: "Berikutnya", tujuan: SEMUA_POS[i + 1], gaya: "col-start-2 text-right!", utama: tuntas },
      ].map(
        ({ nama, tujuan, gaya, utama }) =>
          tujuan && (
            <Tombol
              key={nama}
              jenis={utama ? "utama" : "kedua"}
              ukuran="md"
              onClick={() => {
                saatPindah(tujuan);
                // Judulnya difokuskan supaya pembaca layar membacakan pos yang baru.
                document.getElementById("judul-panel")?.focus();
              }}
              className={`block! min-w-0 ${gaya}`}
            >
              <span className="block text-xs font-semibold">{nama}</span>
              <span className="block truncate">{tujuan.pos.nama}</span>
            </Tombol>
          ),
      )}
    </nav>
  );
}
