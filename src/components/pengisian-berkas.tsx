"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BULAN, JUDUL_MAKS, LATAR_MAKS, pisahParagraf, URUTAN_JUDUL, type KolomLembar, type UrutanJudul } from "@/lib/data";
import { cariLembar, PENJELASAN_VALIDASI, type KodeLembar, type Lembar } from "@/lib/lembar";
import { kosongkanGambar, useGambarKerangka } from "@/lib/gambar-kerangka";
import { menujuElemen, tunjukkanElemen } from "@/lib/gerak";
import { buatPdf, muatAset, type Aset } from "@/lib/pdf";
import { FAKULTAS, JURUSAN, KETUA_JURUSAN, PILIHAN_KETUA_PRODI, PILIHAN_PRODI, prodiPenandatangan } from "@/lib/pejabat";
import { kosongkanData, ubahData, useDataBerkas } from "@/lib/penyimpanan";
import {
  bertanggal,
  NAMA_PERAN,
  nipTercetak,
  peranTercetak,
  periksa,
  periksaDosen,
  prodiTercetak,
} from "@/lib/periksa";
import { susunUraian } from "@/lib/permohonan";
import { susunLembar, susunPerDosen } from "@/lib/tata-letak";
import { buatWord } from "@/lib/word";
import { IkonSimpan, PanduanWa, TombolAksi, useAksiBerkas } from "./aksi-berkas";
import { KembaliKePeta, TandaiSelesai } from "./dari-peta";
import { PenandaSegmen, WadahGeser } from "./geser";
import { HakCipta } from "./hak-cipta";
import { Bagian, Baris, gayaIsian, gayaSegmen, gayaWadahSegmen } from "./isian";
import { IsianDosen, TautanDataDosen } from "./isian-dosen";
import { IsianGambar } from "./isian-gambar";
import { PenjelasanLembar } from "./penjelasan-lembar";
import { PilihLembar } from "./pilih-lembar";
import { Pilihan } from "./pilihan";
import { KUNCI, Tombol } from "./tombol";
import { TumpukanKertas } from "./tumpukan-kertas";

const PILIHAN_TANGGAL = Array.from({ length: 31 }, (_, i) => [`${i + 1}`, `${i + 1}`] as const);
const PILIHAN_BULAN = BULAN.map((b, i) => [`${i + 1}`, b] as const);

const PETUNJUK_LATAR =
  "Tulis gambaran penelitian, masalah atau kesenjangan yang melatarbelakangi, teori yang dirujuk, alasan memilih mata pelajaran atau lokasi, serta tujuan dan cara pengumpulan datanya. " +
  "Baris kosong memulai paragraf baru. Apit istilah asing dengan bintang, misalnya *flowchart*, supaya tercetak miring.";

/** Tautan kecil di bawah tombol PDF. */
const gayaTautanBar =
  "min-h-11 cursor-pointer rounded px-1 font-bold text-tautan underline underline-offset-3 hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus kunci:cursor-not-allowed kunci:text-redup kunci:no-underline lg:min-h-9";

/** Bulan dan tahun tercetak di baris yang sama dengan tanggal. */
const keKolom = (id: string) => (id === "bulan" || id === "tahun" ? "tanggal" : id) as KolomLembar;

/** Dosen yang dipilih dari daftar tidak punya kolom NIP sendiri, jadi diwakili kolom namanya. */
const elemenKolom = (id: string) =>
  document.getElementById(id) ?? document.getElementById(id.replace("Nip", "Nama"));

const menujuKolom = (id: string) => menujuElemen(elemenKolom(id));

