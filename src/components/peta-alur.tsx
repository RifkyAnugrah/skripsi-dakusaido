"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { DUNIA, SEMUA_POS, type Dunia, type Pos } from "@/lib/alur";
import {
  batalkanTandaan,
  hitungBintang,
  hitungDunia,
  hitungTahap,
  tutupTandaan,
  ubahCentang,
  useCentang,
  useTandaan,
  type Centang,
} from "@/lib/progres";
import { gayaKartu } from "./kartu";
import { Bintang, IkonCentang, IkonPosPeta, SatuBintang } from "./ikon-peta";
import { Label } from "./label";
import { DialogPos, IsiPos, type Rayakan } from "./panel-pos";
import { Tombol } from "./tombol";

/** Letak pos di jalur berliku, antara -1 (kiri) dan 1 (kanan). */
const letak = (i: number) => Number(Math.sin(i * 1.15).toFixed(3));
const geser = (x: number) => ({ "--x": x }) as CSSProperties;

/** Alamatnya mengikuti tahap atau pos terakhir, supaya tombol kembali browser menuju ke sana lagi. */
function tulisAlamat(kode: string) {
  // Panel juga tertutup saat pindah halaman; alamat halaman tujuan jangan diubah.
  if (window.location.pathname === "/alur") window.history.replaceState(null, "", `#${kode}`);
}

