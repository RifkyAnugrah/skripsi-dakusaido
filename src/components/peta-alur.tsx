"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DUNIA, SEMUA_POS, type Dunia, type Pos } from "@/lib/alur";
import type { Libur } from "@/lib/kalender";
import {
  batalkanTandaan,
  hitungTahap,
  sudahLulus,
  tutupTandaan,
  ubahCentang,
  useCentang,
  useTandaan,
  type Centang,
} from "@/lib/progres";
import { putarRoda } from "@/lib/gerak";
import { IkonLatar } from "./ikon-latar";
import { IKON_TAHAP, IkonCentang, IkonPosPeta, TigaBintang } from "./ikon-peta";
import { JadwalSemester } from "./jadwal-semester";
import { KabarLibur } from "./kabar-libur";
import { KalenderBimbingan } from "./kalender-bimbingan";
import { DialogPos, IsiPos, type Rayakan } from "./panel-pos";
import { PeragaanDenah } from "./denah-jurusan";
import { KartuLanjutkan, RodaDashboard } from "./ringkasan-progres";
import { TandaWajib } from "./tanda-wajib";
import { Tombol } from "./tombol";
import { Urungkan } from "./urungkan";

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

/** Titik di belokan antarbaris, dalam persen lebar dan tinggi. */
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

const LAMA_URUNG = 5000;
const LAMA_IKON = 1400;

/** Alamatnya mengikuti tahap atau pos terakhir, supaya tombol kembali browser menuju ke sana lagi. */
function tulisAlamat(kode: string) {
  // Panel juga tertutup saat pindah halaman; alamat halaman tujuan jangan diubah.
  if (window.location.pathname === "/alur") window.history.replaceState(null, "", `#${kode}`);
}

