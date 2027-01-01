"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { rapikan, URUTAN_JUDUL } from "@/lib/data";
import {
  catatanPanduan,
  cariJenis,
  FASE,
  GRUP,
  halamanAkhir,
  halamanAwal,
  hurufSubbab,
  idBaru,
  kerangkaPanduan,
  NAMA_BERKAS_JENIS,
  ROMAWI,
  subbabIkut,
  type Bab,
  type Fase,
  type Halaman,
  type Kerangka,
  type KodeGrup,
  type KodeJenis,
  type Subbab,
} from "@/lib/format-skripsi";
import { mainkan } from "@/lib/mainkan";
import { FAKULTAS, JURUSAN, PILIHAN_PRODI, PRODI } from "@/lib/pejabat";
import { ubahData, useDataBerkas } from "@/lib/penyimpanan";
import { kunciKerangka, simpanKerangka, ubahFormat, useFormat, waktuBawaan } from "@/lib/simpan-format";
import { buatWordFormat } from "@/lib/word-format";
import { WadahGeser } from "./geser";
import { IkonGoyang } from "./ikon-goyang";
import { Baris, gayaIsian } from "./isian";
import { Kartu } from "./kartu";
import { Pilihan } from "./pilihan";
import { Tombol } from "./tombol";

const URUTAN_FASE: Fase[] = ["proposal", "skripsi"];
const JUDUL_MAKS_KATA = 20;

const hitungKata = (t: string) => rapikan(t).split(" ").filter(Boolean).length;

const gayaKecil =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-redup transition-colors hover:bg-lembut hover:text-tinta " +
  "focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-fokus disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent";

const gayaIsianRingkas = `${gayaIsian} min-h-11! rounded-xl! py-2!`;