export function PengisianBerkas({ lembarAwal }: { lembarAwal: Lembar }) {
  const tersimpan = useDataBerkas();
  const gambar = useGambarKerangka();
  const [aset, setAset] = useState<Aset>();
  const [sudahDicek, setSudahDicek] = useState(false);
  const [aktif, setAktif] = useState<KolomLembar>();
  const [depan, setDepan] = useState(0);
  /** Validator yang lembarnya sedang ditampilkan. */
  const [dosen, setDosen] = useState(0);
  const [sudahDitukar, setSudahDitukar] = useState(false);
  /** Lembar atau dosennya pernah diganti sejak halaman dibuka. */
  const [berganti, setBerganti] = useState(false);
  const [kepalaLewat, setKepalaLewat] = useState(false);
  const [versiDosen, setVersiDosen] = useState(0);
  const kepala = useRef<HTMLElement>(null);
  const pratinjau = useRef<HTMLElement>(null);

  // Alamat halaman menentukan lembar yang tampil, sehingga tiap lembar punya tautan sendiri.
  const lembar = cariLembar(usePathname().split("/").pop()) ?? lembarAwal;
  const kode = lembar.kode;
  // Ketua prodi yang diganti manual hanya berlaku di lembar tempat ia dipilih.
  const ketuaLembarLain = !!tersimpan.ketuaProdi && tersimpan.ketuaProdiLembar !== kode;
  const data = useMemo(
    () => (ketuaLembarLain ? { ...tersimpan, ketuaProdi: "" as const } : tersimpan),
    [tersimpan, ketuaLembarLain],
  );
  const ketuaTidakSesuai = !!data.prodi && !!data.ketuaProdi && data.ketuaProdi !== data.prodi;

  useEffect(() => {
    if (ketuaLembarLain) ubahData({ ketuaProdi: "", ketuaProdiLembar: "" });
  }, [ketuaLembarLain]);

  useEffect(() => {
    document.title = lembar.namaBerkas;
  }, [lembar]);
  const pengesahan = lembar.jenis === "pengesahan";
  const validasi = lembar.jenis === "validasi";
  const permohonan = lembar.jenis === "permohonan";
  const bisaWord = validasi || permohonan;
  const adaKetuaProdi = pengesahan || permohonan;
  const nama = lembar.namaBerkas;
  const semuaGalat = useMemo(() => periksa(data, lembar, gambar), [data, lembar, gambar]);
  const galat = sudahDicek ? semuaGalat : periksaDosen(data, lembar);
  const peran = peranTercetak(lembar);
  const sisa = Object.keys(semuaGalat).length;
  const lengkap = sisa === 0;
  /** Untuk centang kecil di samping label; hilang selama kolomnya diisi lagi. */
  const beres = (kolom: KolomLembar) => aktif !== kolom && !semuaGalat[kolom];
  const perDosen = useMemo(
    () => (aset ? susunPerDosen(lembar, data, aset.ukur, gambar) : []),
    [aset, lembar, data, gambar],
  );
  const dirapatkan = (n: UrutanJudul) =>
    !!aset && susunUraian({ ...data, [`latar${n}`]: pisahParagraf(data[`latar${n}`]).join("\n") }, n, aset.ukur).kelipatan < 1.5;
  /** Halaman yang sedang ditumpuk: semua halaman, atau milik satu validator saja karena miliknya lebih dari satu. */
  const halaman = validasi ? (perDosen[dosen] ?? []) : perDosen.flat();
  const dosenTampil = validasi ? dosen : depan;
  // Isian yang memendek bisa mengurangi jumlah halaman.
  const halamanDepan = Math.min(depan, Math.max(halaman.length - 1, 0));

  useEffect(() => {
    if (!kepala.current) return;
    const pengamat = new IntersectionObserver(([e]) => setKepalaLewat(!e.isIntersecting));
    pengamat.observe(kepala.current);
    return () => pengamat.disconnect();
  }, []);

  function pilihLembar(baru: KodeLembar) {
    window.history.replaceState(null, "", `/isi/${baru}${window.location.search}`);
    setBerganti(true);
    aksi.setSudahDibuat(false);
    setSudahDicek(false);
    aksi.setGagal("");
    setDepan(0);
    setDosen(0);
    setSudahDitukar(false);
  }

  function pilihDosen(i: number) {
    if (!validasi) return tukar(i);
    setBerganti(true);
    setDosen(i);
    setSudahDitukar(false);
  }

  function tukar(i: number) {
    if (i === depan) return;
    setDepan(i);
    setSudahDitukar(true);
  }

  function saatFokus(id: string) {
    if (!(id in data) && !/^gambar\d$/.test(id)) return;
    setAktif(keKolom(id));
    const milik = peran.findIndex((p) => id.startsWith(p));
    if (validasi) {
      const i = milik >= 0 ? milik : dosen;
      const tujuan = perDosen[i] ?? [];
      const memuat = (n: number) => tujuan[n]?.some((e) => e.k === "area" && e.kolom === keKolom(id));
      if (i !== dosen) pilihDosen(i);
      if (!memuat(depan)) tukar(Math.max(tujuan.findIndex((_, n) => memuat(n)), 0));
      return;
    }
    if (permohonan) {
      const memuat = (n: number) => halaman[n]?.some((e) => e.k === "area" && e.kolom === id);
      if (!memuat(depan)) tukar(Math.max(halaman.findIndex((_, n) => memuat(n)), 0));
      return;
    }
    // Lembar dua halaman: satu halaman untuk tiap dosen.
    if (halaman.length > 1 && milik >= 0) tukar(milik);
  }

  /** Menandai semua isian yang belum benar, lalu menuju yang pertama. */
  function tunjukkanYangKurang() {
    setSudahDicek(true);
    const elemenSalah = (Object.keys(semuaGalat) as KolomLembar[])
      .map(elemenKolom)
      .filter((e): e is HTMLElement => e !== null)
      .sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
    if (elemenSalah.length) tunjukkanElemen(elemenSalah[0]);
  }

  async function siapkanPdf(): Promise<Blob | undefined> {
    if (!lengkap) {
      tunjukkanYangKurang();
      return undefined;
    }
    const siap = aset ?? (await muatAset());
    const byte = await buatPdf(susunLembar(lembar, data, siap.ukur, gambar), siap, nama);
    return new Blob([new Uint8Array(byte)], { type: "application/pdf" });
  }

  async function siapkanWord(): Promise<Blob | undefined> {
    if (lengkap && (lembar.jenis === "validasi" || lembar.jenis === "permohonan")) {
      return buatWord(lembar, data, (aset ?? (await muatAset())).ukur, gambar);
    }
    tunjukkanYangKurang();
    return undefined;
  }

  const namaPdf = `${nama} - ${data.nim.trim()}.pdf`;
  const aksi = useAksiBerkas(siapkanPdf, namaPdf, lengkap);
  const { setGagal } = aksi;

  useEffect(() => {
    muatAset().then(setAset, () =>
      setGagal("Font untuk lembar gagal dimuat. Periksa koneksi, lalu muat ulang halaman ini."),
    );
  }, [setGagal]);

  function kosongkan() {
    if (!window.confirm("Hapus semua isian dari browser ini?")) return;
    kosongkanData();
    kosongkanGambar();
    setVersiDosen((n) => n + 1);
    setSudahDicek(false);
    setGagal("");
  }

  const kelompokDosen = [
    {
      judul: "Penasihat Akademik",
      isi: peran.filter((p) => p === "penasehat"),
    },
    {
      judul: "Dosen pembimbing",
      isi: peran.filter((p) => p.startsWith("pembimbing")),
    },
    {
      judul: "Dosen penguji",
      keterangan: pengesahan
        ? "Di lembar cetak, penguji ditulis sebagai Penanggap I dan II sesuai template jurusan."
        : "Tercetak sebagai Tim dosen, satu halaman untuk tiap penguji.",
      isi: peran.filter((p) => p.startsWith("penguji")),
    },
    {
      judul: "Dosen validator",
      keterangan: "Satu rangkap untuk tiap validator.",
      isi: validasi ? peran : [],
    },
  ].filter((k) => k.isi.length > 0);

  return (
    <>
      {/* Judul lembar; muncul setelah kepala halaman tergulir keluar layar. */}
      <div
        aria-hidden
        className={`fixed inset-x-0 top-0 z-20 border-b border-garis bg-kartu transition-transform duration-300 lg:hidden ${kepalaLewat ? "" : "-translate-y-[110%]"}`}
      >
        <div className="mx-auto flex h-13 items-center gap-3 px-4 text-sm">
          <p className="min-w-0 flex-1 truncate font-extrabold">{nama}</p>
        </div>
      </div>

      <main className="mx-auto max-w-7xl overflow-x-clip px-4 pt-4 pb-10 lg:p-8">
        <Suspense>
          <KembaliKePeta />
        </Suspense>
        <header ref={kepala}>
          <h1 className="huruf-judul text-xl leading-tight">Buat lembar</h1>
        </header>
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:gap-12">
        <form
          id="formulir"
          noValidate
          className="grid min-w-0 content-start gap-8"
          onFocus={(e) => saatFokus((e.target as HTMLElement).id)}
          onBlur={() => setAktif(undefined)}
          onSubmit={(e) => {
            e.preventDefault();
            aksi.simpan();
          }}
        >
          <div className="grid gap-3">
            <PilihLembar kode={kode} onPilih={pilihLembar} />
            <PenjelasanLembar lembar={lembar} ukur={aset?.ukur}>
              {(validasi || lembar.kode.endsWith("-hasil")) && (
                <div className="mt-4 text-sm">
                  <h3 className="font-extrabold">Tentang validasi</h3>
                  <p className="mt-1 text-pretty">{PENJELASAN_VALIDASI}</p>
                  {!validasi && (
                    <Tombol className="mt-3" onClick={() => pilihLembar("validasi-sistem")}>
                      Buat lembar validasi
                    </Tombol>
                  )}
                </div>
              )}
            </PenjelasanLembar>
          </div>

          <Bagian judul="Data mahasiswa">
            <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
              <Baris id="nama" beres={beres("nama")} label="Nama lengkap" galat={galat.nama}>
                <input
                  id="nama"
                  className={gayaIsian}
                  autoComplete="name"
                  maxLength={100}
                  value={data.nama}
                  aria-invalid={!!galat.nama}
                  aria-describedby={galat.nama ? "nama-pesan" : undefined}
                  onChange={(e) => ubahData({ nama: e.target.value })}
                />
              </Baris>
              <Baris id="nim" beres={beres("nim")} label="NIM" galat={galat.nim}>
                <input
                  id="nim"
                  className={`${gayaIsian} tabular-nums`}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={20}
                  value={data.nim}
                  aria-invalid={!!galat.nim}
                  aria-describedby={galat.nim ? "nim-pesan" : undefined}
                  onChange={(e) => ubahData({ nim: e.target.value })}
                />
              </Baris>
            </div>
            {prodiTercetak(lembar) && (
              <Baris
                id="prodi"
                label="Program studi"
                beres={beres("prodi")}
                galat={galat.prodi}
              >
                <Pilihan
                  id="prodi"
                  nilai={data.prodi}
                  opsi={PILIHAN_PRODI}
                  placeholder="Pilih program studi"
                  salah={!!galat.prodi}
                  idPesan={galat.prodi ? "prodi-pesan" : undefined}
                  // Ketua prodi kembali mengikuti program studi yang baru dipilih.
                  onPilih={(prodi) => ubahData({ prodi, ketuaProdi: "" })}
                />
              </Baris>
            )}
            {adaKetuaProdi && (
              <Baris
                id="ketuaProdi"
                label="Ketua prodi"
                beres={aktif !== "ketuaProdi" && !ketuaTidakSesuai && !!prodiPenandatangan(data)}
                peringatan={ketuaTidakSesuai ? "Ketua Prodi tidak sesuai dengan Program Studi." : undefined}
                catatan="Mengikuti program studi. Ganti hanya bila yang menandatangani berbeda."
              >
                <Pilihan
                  id="ketuaProdi"
                  nilai={data.ketuaProdi || data.prodi}
                  opsi={PILIHAN_KETUA_PRODI}
                  placeholder="Pilih ketua prodi"
                  idPesan="ketuaProdi-pesan"
                  onPilih={(ketuaProdi) => ubahData({ ketuaProdi, ketuaProdiLembar: kode })}
                />
              </Baris>
            )}
            {!permohonan && (
              <Baris id="judul" beres={beres("judul")} label="Judul" galat={galat.judul}>
                <textarea
                  id="judul"
                  className={`${gayaIsian} min-h-24 resize-y`}
                  rows={3}
                  maxLength={JUDUL_MAKS}
                  value={data.judul}
                  aria-invalid={!!galat.judul}
                  aria-describedby={galat.judul ? "judul-pesan" : undefined}
                  onChange={(e) => ubahData({ judul: e.target.value })}
                />
              </Baris>
            )}
            {pengesahan && (
              <p className="text-sm text-redup">
                Jurusan {JURUSAN} dan ketua jurusan ({KETUA_JURUSAN.nama}) tercetak otomatis.
              </p>
            )}
            {permohonan && <p className="text-sm text-redup">Jurusan {JURUSAN} tercetak otomatis.</p>}
            {lembar.jenis === "publikasi" && (
              <p className="text-sm text-redup">
                Jurusan {JURUSAN} dan Fakultas {FAKULTAS} tercetak otomatis.
              </p>
            )}
          </Bagian>

          {permohonan && (
            <Bagian judul="Judul yang diajukan">
              {URUTAN_JUDUL.map((n) => (
                <div key={n} className="grid gap-4 not-first:border-t not-first:border-garis not-first:pt-4">
                  <Baris id={`judul${n}`} beres={beres(`judul${n}`)} label={`Judul ${n}`} galat={galat[`judul${n}`]}>
                    <textarea
                      id={`judul${n}`}
                      className={`${gayaIsian} resize-y`}
                      rows={2}
                      maxLength={JUDUL_MAKS}
                      value={data[`judul${n}`]}
                      aria-invalid={!!galat[`judul${n}`]}
                      aria-describedby={galat[`judul${n}`] ? `judul${n}-pesan` : undefined}
                      onChange={(e) => ubahData({ [`judul${n}`]: e.target.value })}
                    />
                  </Baris>
                  <Baris
                    id={`latar${n}`}
                    label="Latar belakang singkat"
                    beres={beres(`latar${n}`)}
                    petunjuk={PETUNJUK_LATAR}
                    galat={galat[`latar${n}`]}
                    catatan={dirapatkan(n) ? "Teksnya panjang, jadi spasinya dirapatkan dari 1,5 supaya tetap muat satu halaman." : undefined}
                  >
                    <textarea
                      id={`latar${n}`}
                      className={`${gayaIsian} min-h-48 resize-y`}
                      rows={8}
                      maxLength={LATAR_MAKS}
                      value={data[`latar${n}`]}
                      aria-invalid={!!galat[`latar${n}`]}
                      aria-describedby={`latar${n}-petunjuk latar${n}-pesan`}
                      onChange={(e) => ubahData({ [`latar${n}`]: e.target.value })}
                    />
                  </Baris>
                  <IsianGambar
                    key={`${n}-${versiDosen}`}
                    urutan={n}
                    gambar={gambar[n - 1]}
                    beres={beres(`gambar${n}`)}
                    galat={galat[`gambar${n}`]}
                  />
                </div>
              ))}
            </Bagian>
          )}

          {kelompokDosen.map(({ judul, keterangan, isi }) => (
            <Bagian key={judul} judul={judul}>
              {keterangan && <p className="text-sm text-redup">{keterangan}</p>}
              {isi.map((p) => (
                <IsianDosen
                  key={`${p}-${versiDosen}`}
                  peran={p}
                  data={data}
                  galat={galat}
                  nipTercetak={nipTercetak(lembar)}
                  beres={beres}
                  ubah={ubahData}
                />
              ))}
              <TautanDataDosen />
            </Bagian>
          ))}

          {bertanggal(lembar) && (
            <Bagian judul={validasi ? "Tanggal validasi" : "Tanggal pengesahan"}>
              {/* Tanggal dan bulan tidak boleh lebih sempit dari isinya, supaya "September" utuh. */}
              <div className="grid grid-cols-[minmax(5.25rem,1fr)_minmax(9.5rem,1.7fr)_minmax(0,1.1fr)] gap-3 max-[22rem]:grid-cols-[1fr_1.7fr] max-[22rem]:*:last:col-span-2 sm:max-w-md">
                <Baris id="tanggal" beres={beres("tanggal")} label="Tanggal">
                  <Pilihan
                    id="tanggal"
                    nilai={data.tanggal}
                    opsi={PILIHAN_TANGGAL}
                    salah={!!galat.tanggal}
                    idPesan={galat.tanggal ? "tanggal-galat" : undefined}
                    onPilih={(tanggal) => ubahData({ tanggal })}
                  />
                </Baris>
                <Baris id="bulan" beres={beres("tanggal")} label="Bulan">
                  <Pilihan
                    id="bulan"
                    nilai={data.bulan}
                    opsi={PILIHAN_BULAN}
                    salah={!!galat.tanggal}
                    onPilih={(bulan) => ubahData({ bulan })}
                  />
                </Baris>
                <Baris id="tahun" beres={beres("tanggal")} label="Tahun">
                  <input
                    id="tahun"
                    className={`${gayaIsian} tabular-nums`}
                    inputMode="numeric"
                    maxLength={4}
                    value={data.tahun}
                    aria-invalid={!!galat.tanggal}
                    onChange={(e) => ubahData({ tahun: e.target.value.replace(/\D/g, "") })}
                  />
                </Baris>
              </div>
              {galat.tanggal && (
                <p id="tanggal-galat" className="text-sm text-galat">
                  {galat.tanggal}
                </p>
              )}
            </Bagian>
          )}

          {validasi && (
            <p className="text-sm text-pretty">
              {lembar.format === "lembar"
                ? "Bagian Tujuan dan Penilaian di lembar ini sengaja dikosongkan. Pakai Simpan Word, lalu isi sendiri sesuai instrumenmu."
                : "Isi penilaian di lembar ini sudah tetap. Kalau ada yang perlu diubah, pakai Simpan Word."}
            </p>
          )}

          <div className="border-t border-garis pt-5 text-sm text-redup">
            <p>
              Isian tersimpan di browser ini saja dan dipakai lagi untuk lembar berikutnya. Di
              komputer bersama, kosongkan isian setelah selesai.
            </p>
            <button
              type="button"
              onClick={kosongkan}
              className="min-h-11 cursor-pointer rounded-md font-extrabold underline underline-offset-4 hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus"
            >
              Kosongkan isian
            </button>
          </div>
        </form>

        <section
          ref={pratinjau}
          tabIndex={-1}
          aria-label="Pratinjau"
          className="min-w-0 scroll-mt-1 outline-none max-lg:mx-auto max-lg:w-full max-lg:max-w-lg lg:sticky lg:top-20 lg:self-start"
        >
          <div className="mb-3 grid gap-2">
            <h2 className="leading-tight font-extrabold">Pratinjau</h2>
            {perDosen.length > 1 && (
              <WadahGeser kunci={dosenTampil} className={`grid grid-cols-2 ${gayaWadahSegmen}`}>
                {peran.map((p) => NAMA_PERAN[p]).map((t, i) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={dosenTampil === i}
                    onClick={() => pilihDosen(i)}
                    className={gayaSegmen}
                  >
                    {dosenTampil === i && <PenandaSegmen />}
                    {t}
                  </button>
                ))}
              </WadahGeser>
            )}
            {bisaWord && halaman.length > 1 && (
              <WadahGeser kunci={halamanDepan} role="group" aria-label="Halaman" className="isolate flex items-center gap-1 text-sm text-redup">
                <span className="mr-1">Halaman</span>
                {halaman.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Halaman ${i + 1}`}
                    aria-pressed={halamanDepan === i}
                    onClick={() => tukar(i)}
                    className={`max-w-11 min-w-0 flex-1 px-0! font-extrabold tabular-nums ${gayaSegmen}`}
                  >
                    {halamanDepan === i && <PenandaSegmen />}
                    {i + 1}
                  </button>
                ))}
              </WadahGeser>
            )}
          </div>

          {/* Lebar kertas mengikuti tinggi layar supaya seluruh halaman dan tombolnya terlihat. */}
          <div
            style={{ "--sisa": validasi ? "26.5rem" : permohonan ? "22.5rem" : halaman.length > 1 ? "19rem" : "15.5rem" } as CSSProperties}
            className="mx-auto w-full pr-2.5 lg:max-w-[max(16rem,calc((100dvh-var(--sisa))*0.707))]">
            {aset ? (
              <TumpukanKertas
                key={`${kode}-${validasi ? dosen : 0}`}
                halaman={halaman}
                nama={nama}
                depan={halamanDepan}
                sudahDitukar={sudahDitukar}
                berganti={berganti}
                aktif={aktif}
                galat={galat}
                onTukar={tukar}
                onPilih={menujuKolom}
              />
            ) : (
              <div className="grid aspect-[595/842] place-items-center bg-white text-arang/75">
                Memuat pratinjau…
              </div>
            )}
          </div>

          <div className="bar-aksi">
            <div role="alert" className="mb-2 text-sm font-medium text-galat empty:hidden">
              {aksi.gagal}
            </div>
            <div role="status" className="mb-2 text-sm font-medium empty:hidden">
              {aksi.tersimpan && `${aksi.tersimpan} tersimpan. Cek folder Unduhan (Download).`}
            </div>
            {aksi.sudahDibuat && (
              <Suspense>
                <TandaiSelesai kode={kode} />
              </Suspense>
            )}
            {/* Di HP tombolnya baru muncul setelah lengkap; sebelumnya cukup satu baris. */}
            <div className={lengkap ? "menyala" : "max-lg:hidden"}>
              <TombolAksi aksi={aksi} terkunci={!lengkap} idAlasan="kelengkapan" />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-4 text-center text-sm leading-tight text-redup lg:mt-2">
              {/* Di HP, lembar yang punya Simpan Word memakai tempatnya untuk tombol itu. */}
              <p id="kelengkapan" className={lengkap && bisaWord ? "max-lg:hidden" : ""}>
                {lengkap ? (
                  <span key="siap" className="angka-ganti">
                    Lembar siap.<span className="max-lg:hidden"> Cetak di kertas A4, skala 100%.</span>
                  </span>
                ) : (
                  <>
                    Lengkapi{" "}
                    <span key={sisa} className="angka-ganti tabular-nums">
                      {sisa}
                    </span>{" "}
                    isian lagi
                  </>
                )}
              </p>
              {!lengkap && (
                <button type="button" onClick={tunjukkanYangKurang} className={gayaTautanBar}>
                  Tunjukkan
                </button>
              )}
              {bisaWord && (
                <button
                  type="button"
                  onClick={() => aksi.simpanWord(siapkanWord)}
                  aria-describedby={lengkap ? undefined : "kelengkapan"}
                  {...(!lengkap && KUNCI)}
                  className={`${gayaTautanBar} inline-flex items-center justify-center gap-1 lg:order-first lg:w-full ${lengkap ? "" : "max-lg:hidden"}`}
                >
                  <IkonSimpan aksi={aksi} jenis="Word" />
                  Simpan Word (bisa diedit)
                </button>
              )}
              <button type="button" onClick={() => menujuElemen(pratinjau.current, "start")} className={`${gayaTautanBar} lg:hidden`}>
                Lihat pratinjau
              </button>
            </div>
          </div>
        </section>
        </div>
      </main>

      {/* Di HP, ruang bawahnya disediakan untuk tombol simpan yang menempel di layar. */}
      <HakCipta className={aksi.sudahDibuat ? "pb-56 lg:pb-8" : lengkap ? "pb-20 lg:pb-8" : "pb-14 lg:pb-8"} />

      <PanduanWa
        buka={aksi.panduanWa}
        namaBerkas={namaPdf}
        namaLembar={nama}
        onTutup={aksi.tutupPanduanWa}
      />
    </>
  );
}
