"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { DUNIA, SEMUA_POS, type Dunia, type Pos } from "@/lib/alur";
import {
  batalkanTandaan,
  hitungBintang,
  hitungDunia,
  hitungTahap,
  tutupTandaan,
  useCentang,
  useTandaan,
  type Centang,
} from "@/lib/progres";
import { BatangProgres } from "./batang-progres";
import { Bintang, Coretan, IkonCentang, IkonPosPeta, SatuBintang } from "./ikon-peta";
import { PanelPos } from "./panel-pos";

const gayaTombolKecil =
  "tombol-3d min-h-11 cursor-pointer rounded-xl px-4 font-bold " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus";

/** Letak pos di jalur berliku, antara -1 (kiri) dan 1 (kanan). */
const letak = (i: number) => Number(Math.sin((i * Math.PI) / 3).toFixed(2));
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
  const [posTerbuka, setPosTerbuka] = useState<string>();
  // Pos yang dituju dari halaman lain: digulir ke sana, panelnya dibuka pengguna sendiri.
  const [tujuanPos, setTujuanPos] = useState<{ kode: string }>();
  // Pos yang baru saja selesai, supaya bintangnya muncul satu per satu di peta.
  const [baru, setBaru] = useState<string>();

  const dunia = DUNIA.find((d) => d.kode === pilihan) ?? kini ?? DUNIA[DUNIA.length - 1];
  const h = hitungDunia(dunia, centang);
  const sesudah = DUNIA[dunia.nomor];

  useEffect(() => {
    // Tautan seperti /alur#hasil membuka tahapnya, /alur#hasil-revisi menuju posnya.
    const buka = () => {
      const kode = window.location.hash.slice(1);
      const tujuan = SEMUA_POS.find((x) => x.pos.kode === kode);
      if (tujuan) {
        setPilihan(tujuan.dunia.kode);
        setPosTerbuka(undefined);
        setTujuanPos({ kode });
      } else if (DUNIA.some((d) => d.kode === kode)) {
        setPilihan(kode);
        setPosTerbuka(undefined);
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
      tombol?.focus({ preventScroll: true });
      tombol?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(bingkai);
  }, [tujuanPos]);

  function pilih(d: Dunia) {
    setPilihan(d.kode);
    setBaru(undefined);
    tulisAlamat(d.kode);
  }

  function pindahDanGulir(d: Dunia) {
    pilih(d);
    const judul = document.getElementById("judul-dunia");
    judul?.focus({ preventScroll: true });
    judul?.scrollIntoView({ block: "center" });
  }

  return (
    <>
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

      <div role="group" aria-label="Pilih tahap" className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-6">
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
              className={`tombol-3d flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center rounded-2xl px-1 py-1.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fokus ${
                aktif ? "warna-dunia" : "bg-kartu text-tinta"
              }`}
            >
              <span
                className={`grid size-6 place-items-center rounded-full border-2 border-tepi text-xs font-bold ${
                  aktif ? "bg-white text-arang" : "warna-dunia"
                }`}
              >
                {tuntas ? <IkonCentang className="size-3.5" /> : d.nomor}
              </span>
              <span className="huruf-judul mt-1 text-[0.8125rem] leading-tight">{d.nama}</span>
            </button>
          );
        })}
      </div>

      <section
        aria-labelledby="judul-dunia"
        data-dunia={dunia.kode}
        className="peta stiker mt-6 overflow-hidden rounded-3xl"
      >
        <header className="warna-dunia border-b-[2.5px] border-tepi px-4 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold">Tahap {dunia.nomor}</p>
              <h2
                id="judul-dunia"
                tabIndex={-1}
                className="huruf-judul text-2xl leading-tight outline-none sm:text-3xl"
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
          <p className="mt-3 mb-1.5 text-sm font-semibold">
            {h.posSelesai} dari {dunia.pos.length} pos selesai
          </p>
          <div className="[--dunia:var(--color-emas)]">
            <BatangProgres persen={h.persen} label={`Progres ${dunia.nama}`} />
          </div>
        </header>

        <ol className="px-2 pt-10 pb-8">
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
                setPosTerbuka(p.kode);
                tulisAlamat(p.kode);
              }}
            />
          ))}
        </ol>

        {sesudah && (
          <div className="px-4 pb-8 text-center">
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
      </section>

      <PanelPos
        dunia={dunia}
        pos={dunia.pos.find((p) => p.kode === posTerbuka)}
        centang={centang}
        berikutnya={kini}
        // Peta tetap di tahap ini walau tahapnya baru saja tuntas.
        saatUbah={() => setPilihan(dunia.kode)}
        saatTutup={(tuntas) => {
          if (tuntas) setBaru(posTerbuka);
          const tujuan = document.getElementById(`pos-${posTerbuka}`);
          setPosTerbuka(undefined);
          tulisAlamat(dunia.kode);
          tujuan?.focus();
        }}
        saatLanjut={pindahDanGulir}
        saatPindahPos={(tujuan) => {
          setPilihan(tujuan.dunia.kode);
          setPosTerbuka(tujuan.pos.kode);
          tulisAlamat(tujuan.pos.kode);
        }}
      />
    </>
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
  const kiri = x > 0 || (x === 0 && urutan % 2 === 1);

  return (
    <li className="relative">
      <Coretan
        urutan={coretan}
        className={`pointer-events-none absolute top-6 size-11 text-tinta opacity-25 sm:size-16 ${
          kiri ? "left-1 -rotate-12 sm:left-12" : "right-1 rotate-12 sm:right-12"
        }`}
      />
      <div className="geser relative mx-auto flex w-40 flex-col items-center" style={geser(x)}>
        {berikutnya && (
          <p className="loncat relative mb-4 rounded-xl border-[2.5px] border-tepi bg-white px-3 py-1 text-sm font-extrabold whitespace-nowrap text-arang">
            MULAI DI SINI
            <span
              aria-hidden
              className="absolute -bottom-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-r-[2.5px] border-b-[2.5px] border-tepi bg-white"
            />
          </p>
        )}
        <div className="relative grid size-28 place-items-center">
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
            className={`tombol-3d relative grid size-20 cursor-pointer place-items-center rounded-full [--tebal:6px] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-fokus ${
              selesai > 0 || berikutnya ? "warna-dunia" : "warna-dunia-pucat"
            }`}
          >
            <IkonPosPeta nama={pos.ikon} className="size-9" />
            {tuntas && (
              <span className="absolute -right-1.5 -bottom-1 grid size-7 place-items-center rounded-full border-2 border-tepi bg-white text-arang">
                <IkonCentang className="size-4" />
              </span>
            )}
          </button>
        </div>
        <Bintang key={baru ? "baru" : "biasa"} jumlah={bintang} muncul={baru} ukuran="size-6" />
        <p aria-hidden className="huruf-judul mt-1 text-center leading-tight">
          {pos.nama}
        </p>
        <p aria-hidden className="text-sm text-redup tabular-nums">
          {selesai}/{jumlah} tugas
        </p>
        {pos.acara && (
          <p
            aria-hidden
            className="mt-1.5 -rotate-2 rounded-lg border-2 border-tepi bg-emas px-2.5 py-0.5 text-sm font-extrabold whitespace-nowrap text-arang"
          >
            ★ {pos.acara}
          </p>
        )}
      </div>
      {urutan < jumlahPos - 1 && (
        <div aria-hidden className="my-4 grid justify-items-center gap-2.5">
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