function Ikon({ d }: { d: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
const NAIK = "M12 19V5m-6 6 6-6 6 6";
const TURUN = "M12 5v14m6-6-6 6-6-6";
const HAPUS = "M6 6l12 12M18 6 6 18";
const TAMBAH = "M12 5v14M5 12h14";

function TombolKecil({ label, d, onClick, disabled }: { label: string; d: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className={gayaKecil}>
      <Ikon d={d} />
    </button>
  );
}

const tukar = <T,>(daftar: T[], i: number, j: number) => {
  const baru = [...daftar];
  [baru[i], baru[j]] = [baru[j], baru[i]];
  return baru;
};

/** Tab fase: proposal atau skripsi. */
function PilihFase({ fase, onPilih }: { fase: Fase; onPilih: (f: Fase) => void }) {
  const aktif = URUTAN_FASE.indexOf(fase);
  function saatTombol(e: KeyboardEvent) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const tujuan = URUTAN_FASE[(aktif + 1) % 2];
    onPilih(tujuan);
    (e.currentTarget.querySelector(`#tab-${tujuan}`) as HTMLElement | null)?.focus();
  }
  return (
    <WadahGeser
      kunci={aktif}
      role="tablist"
      aria-label="Fase penulisan"
      onKeyDown={saatTombol}
      className="relative mb-5 flex gap-4 shadow-[inset_0_-1px_0_var(--color-garis)]"
    >
      {URUTAN_FASE.map((f, i) => (
        <button
          key={f}
          id={`tab-${f}`}
          type="button"
          role="tab"
          aria-selected={i === aktif}
          tabIndex={i === aktif ? 0 : -1}
          onClick={() => f !== fase && onPilih(f)}
          className="relative min-h-11 shrink-0 cursor-pointer px-1.5 text-sm font-medium whitespace-nowrap text-redup transition-colors hover:text-tinta focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-fokus aria-selected:font-bold aria-selected:text-tinta sm:text-base"
        >
          {FASE[f].nama}
          {i === aktif && <span aria-hidden data-penanda className="absolute inset-x-1.5 bottom-0 h-[3px] bg-tinta" />}
        </button>
      ))}
    </WadahGeser>
  );
}

function Bagian({ judul, keterangan, children }: { judul: string; keterangan?: ReactNode; children: ReactNode }) {
  return (
    <Kartu className="p-4 sm:p-6">
      <h2 className="font-extrabold">{judul}</h2>
      {keterangan && <p className="mt-1 text-sm text-pretty text-redup">{keterangan}</p>}
      <div className="mt-4 grid gap-4">{children}</div>
    </Kartu>
  );
}

export function PenyusunFormat() {
  const router = useRouter();
  const cari = useSearchParams();
  const fase: Fase = cari.get("fase") === "skripsi" ? "skripsi" : "proposal";
  const data = useDataBerkas();
  const simpanan = useFormat();
  const jenis = simpanan.jenis;
  const infoJenis = cariJenis(jenis)!;
  const kerangka = simpanan.kerangka[kunciKerangka(fase, jenis)] ?? kerangkaPanduan(fase, jenis);
  const disunting = !!simpanan.kerangka[kunciKerangka(fase, jenis)];
  const kerangkaProposal = simpanan.kerangka[kunciKerangka("proposal", jenis)];
  const waktu = simpanan.waktu[fase] || waktuBawaan(fase);
  const catatan = catatanPanduan(fase, jenis);
  const [galat, setGalat] = useState<{ judul?: string; prodi?: string }>({});
  const [status, setStatus] = useState<"" | "membuat" | "tersimpan" | "gagal">("");

  const ganti = (k: Kerangka) => simpanKerangka(fase, jenis, k);
  const gantiBab = (i: number, bab: Bab) => ganti({ ...kerangka, bab: kerangka.bab.map((b, j) => (j === i ? bab : b)) });
  const gantiSub = (i: number, j: number, s: Subbab) =>
    gantiBab(i, { ...kerangka.bab[i], sub: kerangka.bab[i].sub.map((x, k) => (k === j ? s : x)) });

  const pilihFase = (f: Fase) => router.replace(`/format?fase=${f}`, { scroll: false });

  function pilihGrup(kode: KodeGrup) {
    const grup = GRUP.find((g) => g.kode === kode)!;
    if (grup.jenis.some((j) => j.kode === jenis)) return;
    ubahFormat({ jenis: grup.jenis[0].kode });
  }

  function kembalikan() {
    if (!window.confirm(`Kembalikan bab dan subbab ${infoJenis.nama.toLowerCase()} sesuai panduan? Suntinganmu untuk jenis ini hilang.`))
      return;
    simpanKerangka(fase, jenis, undefined);
  }

  function ambilProposal() {
    if (!kerangkaProposal) return;
    if (!window.confirm("Ganti Bab I–III dengan kerangka proposalmu untuk jenis ini? Bab IV–V tetap.")) return;
    const salin = (b: Bab, i: number): Bab => ({
      ...b,
      id: `bab${i + 1}`,
      sub: b.sub.map((s) => ({ ...s, anak: s.anak.map((a) => ({ ...a })) })),
    });
    ganti({ ...kerangka, bab: [...kerangkaProposal.bab.map(salin), ...kerangka.bab.slice(3)] });
  }

  async function unduh(e: MouseEvent<HTMLButtonElement>) {
    const tombol = e.currentTarget;
    const g: typeof galat = {};
    if (!rapikan(data.judul)) g.judul = "Tulis judul penelitianmu dulu.";
    if (!data.prodi) g.prodi = "Pilih program studimu.";
    setGalat(g);
    if (g.judul || g.prodi) {
      mainkan(tombol, "tolak");
      document.getElementById(g.judul ? "format-judul" : "format-prodi")?.focus();
      return;
    }
    setStatus("membuat");
    try {
      let logo;
      try {
        const jawaban = await fetch("/logo-unm.jpg");
        const byte = new Uint8Array(await jawaban.arrayBuffer());
        const bitmap = await createImageBitmap(new Blob([byte]));
        logo = { byte, lebar: bitmap.width, tinggi: bitmap.height, jenis: "jpeg" as const };
        bitmap.close();
      } catch {
        // Tanpa logo pun berkasnya tetap bisa dipakai; tempatnya diberi tanda.
      }
      const blob = await buatWordFormat({
        fase,
        jenis,
        kerangka,
        judul: data.judul,
        judulInggris: fase === "proposal" ? simpanan.judulInggris : "",
        nama: data.nama,
        nim: data.nim,
        prodi: PRODI[data.prodi as keyof typeof PRODI].nama,
        jurusan: JURUSAN,
        fakultas: FAKULTAS,
        gelar: simpanan.gelar,
        waktu,
        logo,
      });
      const nim = data.nim.replace(/\D/g, "");
      const nama = `Format-${fase === "proposal" ? "Proposal" : "Skripsi"}-${NAMA_BERKAS_JENIS[jenis]}${nim ? `-${nim}` : ""}.docx`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nama;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setStatus("tersimpan");
    } catch {
      setStatus("gagal");
    }
  }

  const kataJudul = hitungKata(data.judul);
  const judulPermohonan = URUTAN_JUDUL.map((n) => rapikan(data[`judul${n}`])).filter(Boolean);
  const awal = halamanAwal(fase);
  const akhir = halamanAkhir(fase, jenis);
  const ikut = (h: Halaman) => !h.opsional || kerangka.halaman[h.kode] !== false;

  return (
    <>
      <PilihFase fase={fase} onPilih={pilihFase} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 gap-5">
          <Bagian judul="Jenis penelitian">
            <div className={`grid gap-4 ${infoJenis.grup.jenis.length > 1 ? "sm:grid-cols-2" : ""}`}>
              <Baris id="format-grup" label="Pendekatan">
                <Pilihan id="format-grup" nilai={infoJenis.grup.kode} opsi={GRUP.map((g) => [g.kode, g.nama] as const)} onPilih={pilihGrup} />
              </Baris>
              {infoJenis.grup.jenis.length > 1 && (
                <Baris id="format-jenis" label="Jenis">
                  <Pilihan
                    id="format-jenis"
                    nilai={jenis}
                    opsi={infoJenis.grup.jenis.map((j) => [j.kode, j.nama] as const)}
                    onPilih={(j: KodeJenis) => ubahFormat({ jenis: j })}
                  />
                </Baris>
              )}
            </div>
          </Bagian>

          <Bagian judul="Sampul" keterangan="Nama, NIM, prodi, dan judul juga dipakai di lembar lain.">
            <Baris
              id="format-judul"
              label="Judul penelitian"
              galat={galat.judul}
              peringatan={
                kataJudul > JUDUL_MAKS_KATA
                  ? `Panduan membatasi judul paling banyak ${JUDUL_MAKS_KATA} kata. Judulmu ${kataJudul} kata.`
                  : undefined
              }
              catatan={kataJudul ? `${kataJudul} kata` : undefined}
            >
              <textarea
                id="format-judul"
                rows={3}
                maxLength={400}
                className={`${gayaIsian} resize-y`}
                aria-invalid={!!galat.judul}
                aria-describedby="format-judul-pesan"
                value={data.judul}
                onChange={(e) => ubahData({ judul: e.target.value })}
              />
            </Baris>
            {judulPermohonan.length > 0 && (
              <div className="grid gap-2">
                <p className="text-sm font-bold">Pakai judul dari Permohonan Judul</p>
                {judulPermohonan.map((j, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => ubahData({ judul: j })}
                    aria-pressed={rapikan(data.judul) === j}
                    className="min-h-11 cursor-pointer rounded-xl border border-garis-tegas bg-kartu px-3 py-2 text-left text-sm transition-colors hover:bg-lembut focus-visible:outline-3 focus-visible:outline-fokus aria-pressed:border-tautan"
                  >
                    <span className="font-bold">Judul {i + 1}: </span>
                    <span className="line-clamp-2">{j}</span>
                  </button>
                ))}
              </div>
            )}
            {fase === "proposal" && (
              <Baris id="format-inggris" label="Judul bahasa Inggris (tidak wajib)">
                <textarea
                  id="format-inggris"
                  rows={2}
                  maxLength={400}
                  className={`${gayaIsian} resize-y`}
                  value={simpanan.judulInggris}
                  onChange={(e) => ubahFormat({ judulInggris: e.target.value })}
                />
              </Baris>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Baris id="format-nama" label="Nama lengkap">
                <input id="format-nama" className={gayaIsian} autoComplete="name" maxLength={120} value={data.nama} onChange={(e) => ubahData({ nama: e.target.value })} />
              </Baris>
              <Baris id="format-nim" label="NIM">
                <input id="format-nim" className={gayaIsian} inputMode="numeric" maxLength={20} value={data.nim} onChange={(e) => ubahData({ nim: e.target.value })} />
              </Baris>
              <Baris id="format-prodi" label="Program studi" galat={galat.prodi}>
                <Pilihan
                  id="format-prodi"
                  nilai={data.prodi}
                  opsi={PILIHAN_PRODI}
                  placeholder="Pilih program studi"
                  salah={!!galat.prodi}
                  idPesan={galat.prodi ? "format-prodi-pesan" : undefined}
                  onPilih={(prodi) => ubahData({ prodi })}
                />
              </Baris>
              <Baris id="format-waktu" label={fase === "proposal" ? "Bulan dan tahun di sampul" : "Tahun di sampul"}>
                <input
                  id="format-waktu"
                  className={gayaIsian}
                  maxLength={40}
                  value={waktu}
                  onChange={(e) => ubahFormat({ waktu: { ...simpanan.waktu, [fase]: e.target.value } })}
                />
              </Baris>
              {fase === "skripsi" && (
                <Baris id="format-gelar" label="Gelar di halaman judul" petunjuk="Tulis lengkap sesuai prodimu, misalnya Sarjana Pendidikan.">
                  <input id="format-gelar" className={gayaIsian} maxLength={100} value={simpanan.gelar} onChange={(e) => ubahFormat({ gelar: e.target.value })} />
                </Baris>
              )}
            </div>
          </Bagian>

          <Bagian
            judul="Bab dan subbab"
            keterangan="Ubah, tambah, hapus, atau geser judulnya. Isi tiap subbab kamu tulis di Word."
          >
            {catatan.map((c) => (
              <p key={c} className="rounded-xl bg-lembut px-3 py-2 text-sm text-pretty">
                {c}
              </p>
            ))}
            {fase === "skripsi" && kerangkaProposal && (
              <Tombol onClick={ambilProposal} className="w-fit">
                Ambil Bab I–III dari kerangka proposalku
              </Tombol>
            )}
            {kerangka.bab.map((bab, i) => (
              <SuntingBab
                key={bab.id}
                nomor={i}
                bab={bab}
                gantiBab={(b) => gantiBab(i, b)}
                gantiSub={(j, s) => gantiSub(i, j, s)}
              />
            ))}
            {disunting && (
              <button
                type="button"
                onClick={kembalikan}
                className="min-h-11 w-fit cursor-pointer rounded-lg px-1 text-sm font-semibold underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus"
              >
                Kembalikan sesuai panduan
              </button>
            )}
          </Bagian>

          <Bagian judul="Halaman lain" keterangan="Yang bertanda jika ada atau di luar panduan boleh tidak dipakai. Isinya diketik di Word.">
            <DaftarHalaman
              judul="Bagian awal"
              halaman={awal}
              kerangka={kerangka}
              ubah={(kode, nilai) => ganti({ ...kerangka, halaman: { ...kerangka.halaman, [kode]: nilai } })}
            />
            <DaftarHalaman
              judul="Bagian akhir"
              halaman={akhir}
              kerangka={kerangka}
              ubah={(kode, nilai) => ganti({ ...kerangka, halaman: { ...kerangka.halaman, [kode]: nilai } })}
            />
          </Bagian>
        </div>

        <Kartu className="p-4 sm:p-6 lg:sticky lg:top-24">
          <details open className="group">
            <summary className="flex min-h-11 cursor-pointer items-center justify-between font-extrabold focus-visible:outline-3 focus-visible:outline-fokus">
              Pratinjau daftar isi
              <span className="text-sm font-semibold text-redup group-open:hidden">Buka</span>
            </summary>
            <ol className="mt-2 max-h-[60vh] overflow-y-auto text-sm leading-relaxed">
              {awal.filter(ikut).filter((h) => h.kode !== "sampul-luar").map((h) => (
                <li key={h.kode} className="text-redup">
                  {h.judul}
                </li>
              ))}
              {kerangka.bab.map((bab, i) => (
                <li key={bab.id} className="mt-2">
                  <span className="font-bold">
                    BAB {ROMAWI[i]} {rapikan(bab.judul).toUpperCase()}
                  </span>
                  <ol>
                    {subbabIkut(bab).map((s, j) => (
                      <li key={s.id} className="pl-3">
                        {hurufSubbab(j)}. {rapikan(s.judul) || "…"}
                        {s.anak.length > 0 && (
                          <ol>
                            {s.anak.map((a, k) => (
                              <li key={a.id} className="pl-4 text-redup">
                                {k + 1}. {rapikan(a.judul) || "…"}
                              </li>
                            ))}
                          </ol>
                        )}
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
              {akhir.filter(ikut).map((h) => (
                <li key={h.kode} className="mt-2 text-redup">
                  {h.judul}
                </li>
              ))}
            </ol>
          </details>
          <Tombol jenis="utama" ukuran="md" className="mt-4 w-full" onClick={unduh} aria-describedby="format-status">
            <IkonGoyang nama="unduh" ukuran={20} /> {status === "membuat" ? "Menyiapkan Word…" : "Unduh Word"}
          </Tombol>
          <p id="format-status" role="status" className="mt-2 text-sm text-pretty text-redup">
            {status === "tersimpan" && "Word tersimpan. Klik kanan daftar isi di Word lalu pilih Update Field."}
            {status === "gagal" && "Word gagal dibuat. Muat ulang halaman ini, lalu coba lagi. Suntinganmu tetap tersimpan."}
          </p>
        </Kartu>
      </div>
    </>
  );
}

function SuntingBab({
  nomor,
  bab,
  gantiBab,
  gantiSub,
}: {
  nomor: number;
  bab: Bab;
  gantiBab: (b: Bab) => void;
  gantiSub: (j: number, s: Subbab) => void;
}) {
  const romawi = ROMAWI[nomor];
  // Huruf dihitung dari subbab yang ikut ke Word saja.
  let urutan = 0;
  return (
    <fieldset className="grid min-w-0 gap-2 border-t border-garis pt-4 first-of-type:border-t-0 first-of-type:pt-0">
      <legend className="sr-only">BAB {romawi}</legend>
      <div className="flex items-center gap-2">
        <span className="w-14 shrink-0 font-extrabold">BAB {romawi}</span>
        <input
          aria-label={`Judul BAB ${romawi}`}
          className={`${gayaIsianRingkas} font-bold uppercase`}
          maxLength={200}
          value={bab.judul}
          onChange={(e) => gantiBab({ ...bab, judul: e.target.value })}
        />
      </div>
      <ul className="grid gap-2">
        {bab.sub.map((s, j) => {
          const huruf = s.ikut ? `${hurufSubbab(urutan++)}.` : "–";
          const nama = rapikan(s.judul) || `subbab ${huruf}`;
          return (
            <li key={s.id} className="grid gap-2">
              <div className="flex items-center gap-1">
                <span className={`w-7 shrink-0 text-right font-bold ${s.ikut ? "" : "text-redup"}`}>{huruf}</span>
                <input
                  aria-label={`Judul subbab ${huruf} BAB ${romawi}`}
                  className={`${gayaIsianRingkas} ml-1 ${s.ikut ? "" : "text-redup line-through"}`}
                  maxLength={200}
                  value={s.judul}
                  onChange={(e) => gantiSub(j, { ...s, judul: e.target.value })}
                />
                <TombolKecil label={`Geser naik: ${nama}`} d={NAIK} disabled={j === 0} onClick={() => gantiBab({ ...bab, sub: tukar(bab.sub, j, j - 1) })} />
                <TombolKecil
                  label={`Geser turun: ${nama}`}
                  d={TURUN}
                  disabled={j === bab.sub.length - 1}
                  onClick={() => gantiBab({ ...bab, sub: tukar(bab.sub, j, j + 1) })}
                />
                <TombolKecil label={`Hapus: ${nama}`} d={HAPUS} onClick={() => gantiBab({ ...bab, sub: bab.sub.filter((_, k) => k !== j) })} />
              </div>
              {s.opsional && (
                <label className="ml-9 flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={s.ikut}
                    onChange={(e) => gantiSub(j, { ...s, ikut: e.target.checked })}
                    className="size-5 cursor-pointer accent-[var(--color-utama)]"
                  />
                  Pakai subbab ini <span className="rounded-md bg-lembut px-1.5 py-0.5 text-xs font-bold text-redup">jika ada</span>
                </label>
              )}
              {s.anak.length > 0 && (
                <ul className="ml-9 grid gap-2">
                  {s.anak.map((a, k) => {
                    const namaAnak = rapikan(a.judul) || `sub-subbab ${k + 1}`;
                    const gantiAnak = (anak: typeof s.anak) => gantiSub(j, { ...s, anak });
                    return (
                      <li key={a.id} className="flex items-center gap-1">
                        <span className="w-6 shrink-0 text-right text-sm font-bold">{k + 1}.</span>
                        <input
                          aria-label={`Judul sub-subbab ${k + 1} dari ${nama}`}
                          className={`${gayaIsianRingkas} ml-1 text-sm`}
                          maxLength={200}
                          value={a.judul}
                          onChange={(e) => gantiAnak(s.anak.map((x, m) => (m === k ? { ...x, judul: e.target.value } : x)))}
                        />
                        <TombolKecil label={`Geser naik: ${namaAnak}`} d={NAIK} disabled={k === 0} onClick={() => gantiAnak(tukar(s.anak, k, k - 1))} />
                        <TombolKecil
                          label={`Geser turun: ${namaAnak}`}
                          d={TURUN}
                          disabled={k === s.anak.length - 1}
                          onClick={() => gantiAnak(tukar(s.anak, k, k + 1))}
                        />
                        <TombolKecil label={`Hapus: ${namaAnak}`} d={HAPUS} onClick={() => gantiAnak(s.anak.filter((_, m) => m !== k))} />
                      </li>
                    );
                  })}
                </ul>
              )}
              {s.ikut && (
                <button
                  type="button"
                  onClick={() => gantiSub(j, { ...s, anak: [...s.anak, { id: idBaru(), judul: "" }] })}
                  className="ml-9 flex min-h-11 w-fit cursor-pointer items-center gap-1 rounded-lg px-1 text-sm font-semibold text-tautan focus-visible:outline-3 focus-visible:outline-fokus"
                >
                  <Ikon d={TAMBAH} /> Sub-subbab di {nama}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <Tombol
        className="ml-9 w-fit"
        onClick={() => gantiBab({ ...bab, sub: [...bab.sub, { id: idBaru(), judul: "", ikut: true, anak: [] }] })}
      >
        <Ikon d={TAMBAH} /> Tambah subbab
      </Tombol>
    </fieldset>
  );
}

function DaftarHalaman({
  judul,
  halaman,
  kerangka,
  ubah,
}: {
  judul: string;
  halaman: Halaman[];
  kerangka: Kerangka;
  ubah: (kode: Halaman["kode"], nilai: boolean) => void;
}) {
  return (
    <div>
      <h3 className="text-sm font-bold">{judul}</h3>
      <ul className="mt-1 divide-y divide-garis text-sm">
        {halaman.map((h) => (
          <li key={h.kode} className="flex min-h-11 items-center gap-3 py-1">
            {h.opsional ? (
              <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={kerangka.halaman[h.kode] !== false}
                  onChange={(e) => ubah(h.kode, e.target.checked)}
                  className="size-5 cursor-pointer accent-[var(--color-utama)]"
                />
                {h.judul}
                <span className="rounded-md bg-lembut px-1.5 py-0.5 text-xs font-bold text-redup">
                  {h.tambahan ? "di luar panduan" : "jika ada"}
                </span>
              </label>
            ) : (
              <span className="flex-1 pl-7">{h.judul}</span>
            )}
            {h.lembar && (
              <Link
                href={`/isi/${h.lembar}`}
                className="shrink-0 font-semibold text-tautan underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-fokus"
              >
                Isi di web
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
