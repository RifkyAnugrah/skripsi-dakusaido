"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { DUNIA, SEMUA_POS, type Dunia, type Pos } from "@/lib/alur";
import {
  batalkanTandaan,
  hitungBintang,
  hitungDunia,
  hitungSemua,
  hitungSemuaBintang,
  hitungTahap,
  tutupTandaan,
  ubahCentang,
  useCentang,
  useTandaan,
  type Centang,
} from "@/lib/progres";
import { layarLebar } from "@/lib/layar";
import { BatangProgres } from "./batang-progres";
import { Bintang, Coretan, IkonCentang, IkonPosPeta, SatuBintang } from "./ikon-peta";
import { DialogPos, IsiPos, type Rayakan } from "./panel-pos";

const gayaTombolKecil =
  "tombol-3d min-h-11 cursor-pointer rounded-xl px-4 font-bold " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus";

/** Letak pos di jalur berliku, antara -1 (kiri) dan 1 (kanan). */
const letak = (i: number) => Number(Math.sin((i * Math.PI) / 3).toFixed(2));
const geser = (x: number) => ({ "--x": x }) as CSSProperties;

/** Di layar lebar paling banyak lima pos per baris, dan arah barisnya bergantian. */
const PER_BARIS = 5;

function petak(i: number) {
  const baris = Math.floor(i / PER_BARIS);
  const urut = i % PER_BARIS;
  return { baris, mundur: baris % 2 === 1, kolom: baris % 2 ? PER_BARIS - 1 - urut : urut };
}