export function PetaAlur({ libur }: { libur: Libur[] }) {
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
  // Centang terakhir, selama masih bisa diurungkan.
  const [urung, setUrung] = useState<{ id: string; selesai: boolean }>();
  // Centang di roda kecil bertahan sebentar setelah pop-up pos yang selesai ditutup.
  const [baruSelesai, setBaruSelesai] = useState(false);
  const deretTahap = useRef<HTMLDivElement>(null);

  const dunia = DUNIA.find((d) => d.kode === pilihan) ?? kini ?? DUNIA[DUNIA.length - 1];
  const posSelesai = dunia.pos.filter((p) => hitungTahap(p, centang).tuntas).length;
  const posMulai = dunia === kini ? dunia.pos.find((p) => !hitungTahap(p, centang).tuntas) : undefined;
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

  useEffect(() => {
    if (!urung) return;
    const jeda = setTimeout(() => setUrung(undefined), LAMA_URUNG);
    return () => clearTimeout(jeda);
  }, [urung]);

  useEffect(() => {
    if (!baruSelesai) return;
    const jeda = setTimeout(() => {
      putarRoda();
      setBaruSelesai(false);
    }, LAMA_IKON);
    return () => clearTimeout(jeda);
  }, [baruSelesai]);

  // Di HP deretan tahap digeser sampai tahap yang dibuka terlihat, tanpa menggulir halaman.
  useEffect(() => {
    const deret = deretTahap.current;
    const tombol = deret?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (deret && tombol) deret.scrollLeft = tombol.offsetLeft - (deret.clientWidth - tombol.offsetWidth) / 2;
  }, [dunia]);

  function urungkan() {
    if (!urung) return;
    putarRoda();
    ubahCentang(urung.id, !urung.selesai);
    setUrung(undefined);
    setRayakan(undefined);
    setBaru(undefined);
    setBaruSelesai(false);
  }

  function pilih(d: Dunia) {
    putarRoda();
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
    putarRoda();
    setPilihan(tujuan.dunia.kode);
    setPosDipilih(tujuan.pos.kode);
    setRayakan(undefined);
    tulisAlamat(tujuan.pos.kode);
  }

  function ubah(id: string, selesai: boolean) {
    putarRoda();
    ubahCentang(id, selesai);
    setUrung({ id, selesai });
    setPilihan(dunia.kode);
    setPosDipilih(pos.kode);
    const nanti = { ...centang, [id]: true as const };
    const posTuntas = selesai && hitungTahap(pos, nanti).tuntas;
    setRayakan(!posTuntas ? undefined : hitungTahap(dunia, nanti).tuntas ? "dunia" : "pos");
  }

  return (
    <>
      <KabarLibur libur={libur} className="mb-4" />
      <KartuLanjutkan>
        <RodaDashboard posSelesai={!!rayakan || baruSelesai} />
      </KartuLanjutkan>
      {!sudahLulus(centang) && (
        <>
          <KalenderBimbingan libur={libur} />
          <JadwalSemester libur={libur} dunia={dunia} />
        </>
      )}
      <div role="status">
        {tandaan.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold">{tandaan.length} tugas ditandai selesai.</p>
            <div className="flex gap-2">
              <Tombol
                onClick={() => {
                  putarRoda();
                  batalkanTandaan();
                }}
              >
                Batalkan
              </Tombol>
              <Tombol onClick={tutupTandaan}>Oke</Tombol>
            </div>
          </div>
        )}
      </div>

      <div
        ref={deretTahap}
        role="group"
        aria-label="Pilih tahap"
        data-geser
        className="relative -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-6 lg:px-0"
      >
        {DUNIA.map((d) => {
          const aktif = d === dunia;
          const { persen, tuntas } = hitungTahap(d, centang);
          return (
            <button
              key={d.kode}
              type="button"
              aria-pressed={aktif}
              aria-label={`Tahap ${d.nomor}: ${d.nama}, ${persen}% selesai`}
              onClick={() => pilih(d)}
              className="flex min-h-14 shrink-0 cursor-pointer items-center gap-2.5 rounded-2xl border border-garis bg-kartu px-3 py-1.5 text-left text-redup transition-colors hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus aria-pressed:border-utama aria-pressed:bg-[color-mix(in_srgb,var(--color-utama)_15%,var(--color-kartu))] aria-pressed:text-tautan lg:min-w-0"
            >
              <IkonPosPeta nama={IKON_TAHAP[d.kode]} aktif={aktif} className="size-6 shrink-0" />
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-xs font-bold">
                  Tahap {d.nomor}
                  {tuntas && <IkonCentang gambar className="size-3.5 text-tautan" />}
                </span>
                <span className="block text-sm leading-tight font-extrabold text-tinta max-lg:whitespace-nowrap">
                  {d.nama}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <section id="peta" aria-labelledby="judul-dunia" className="peta relative mt-5 scroll-mt-20">
        <header className="flex items-center justify-between gap-3 lg:gap-5">
          <div className="lg:flex lg:flex-1 lg:items-baseline lg:justify-between lg:gap-3">
            <h2 id="judul-dunia" tabIndex={-1} className="huruf-judul text-xl leading-tight outline-none lg:text-2xl">
              {dunia.nama}
            </h2>
            <p className="shrink-0 text-sm text-redup tabular-nums">
              {posSelesai} dari {dunia.pos.length} langkah
            </p>
          </div>
          <PeragaanDenah kode="semua">Denah JTIK</PeragaanDenah>
        </header>

        <ol
          data-baris={Math.ceil(dunia.pos.length / PER_BARIS)}
          className="peta-kelok overflow-x-clip pt-3 pb-6 lg:pt-4 lg:data-[baris='1']:pt-12 lg:data-[baris='1']:pb-14"
          style={{ "--kolom": Math.min(dunia.pos.length, PER_BARIS) } as CSSProperties}
        >
          {dunia.pos.map((p, i) => (
            <PosDiPeta
              key={p.kode}
              pos={p}
              urutan={i}
              jumlahPos={dunia.pos.length}
              centang={centang}
              berikutnya={p === posMulai}
              sebelumMulai={!!posMulai && dunia.pos[i + 1] === posMulai}
              baru={baru === p.kode}
              saatBuka={() => {
                setBaru(undefined);
                bukaPos({ dunia, pos: p });
                setDialogBuka(true);
              }}
            />
          ))}
        </ol>
        <HiasanPeta jumlahPos={dunia.pos.length} />

        {sesudah && (
          <div className="pb-4 text-center">
            <Tombol ukuran="md" onClick={() => pindahDanGulir(sesudah)}>
              Lanjut ke {sesudah.nama}
            </Tombol>
          </div>
        )}
      </section>

      <div role="status">
        {urung && !dialogBuka && (
          <p className="fixed bottom-[calc(var(--ruang-menu)-1.75rem)] left-1/2 z-20 -translate-x-1/2 rounded-2xl border border-garis-tegas bg-popup px-4 py-3 text-sm whitespace-nowrap shadow-lg lg:bottom-6 lg:left-6 lg:translate-x-0">
            <Urungkan saatUrung={urungkan} />
          </p>
        )}
      </div>

      <DialogPos
        terbuka={dialogBuka}
        saatTutup={() => {
          if (rayakan) {
            setBaru(pos.kode);
            setBaruSelesai(true);
          }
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
          saatUrung={urung && urungkan}
          saatUbah={ubah}
          saatTutup={() => setDialogBuka(false)}
          saatLanjut={pindahDanGulir}
          saatPindahPos={bukaPos}
        />
      </DialogPos>
    </>
  );
}

/** Ikon samar di petak yang tidak terisi pos, atau di sudut peta bila hanya satu baris; hanya di layar lebar. */
function HiasanPeta({ jumlahPos }: { jumlahPos: number }) {
  if (jumlahPos > PER_BARIS) {
    if (jumlahPos % PER_BARIS === 0) return null;
    // Baris terakhir yang berjalan mundur kosong di kiri, selain itu kosong di kanan.
    const sisi = petak(jumlahPos - 1).mundur ? "left-4 -rotate-12" : "right-4 rotate-12";
    return (
      <div className="max-lg:hidden">
        <IkonLatar nama="buku" className={`bottom-28 size-24 ${sisi}`} />
      </div>
    );
  }
  return (
    <div className="max-lg:hidden">
      <IkonLatar nama="pensil" className="bottom-2 left-0 size-20 -rotate-12" />
      <IkonLatar nama="kalender" className="right-0 bottom-2 size-20 rotate-12" />
    </div>
  );
}

const HIAS_HP = ["lembar", "ide", "buku"] as const;

const KELILING = 2 * Math.PI * 48;

function PosDiPeta({
  pos,
  urutan,
  jumlahPos,
  centang,
  berikutnya,
  sebelumMulai,
  baru,
  saatBuka,
}: {
  pos: Pos;
  urutan: number;
  jumlahPos: number;
  centang: Centang;
  berikutnya: boolean;
  /** Pos sesudahnya berlabel "MULAI", jadi titik terdekatnya dikosongkan. */
  sebelumMulai: boolean;
  baru: boolean;
  saatBuka: () => void;
}) {
  const { selesai, jumlah, tuntas } = hitungTahap(pos, centang);
  const x = letak(urutan);
  const nanti = letak(urutan + 1);
  const { baris, kolom, mundur } = petak(urutan);
  const adaLanjutan = urutan < jumlahPos - 1;
  const diBelokan = adaLanjutan && petak(urutan + 1).baris !== baris;
  const titik = `titik-muncul size-2.5 rounded-full ${tuntas ? "bg-utama" : "bg-jalur"}`;

  /** Titik jalur muncul berurutan dari pos pertama. */
  const urut = (n: number) => ({ "--urut": urutan * 1.5 + n * 0.4 }) as CSSProperties;

  return (
    <li className="relative" style={{ "--k": kolom + 1, "--b": baris + 1 } as CSSProperties}>
      {adaLanjutan && (
        <div
          aria-hidden
          className="pointer-events-none absolute top-[calc(1.5rem+var(--cincin)/2)] size-full max-lg:hidden"
        >
          {!diBelokan ? (
            <div
              className={`absolute flex w-[calc(100%-var(--cincin)-2*var(--jarak))] -translate-y-1/2 justify-between ${
                mundur
                  ? "right-[calc(50%+var(--cincin)/2+var(--jarak))]"
                  : "left-[calc(50%+var(--cincin)/2+var(--jarak))]"
              }`}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} style={urut(mundur ? 4 - i : i)} className={`${titik} ${i > 2 ? "max-xl:hidden" : ""}`} />
              ))}
            </div>
          ) : (
            <div
              className={`absolute h-full w-5 xl:w-9 ${
                mundur
                  ? "right-[calc(50%+var(--cincin)/2+var(--jarak)+0.375rem)] -scale-x-100"
                  : "left-[calc(50%+var(--cincin)/2+var(--jarak)+0.375rem)]"
              }`}
            >
              {BELOKAN.map(([samping, atas], i) => (
                <span
                  key={atas}
                  className={`${titik} absolute -translate-1/2`}
                  style={{ ...urut(i), left: `${samping}%`, top: `${atas}%` }}
                />
              ))}
            </div>
          )}
        </div>
      )}
      {/* Di HP sisi seberang pos kosong; cukup satu ikon tiap tiga pos. */}
      {urutan % 3 === 1 && (
        <div className="lg:hidden">
          <IkonLatar
            nama={HIAS_HP[Math.floor(urutan / 3) % HIAS_HP.length]}
            className={`top-4 size-20 ${x > 0 ? "left-0 -rotate-12 sm:left-12" : "right-0 rotate-12 sm:right-12"}`}
          />
        </div>
      )}
      <div className="geser relative mx-auto flex w-40 flex-col items-center lg:w-full" style={geser(x)}>
        {berikutnya && (
          <p className="loncat relative mb-2.5 rounded-xl border border-tinta bg-kartu px-3 py-1 text-xs font-extrabold tracking-wider uppercase lg:absolute lg:-top-3 lg:z-1 lg:mb-0">
            Mulai
            <span
              aria-hidden
              className="absolute -bottom-[5px] left-1/2 size-2 -translate-x-1/2 rotate-45 border-r border-b border-tinta bg-kartu"
            />
          </p>
        )}
        <div className="relative grid size-24 place-items-center lg:mt-6 lg:size-(--cincin)">
          {berikutnya && <span aria-hidden className="denyut absolute inset-1 rounded-full bg-utama" />}
          {selesai > 0 && !tuntas && (
            <svg aria-hidden viewBox="0 0 104 104" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="5">
              <circle cx="52" cy="52" r="48" stroke="var(--color-garis)" />
              <circle
                cx="52"
                cy="52"
                r="48"
                stroke="var(--color-utama)"
                strokeLinecap="round"
                strokeDasharray={KELILING}
                strokeDashoffset={KELILING * (1 - selesai / jumlah)}
              />
            </svg>
          )}
          <button
            id={`pos-${pos.kode}`}
            type="button"
            aria-haspopup="dialog"
            aria-label={`${pos.nama}${pos.acara ? `, ${pos.acara}` : ""}. ${selesai} dari ${jumlah} tugas selesai.${berikutnya ? " Mulai di sini." : ""}`}
            onClick={saatBuka}
            className={`timbul relative grid size-20 scroll-mt-28 scroll-mb-40 cursor-pointer place-items-center rounded-full [--tebal:6px] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-fokus lg:size-(--bulat) ${
              tuntas ? "pos-selesai" : berikutnya ? "pos-berikut" : "pos-lain"
            }`}
          >
            {tuntas ? (
              <IkonCentang className={`size-9 ${baru ? "lompat" : ""}`} />
            ) : (
              <IkonPosPeta nama={pos.ikon} aktif={berikutnya} berkala={berikutnya} className="size-8" />
            )}
          </button>
          {pos.wajib && <TandaWajib kode={pos.kode} nama={pos.nama} isi={pos.wajib} />}
        </div>
        {/* Di belokan, nama yang panjang dijadikan dua baris supaya tidak menyentuh titik jalurnya. */}
        <p
          aria-hidden
          className={`mt-0.5 text-center text-sm leading-snug font-extrabold text-balance lg:mt-1.5 ${diBelokan ? "lg:max-w-38" : ""}`}
        >
          {pos.nama}
        </p>
        {tuntas ? (
          <div className="mt-1">
            <TigaBintang key={baru ? "baru" : "biasa"} muncul={baru} className="size-4" />
          </div>
        ) : (
          <p aria-hidden className="text-xs text-redup tabular-nums">
            {selesai}/{jumlah} tugas
          </p>
        )}
      </div>
      {adaLanjutan && (
        <div aria-hidden className="mt-1.5 mb-1 grid justify-items-center gap-1.5 lg:hidden">
          {[1 / 3, 2 / 3].map((bagian, i) => (
            <span key={bagian} style={{ ...urut(i * 2), ...geser(Number((x + (nanti - x) * bagian).toFixed(3))) }} className={`geser ${titik} ${i === 1 && sebelumMulai ? "invisible" : ""}`} />
          ))}
        </div>
      )}
    </li>
  );
}