export function PetaAlur() {
  const centang = useCentang();
  const tandaan = useTandaan();
  const kini = DUNIA.find((d) => !hitungTahap(d, centang).tuntas);
  // Tahap yang dipilih pengguna; kosong berarti mengikuti tahap saat ini.
  const [pilihan, setPilihan] = useState<string>();
  // Pos yang isinya tampil di dialog.
  const [posDipilih, setPosDipilih] = useState<string>();
  const [dialogBuka, setDialogBuka] = useState(false);
  const [rayakan, setRayakan] = useState<Rayakan>();
  // Pos yang dituju dari tautan, supaya digulir sampai terlihat.
  const [tujuanPos, setTujuanPos] = useState<{ kode: string }>();
  // Pos yang baru saja selesai, supaya bintangnya muncul satu per satu di peta.
  const [baru, setBaru] = useState<string>();

  const dunia = DUNIA.find((d) => d.kode === pilihan) ?? kini ?? DUNIA[DUNIA.length - 1];
  const h = hitungDunia(dunia, centang);
  const sesudah = DUNIA[dunia.nomor];
  const pos = dunia.pos.find((p) => p.kode === posDipilih) ?? dunia.pos[0];

  useEffect(() => {
    // Tautan seperti /alur#hasil membuka tahapnya, /alur#hasil-revisi membuka isi posnya.
    const buka = () => {
      const kode = window.location.hash.slice(1);
      const tujuan = SEMUA_POS.find((x) => x.pos.kode === kode);
      if (tujuan) {
        setPilihan(tujuan.dunia.kode);
        setPosDipilih(kode);
        setRayakan(undefined);
        setDialogBuka(true);
        setTujuanPos({ kode });
      } else if (DUNIA.some((d) => d.kode === kode)) {
        setPilihan(kode);
        setPosDipilih(undefined);
        setRayakan(undefined);
        setDialogBuka(false);
      }
    };
    buka();
    window.addEventListener("hashchange", buka);
    return () => window.removeEventListener("hashchange", buka);
  }, []);

  useEffect(() => {
    if (!tujuanPos) return;
    // Ditunda satu bingkai supaya tidak ditimpa pengaturan gulir saat pindah halaman.
    const bingkai = requestAnimationFrame(() => {
      const tombol = document.getElementById(`pos-${tujuanPos.kode}`);
      tombol?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(bingkai);
  }, [tujuanPos]);

  function pilih(d: Dunia) {
    setPilihan(d.kode);
    setPosDipilih(undefined);
    setRayakan(undefined);
    setBaru(undefined);
    tulisAlamat(d.kode);
  }

  function pindahDanGulir(d: Dunia) {
    pilih(d);
    document.getElementById("judul-dunia")?.focus({ preventScroll: true });
    document.getElementById("peta")?.scrollIntoView({ block: "start" });
  }

  function bukaPos(tujuan: { dunia: Dunia; pos: Pos }) {
    // Peta tetap di tahap ini walau tahapnya baru saja tuntas.
    setPilihan(tujuan.dunia.kode);
    setPosDipilih(tujuan.pos.kode);
    setRayakan(undefined);
    tulisAlamat(tujuan.pos.kode);
  }

  function ubah(id: string, selesai: boolean) {
    ubahCentang(id, selesai);
    setPilihan(dunia.kode);
    setPosDipilih(pos.kode);
    const nanti = { ...centang, [id]: true as const };
    const posTuntas = selesai && hitungTahap(pos, nanti).tuntas;
    setRayakan(!posTuntas ? undefined : hitungTahap(dunia, nanti).tuntas ? "dunia" : "pos");
  }

  return (
    <>
      <div role="status">
        {tandaan.length > 0 && (
          <div className={`${gayaKartu} mb-4 flex flex-wrap items-center justify-between gap-3 p-4`}>
            <p className="text-sm font-extrabold">{tandaan.length} tugas ditandai selesai.</p>
            <div className="flex gap-2">
              <Tombol onClick={batalkanTandaan}>Batalkan</Tombol>
              <Tombol jenis="utama" onClick={tutupTandaan}>
                Oke
              </Tombol>
            </div>
          </div>
        )}
      </div>

      <div role="group" aria-label="Pilih tahap" className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
        {DUNIA.map((d) => {
          const aktif = d.kode === dunia.kode;
          const { persen } = hitungTahap(d, centang);
          return (
            <button
              key={d.kode}
              type="button"
              data-dunia={d.kode}
              aria-pressed={aktif}
              aria-label={`Tahap ${d.nomor}: ${d.nama}, ${persen}% selesai`}
              onClick={() => pilih(d)}
              className={`tombol-3d flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-between gap-1.5 rounded-2xl border-2 px-1.5 py-2 text-xs leading-tight font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus ${
                aktif
                  ? "border-(--dunia) bg-[color-mix(in_srgb,var(--dunia)_12%,var(--color-kartu))] [--bibir:var(--dunia-bibir)]"
                  : "border-garis bg-kartu"
              }`}
            >
              <span className="my-auto">{d.nama}</span>
              <span aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-garis">
                <span className="block h-full rounded-full bg-(--dunia)" style={{ width: `${persen}%` }} />
              </span>
            </button>
          );
        })}
      </div>

      <section id="peta" aria-labelledby="judul-dunia" data-dunia={dunia.kode} className="peta mt-5 scroll-mt-2">
        <header className="warna-dunia sticky top-2 z-10 flex items-center justify-between gap-3 rounded-2xl border-2 border-white/20 px-4 py-3 shadow-[0_5px_0_var(--dunia-bibir)] sm:px-5">
          <div className="min-w-0">
            <p className="text-xs font-extrabold tracking-wider uppercase">
              Tahap {dunia.nomor} · {h.posSelesai}/{dunia.pos.length} pos
            </p>
            <h2 id="judul-dunia" tabIndex={-1} className="truncate text-base leading-snug font-extrabold outline-none sm:text-lg">
              {dunia.nama}
            </h2>
          </div>
          <p className="flex min-h-10 shrink-0 items-center gap-1 rounded-xl bg-white/25 px-2.5 text-sm font-extrabold tabular-nums">
            <SatuBintang className="size-4.5" />
            <span className="sr-only">Bintang: </span>
            {h.bintang}/{h.bintangMaks}
          </p>
        </header>

        <ol className="overflow-x-clip pt-9 pb-6">
          {dunia.pos.map((p, i) => (
            <PosDiPeta
              key={p.kode}
              pos={p}
              urutan={i}
              jumlahPos={dunia.pos.length}
              centang={centang}
              berikutnya={dunia === kini && p === dunia.pos.find((x) => !hitungTahap(x, centang).tuntas)}
              baru={baru === p.kode}
              saatBuka={() => {
                setBaru(undefined);
                bukaPos({ dunia, pos: p });
                setDialogBuka(true);
              }}
            />
          ))}
        </ol>

        {sesudah && (
          <div className="pb-4 text-center">
            <Tombol ukuran="md" onClick={() => pindahDanGulir(sesudah)}>
              Lanjut ke {sesudah.nama}
            </Tombol>
          </div>
        )}
      </section>

      <DialogPos
        terbuka={dialogBuka}
        dunia={dunia}
        saatTutup={() => {
          if (rayakan) setBaru(pos.kode);
          setRayakan(undefined);
          setDialogBuka(false);
          tulisAlamat(dunia.kode);
          document.getElementById(`pos-${pos.kode}`)?.focus();
        }}
      >
        <IsiPos
          dunia={dunia}
          pos={pos}
          centang={centang}
          berikutnya={kini}
          rayakan={rayakan}
          saatUbah={ubah}
          saatTutup={() => setDialogBuka(false)}
          saatLanjut={pindahDanGulir}
          saatPindahPos={bukaPos}
        />
      </DialogPos>
    </>
  );
}

const KELILING = 2 * Math.PI * 46;

function PosDiPeta({
  pos,
  urutan,
  jumlahPos,
  centang,
  berikutnya,
  baru,
  saatBuka,
}: {
  pos: Pos;
  urutan: number;
  jumlahPos: number;
  centang: Centang;
  berikutnya: boolean;
  baru: boolean;
  saatBuka: () => void;
}) {
  const { selesai, jumlah, tuntas } = hitungTahap(pos, centang);
  const bintang = hitungBintang(pos.tugas, centang);
  const x = letak(urutan);
  const nanti = letak(urutan + 1);

  return (
    <li>
      <div className="geser relative mx-auto flex w-40 flex-col items-center" style={geser(x)}>
        {berikutnya && (
          <p className="loncat relative mb-5 rounded-xl border-2 border-garis bg-kartu px-3.5 py-1 text-xs font-extrabold tracking-wider text-tautan uppercase shadow-[0_3px_0_var(--color-bibir)]">
            Mulai
            <span
              aria-hidden
              className="absolute -bottom-1.5 left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-garis bg-kartu"
            />
          </p>
        )}
        <div className="relative grid size-20 place-items-center">
          {berikutnya && <span aria-hidden className="denyut absolute -inset-2 rounded-full bg-(--dunia)" />}
          {(berikutnya || (selesai > 0 && !tuntas)) && (
            <svg aria-hidden viewBox="0 0 104 104" className="absolute -inset-3 -rotate-90" fill="none" strokeWidth="6">
              <circle cx="52" cy="52" r="46" stroke="var(--color-garis)" />
              {selesai > 0 && (
                <circle
                  cx="52"
                  cy="52"
                  r="46"
                  stroke="var(--dunia)"
                  strokeLinecap="round"
                  strokeDasharray={KELILING}
                  strokeDashoffset={KELILING * (1 - selesai / jumlah)}
                />
              )}
            </svg>
          )}
          <button
            id={`pos-${pos.kode}`}
            type="button"
            aria-haspopup="dialog"
            aria-label={`${pos.nama}${pos.acara ? `, ${pos.acara}` : ""}. ${selesai} dari ${jumlah} tugas selesai, ${bintang} dari 3 bintang.${berikutnya ? " Mulai di sini." : ""}`}
            onClick={saatBuka}
            className={`tombol-3d relative grid size-20 scroll-mt-28 scroll-mb-40 cursor-pointer place-items-center rounded-full [--tebal:7px] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-fokus ${
              selesai > 0 || berikutnya ? "warna-dunia" : "warna-dunia-pucat"
            }`}
          >
            <span aria-hidden className="absolute inset-x-3.5 top-2 h-3 rounded-full bg-white/25" />
            <IkonPosPeta nama={pos.ikon} berkala={berikutnya} className="relative size-8.5" />
            {tuntas && (
              <span className="absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full border-2 border-latar bg-sukses text-(--teks-gelap)">
                <IkonCentang className="size-4" />
              </span>
            )}
          </button>
        </div>
        <div className="mt-5">
          <Bintang key={baru ? "baru" : "biasa"} jumlah={bintang} muncul={baru} ukuran="size-4.5" />
        </div>
        <p aria-hidden className="mt-1.5 text-center text-sm leading-snug font-extrabold">
          {pos.nama}
        </p>
        <p aria-hidden className="text-xs font-semibold text-redup tabular-nums">
          {selesai}/{jumlah} tugas
        </p>
        {pos.acara && (
          <Label aria-hidden className="mt-1.5 whitespace-nowrap">
            {pos.acara}
          </Label>
        )}
      </div>
      {urutan < jumlahPos - 1 && (
        <div aria-hidden className="my-3 grid justify-items-center gap-2.5">
          {[0.25, 0.5, 0.75].map((bagian) => (
            <span
              key={bagian}
              style={geser(Number((x + (nanti - x) * bagian).toFixed(3)))}
              className={`geser size-3 rounded-full ${
                tuntas ? "bg-(--dunia) opacity-75 shadow-[0_2px_0_rgb(0_0_0/0.2)]" : "bg-garis shadow-[0_2px_0_var(--color-kunci-bibir)]"
              }`}
            />
          ))}
        </div>
      )}
    </li>
  );
}