/** Titik di belokan ke baris berikutnya: [samping, atas] dalam persen, berjarak sama di setengah elips. */
const BELOKAN = [
  [0, 0],
  [60, 10],
  [87, 25],
  [99, 42],
  [99, 58],
  [87, 75],
  [60, 90],
  [0, 100],
] as const;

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
      tombol?.scrollIntoView({ block: layarLebar() ? "nearest" : "center" });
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
    const judul = document.getElementById("judul-dunia");
    judul?.focus({ preventScroll: true });
    // Di layar lebar seluruh petanya diperlihatkan, bukan hanya judulnya.
    if (layarLebar()) judul?.closest("section")?.scrollIntoView({ block: "nearest" });
    else judul?.scrollIntoView({ block: "center" });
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
      <RingkasPeta centang={centang} />
      <div role="status">
        {tandaan.length > 0 && (
          <div className="stiker mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-biru-muda p-4">
            <p className="font-semibold">{tandaan.length} tugas ditandai selesai.</p>
            <div className="flex gap-3">
              <button type="button" onClick={batalkanTandaan} className={`${gayaTombolKecil} bg-kartu`}>
                Batalkan
              </button>
              <button type="button" onClick={tutupTandaan} className={`${gayaTombolKecil} bg-emas text-arang`}>
                Oke
              </button>
            </div>
          </div>
        )}
      </div>

      <div role="group" aria-label="Pilih tahap" className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-6 lg:gap-x-3">
        {DUNIA.map((d) => {
          const aktif = d.kode === dunia.kode;
          const { persen, tuntas } = hitungTahap(d, centang);
          return (
            <button
              key={d.kode}
              type="button"
              data-dunia={d.kode}
              aria-pressed={aktif}
              aria-label={`Tahap ${d.nomor}: ${d.nama}, ${persen}% selesai`}
              onClick={() => pilih(d)}
              className={`tombol-3d flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center rounded-2xl px-1 py-1.5 lg:min-h-14 lg:px-2.5 lg:py-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus ${
                aktif ? "warna-dunia" : "bg-kartu text-tinta"
              }`}
            >
              <span className="contents lg:flex lg:max-w-full lg:items-center lg:gap-1.5">
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full border-2 border-tepi text-xs font-bold ${
                    aktif ? "bg-white text-arang" : "warna-dunia"
                  }`}
                >
                  {tuntas ? <IkonCentang className="size-3.5" /> : d.nomor}
                </span>
                <span className="huruf-judul mt-1 text-[0.8125rem] leading-tight lg:mt-0 lg:text-left xl:text-sm">
                  {d.nama}
                </span>
              </span>
              <span
                aria-hidden
                className={`mt-1.5 h-2 w-full overflow-hidden rounded-full border-[1.5px] border-tepi max-lg:hidden ${aktif ? "bg-white" : "bg-latar"}`}
              >
                <span
                  className={`block h-full ${aktif ? "bg-arang" : "bg-(--dunia)"}`}
                  style={{ width: `${persen}%` }}
                />
              </span>
            </button>
          );
        })}
      </div>

      <section
        aria-labelledby="judul-dunia"
        data-dunia={dunia.kode}
        className="peta stiker mt-6 overflow-hidden rounded-3xl lg:mt-5"
      >
        <header className="warna-dunia border-b-[2.5px] border-tepi px-4 py-4 sm:px-6 lg:py-2.5">
          <div className="flex items-start justify-between gap-3 lg:items-center">
            <div className="min-w-0 lg:flex lg:items-baseline lg:gap-3">
              <p className="text-sm font-bold">
                Tahap {dunia.nomor}
                <span className="max-lg:hidden">
                  {" "}
                  · {h.posSelesai} dari {dunia.pos.length} pos selesai
                </span>
              </p>
              <h2
                id="judul-dunia"
                tabIndex={-1}
                className="huruf-judul text-2xl leading-tight outline-none sm:text-3xl lg:order-first lg:text-2xl"
              >
                {dunia.nama}
              </h2>
            </div>
            <p className="flex shrink-0 items-center gap-1 rounded-xl border-2 border-tepi bg-white px-2 py-1 font-bold text-arang tabular-nums">
              <SatuBintang className="size-5" />
              <span className="sr-only">Bintang: </span>
              {h.bintang}/{h.bintangMaks}
            </p>
          </div>
          <p className="mt-3 mb-1.5 text-sm font-semibold lg:hidden">
            {h.posSelesai} dari {dunia.pos.length} pos selesai
          </p>
          <div className="[--dunia:var(--color-emas)] lg:hidden">
            <BatangProgres persen={h.persen} label={`Progres ${dunia.nama}`} />
          </div>
        </header>

        <div className="relative">
          <CoretanSudut jumlahPos={dunia.pos.length} nomor={dunia.nomor} />
          <ol
            data-baris={Math.ceil(dunia.pos.length / PER_BARIS)}
            data-sedikit={dunia.pos.length <= 3 || undefined}
            className="peta-kelok px-2 pt-10 pb-8 lg:px-0 lg:pt-7.5 lg:pb-7 lg:data-[baris='1']:pt-12 lg:data-[baris='1']:pb-14"
            style={{ "--kolom": Math.min(dunia.pos.length, PER_BARIS) } as CSSProperties}
          >
            {dunia.pos.map((p, i) => (
              <PosDiPeta
                key={p.kode}
                pos={p}
                urutan={i}
                coretan={dunia.nomor * 2 + i}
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
        </div>

        {sesudah && (
          <div className="px-4 pb-8 text-center lg:hidden">
            <button
              type="button"
              data-dunia={sesudah.kode}
              onClick={() => pindahDanGulir(sesudah)}
              className="tombol-3d warna-dunia min-h-12 cursor-pointer rounded-xl px-5 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus"
            >
              Lihat tahap berikutnya: {sesudah.nama}
            </button>
          </div>
        )}

        <nav aria-label="Pindah tahap" className="flex justify-between gap-4 px-6 pb-4 max-lg:hidden">
          {[
            { nama: "Tahap sebelumnya", tujuan: DUNIA[dunia.nomor - 2] },
            { nama: "Tahap berikutnya", tujuan: sesudah },
          ].map(
            ({ nama, tujuan }) =>
              tujuan && (
                <button
                  key={nama}
                  type="button"
                  data-dunia={tujuan.kode}
                  onClick={() => pindahDanGulir(tujuan)}
                  className={`${gayaTombolKecil} warna-dunia ${tujuan === sesudah ? "ml-auto" : ""}`}
                >
                  {nama}: {tujuan.nama}
                </button>
              ),
          )}
        </nav>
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

/** Judul halaman di layar lebar, dengan ringkasan di sisi kanannya. */
function RingkasPeta({ centang }: { centang: Centang }) {
  const { bintang, maks } = hitungSemuaBintang(centang);
  const { persen } = hitungSemua(centang);
  return (
    <div className="absolute top-0 right-0 flex items-center gap-3 max-lg:hidden">
      <p className="stiker flex items-center gap-2 rounded-2xl bg-kartu px-4 py-2 text-xl font-extrabold tabular-nums">
        <SatuBintang className="size-7" />
        <span className="sr-only">Total bintang: </span>
        {bintang}/{maks}
      </p>
      <p className="stiker rounded-2xl bg-emas px-4 py-2 text-xl font-extrabold text-arang tabular-nums">
        {persen}% <span className="text-sm font-bold">selesai</span>
      </p>
    </div>
  );
}

/** Coretan di layar lebar: di petak yang tidak terisi pos, atau di sudut peta bila hanya satu baris. */
function CoretanSudut({ jumlahPos, nomor }: { jumlahPos: number; nomor: number }) {
  const letaknya =
    jumlahPos > PER_BARIS
      ? ["bottom-20 left-10 size-16 -rotate-12", "bottom-8 left-28 size-11 rotate-12"]
      : jumlahPos <= 3
        ? [
            "top-6 left-6 size-14 -rotate-12",
            "top-6 right-6 size-14 rotate-12",
            "bottom-6 left-6 size-14 rotate-6",
            "right-6 bottom-6 size-14 -rotate-6",
          ]
        : ["top-4 left-4 size-10 -rotate-12 max-xl:hidden", "top-4 right-4 size-10 rotate-12 max-xl:hidden"];
  return (
    <div aria-hidden className="pointer-events-none text-tinta opacity-25 max-lg:hidden">
      {letaknya.map((gaya, i) => (
        <Coretan key={gaya} urutan={nomor * 2 + i} className={`absolute ${gaya}`} />
      ))}
    </div>
  );
}

const KELILING = 2 * Math.PI * 47;

function PosDiPeta({
  pos,
  urutan,
  coretan,
  jumlahPos,
  centang,
  berikutnya,
  baru,
  saatBuka,
}: {
  pos: Pos;
  urutan: number;
  /** Nomor coretan di sampingnya, bergiliran antarpos. */
  coretan: number;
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
  const { baris, kolom, mundur } = petak(urutan);
  const adaLanjutan = urutan < jumlahPos - 1;
  const titik = `absolute size-3 rounded-full border-2 border-tepi ${tuntas ? "bg-(--dunia)" : "bg-kartu"}`;
  const kiri = x > 0 || (x === 0 && urutan % 2 === 1);

  return (
    <li
      className="relative"
      style={{ "--k": kolom + 1, "--b": baris + 1 } as CSSProperties}
    >
      {adaLanjutan && (
        <div
          aria-hidden
          className="pointer-events-none absolute top-[calc(1.75rem+var(--cincin)/2)] size-full max-lg:hidden"
        >
          {petak(urutan + 1).baris === baris ? (
            <div
              className={`absolute flex w-[calc(100%-var(--cincin)-2*var(--jarak))] -translate-y-1/2 justify-between ${
                mundur ? "right-[calc(50%+var(--cincin)/2+var(--jarak))] flex-row-reverse" : "left-[calc(50%+var(--cincin)/2+var(--jarak))]"
              }`}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className={`${titik} static ${i > 2 ? "max-xl:hidden" : ""}`} />
              ))}
            </div>
          ) : (
            <div
              className={`absolute h-full w-5 xl:w-9 ${
                mundur ? "right-[calc(50%+var(--cincin)/2+var(--jarak)+0.375rem)] -scale-x-100" : "left-[calc(50%+var(--cincin)/2+var(--jarak)+0.375rem)]"
              }`}
            >
              {BELOKAN.map(([samping, atas]) => (
                <span
                  key={atas}
                  className={`${titik} -translate-1/2`}
                  style={{ left: `${samping}%`, top: `${atas}%` }}
                />
              ))}
            </div>
          )}
        </div>
      )}
      <Coretan
        urutan={coretan}
        className={`pointer-events-none absolute top-6 size-11 text-tinta opacity-25 sm:size-16 lg:hidden ${
          kiri ? "left-1 -rotate-12 sm:left-12" : "right-1 rotate-12 sm:right-12"
        }`}
      />
      <div className="geser relative mx-auto flex w-40 flex-col items-center lg:w-full" style={geser(x)}>
        {berikutnya && (
          <p className="loncat relative mb-4 rounded-xl lg:absolute lg:top-0 lg:z-1 lg:mb-0 lg:py-0.5 lg:text-xs border-[2.5px] border-tepi bg-white px-3 py-1 text-sm font-extrabold whitespace-nowrap text-arang">
            MULAI DI SINI
            <span
              aria-hidden
              className="absolute -bottom-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-r-[2.5px] border-b-[2.5px] border-tepi bg-white"
            />
          </p>
        )}
        <div className="relative grid size-28 place-items-center lg:mt-7 lg:size-(--cincin)">
          {berikutnya && <span aria-hidden className="denyut absolute inset-0 rounded-full bg-(--dunia)" />}
          {(berikutnya || (selesai > 0 && !tuntas)) && (
            <svg aria-hidden viewBox="0 0 112 112" className="absolute inset-0 -rotate-90" fill="none">
              <circle cx="56" cy="56" r="47" stroke="var(--color-tepi)" strokeWidth="12" />
              <circle cx="56" cy="56" r="47" stroke="var(--color-kartu)" strokeWidth="7" />
              <circle
                cx="56"
                cy="56"
                r="47"
                stroke="var(--dunia)"
                strokeWidth="7"
                strokeDasharray={KELILING}
                strokeDashoffset={KELILING * (1 - selesai / jumlah)}
              />
            </svg>
          )}
          <button
            id={`pos-${pos.kode}`}
            type="button"
            aria-haspopup="dialog"
            aria-label={`${pos.nama}${pos.acara ? `, ${pos.acara}` : ""}. ${selesai} dari ${jumlah} tugas selesai, ${bintang} dari 3 bintang.${berikutnya ? " Mulai di sini." : ""}`}
            onClick={saatBuka}
            className={`tombol-3d relative grid size-20 cursor-pointer place-items-center rounded-full [--tebal:6px] lg:size-(--bulat) focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-fokus ${
              selesai > 0 || berikutnya ? "warna-dunia" : "warna-dunia-pucat"
            }`}
          >
            <IkonPosPeta nama={pos.ikon} className="size-9 lg:size-[calc(var(--bulat)*0.5)]" />
            {tuntas && (
              <span className="absolute -right-1.5 -bottom-1 grid size-7 place-items-center rounded-full border-2 border-tepi bg-white text-arang">
                <IkonCentang className="size-4" />
              </span>
            )}
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          <Bintang
            key={baru ? "baru" : "biasa"}
            jumlah={bintang}
            muncul={baru}
            ukuran="size-6 lg:size-5"
          />
          <span aria-hidden className="text-sm text-redup tabular-nums max-lg:hidden">
            {selesai}/{jumlah}
          </span>
        </div>
        <p
          aria-hidden
          className="huruf-judul mt-1 text-center leading-tight lg:mt-0.5 lg:px-2.5 lg:py-0.5 lg:text-[0.9375rem]"
        >
          {pos.nama}
        </p>
        <p aria-hidden className="text-sm text-redup tabular-nums lg:hidden">
          {selesai}/{jumlah} tugas
        </p>
        {pos.acara && (
          <p
            aria-hidden
            className="mt-1.5 -rotate-2 rounded-lg border-2 border-tepi bg-emas px-2.5 py-0.5 text-sm font-extrabold whitespace-nowrap text-arang lg:absolute lg:top-full lg:mt-0.5 lg:text-xs"
          >
            ★ {pos.acara}
          </p>
        )}
      </div>
      {adaLanjutan && (
        <div aria-hidden className="my-4 grid justify-items-center gap-2.5 lg:hidden">
          {[0.25, 0.5, 0.75].map((bagian) => (
            <span
              key={bagian}
              style={geser(Number((x + (nanti - x) * bagian).toFixed(3)))}
              className={`geser size-3.5 rounded-full border-2 border-tepi ${tuntas ? "bg-(--dunia)" : "bg-kartu"}`}
            />
          ))}
        </div>
      )}
    </li>
  );
}
