"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BULAN, JUDUL_MAKS, type Kolom } from "@/lib/data";
import { cariLembar, type KodeLembar, type Lembar } from "@/lib/lembar";
import { buatPdf, muatAset, type Aset } from "@/lib/pdf";
import { JURUSAN, KETUA_JURUSAN, PRODI, type KodeProdi } from "@/lib/pejabat";
import { putarRoda } from "@/lib/gerak";
import { kosongkanData, ubahData, useDataBerkas } from "@/lib/penyimpanan";
import { jumlahWajib, NAMA_PERAN, nipTercetak, peranTercetak, periksa, periksaDosen } from "@/lib/periksa";
import { susunLembar } from "@/lib/tata-letak";
import { PanduanWa, TombolAksi, useAksiBerkas } from "./aksi-berkas";
import { BarProgres } from "./bar-progres";
import { KembaliKePeta, TandaiSelesai } from "./dari-peta";
import { HakCipta } from "./hak-cipta";
import { Bagian, Baris, gayaIsian } from "./isian";
import { IsianDosen, TautanDataDosen } from "./isian-dosen";
import { IkonGoyang } from "./ikon-goyang";
import { IkonCentang } from "./ikon-peta";
import { KepalaHalaman } from "./kepala-halaman";
import { PenjelasanLembar } from "./penjelasan-lembar";
import { PilihLembar } from "./pilih-lembar";
import { RodaProgres } from "./roda-progres";
import { TumpukanKertas } from "./tumpukan-kertas";

/** Bulan dan tahun tercetak di baris yang sama dengan tanggal. */
const keKolom = (id: string) => (id === "bulan" || id === "tahun" ? "tanggal" : id) as Kolom;

/** Dosen yang dipilih dari daftar tidak punya kolom NIP sendiri, jadi diwakili kolom namanya. */
const elemenKolom = (id: string) =>
  document.getElementById(id) ?? document.getElementById(id.replace("Nip", "Nama"));

function menujuKolom(id: string) {
  const elemen = elemenKolom(id);
  const tanpaGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  elemen?.focus({ preventScroll: true });
  elemen?.scrollIntoView({ block: "center", behavior: tanpaGerak ? "auto" : "smooth" });
}

export function PengisianBerkas({ lembarAwal }: { lembarAwal: Lembar }) {
  const data = useDataBerkas();
  const [aset, setAset] = useState<Aset>();
  const [sudahDicek, setSudahDicek] = useState(false);
  const [aktif, setAktif] = useState<Kolom>();
  const [depan, setDepan] = useState(0);
  const [sudahDitukar, setSudahDitukar] = useState(false);
  const [kepalaLewat, setKepalaLewat] = useState(false);
  const [versiDosen, setVersiDosen] = useState(0);
  const kepala = useRef<HTMLElement>(null);

  // Alamat halaman menentukan lembar yang tampil, sehingga tiap lembar punya tautan sendiri.
  const lembar = cariLembar(usePathname().split("/").pop()) ?? lembarAwal;
  const kode = lembar.kode;

  useEffect(() => {
    document.title = lembar.namaBerkas;
  }, [lembar]);
  const pengesahan = lembar.jenis === "pengesahan";
  const semuaGalat = useMemo(() => periksa(data, lembar), [data, lembar]);
  const galat = sudahDicek ? semuaGalat : periksaDosen(data, lembar);
  const peran = peranTercetak(lembar);
  const wajib = jumlahWajib(lembar);
  const sisa = Object.keys(semuaGalat).length;
  const terisi = wajib - sisa;
  const lengkap = sisa === 0;
  // Satu gigi roda untuk tiap isian.
  const gigi = Math.max(8, wajib);
  const halaman = useMemo(
    () => (aset ? susunLembar(lembar, data, aset.ukur) : []),
    [aset, lembar, data],
  );

  useEffect(() => {
    if (!kepala.current) return;
    const pengamat = new IntersectionObserver(([e]) => setKepalaLewat(!e.isIntersecting));
    pengamat.observe(kepala.current);
    return () => pengamat.disconnect();
  }, []);

  function pilihLembar(baru: KodeLembar) {
    window.history.replaceState(null, "", `/isi/${baru}${window.location.search}`);
    aksi.setSudahDibuat(false);
    setSudahDicek(false);
    aksi.setGagal("");
    setDepan(0);
    setSudahDitukar(false);
  }

  function tukar(i: number) {
    if (i === depan) return;
    setDepan(i);
    setSudahDitukar(true);
  }

  function saatFokus(id: string) {
    if (!(id in data)) return;
    setAktif(keKolom(id));
    // Lembar dua halaman: satu halaman untuk tiap dosen.
    const milik = peran.findIndex((p) => id.startsWith(p));
    if (halaman.length > 1 && milik >= 0) tukar(milik);
  }

  /** Menandai semua isian yang belum benar, lalu menuju yang pertama. */
  function tunjukkanYangKurang() {
    setSudahDicek(true);
    const elemenSalah = (Object.keys(semuaGalat) as Kolom[])
      .map(elemenKolom)
      .filter((e): e is HTMLElement => e !== null)
      .sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
    if (elemenSalah.length) menujuKolom(elemenSalah[0].id);
  }

  async function siapkanPdf(): Promise<Blob | undefined> {
    if (!lengkap) {
      tunjukkanYangKurang();
      return undefined;
    }
    const siap = aset ?? (await muatAset());
    const byte = await buatPdf(susunLembar(lembar, data, siap.ukur), siap, lembar.namaBerkas);
    return new Blob([new Uint8Array(byte)], { type: "application/pdf" });
  }

  const namaPdf = `${lembar.namaBerkas} - ${data.nim.trim()}.pdf`;
  const aksi = useAksiBerkas(siapkanPdf, namaPdf, lengkap);
  const { setGagal } = aksi;

  useEffect(() => {
    muatAset().then(setAset, () =>
      setGagal("Font untuk lembar gagal dimuat. Periksa koneksi, lalu muat ulang halaman ini."),
    );
  }, [setGagal]);

  function ubah(isi: Parameters<typeof ubahData>[0]) {
    putarRoda();
    ubahData(isi);
  }

  function kosongkan() {
    if (!window.confirm("Hapus semua isian dari browser ini?")) return;
    putarRoda();
    kosongkanData();
    setVersiDosen((n) => n + 1);
    setSudahDicek(false);
    setGagal("");
  }

  const kelompokDosen = [
    {
      judul: "Dosen pembimbing",
      keterangan:
        "Cari dan pilih dari daftar, NIP terisi sendiri. Atau tulis manual nama dan NIP-nya.",
      isi: peran.filter((p) => p.startsWith("pembimbing")),
    },
    {
      judul: "Dosen penguji",
      keterangan: pengesahan
        ? "Di lembar cetak, penguji ditulis sebagai Penanggap I dan II sesuai template jurusan."
        : "Tercetak sebagai Tim dosen, satu halaman untuk tiap penguji.",
      isi: peran.filter((p) => p.startsWith("penguji")),
    },
  ].filter((k) => k.isi.length > 0);

  return (
    <>
      {/* Judul lembar dan kelengkapannya; muncul setelah kepala halaman tergulir keluar layar. */}
      <div
        aria-hidden
        className={`fixed inset-x-0 top-0 z-20 border-b border-garis bg-kartu transition-transform duration-300 lg:hidden ${kepalaLewat ? "" : "-translate-y-[110%]"}`}
      >
        <div className="mx-auto flex h-13 items-center gap-3 px-4 text-sm">
          <p className="min-w-0 flex-1 truncate font-extrabold">{lembar.namaBerkas}</p>
          <p className="shrink-0 font-bold text-redup tabular-nums">
            {terisi} dari {wajib} terisi
          </p>
        </div>
        <div className="h-1 bg-kunci">
          <div
            className="h-full origin-left bg-utama transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${terisi / wajib})` }}
          />
        </div>
      </div>

      <main className="mx-auto max-w-7xl overflow-x-clip px-4 pt-4 pb-10 lg:p-8">
        <Suspense>
          <KembaliKePeta />
        </Suspense>
        <header ref={kepala}>
          <KepalaHalaman
            judul="Buat lembar"
            hiasan={
              <RodaProgres
                gigi={gigi}
                // Gigi yang baru menyala berhenti tepat di atas.
                sudut={-90 + (terisi * 360) / gigi}
                nyala={lengkap ? gigi : terisi}
                tinggi={0.55}
                kunciIkon={lengkap ? "lengkap" : "belum"}
                ikon={lengkap ? <IkonCentang /> : <IkonGoyang nama="lembar" className="*:size-full" />}
                className="absolute -top-2 right-0 size-22 [--ikon:1.75rem] lg:-top-4 lg:right-4 lg:size-32 lg:[--ikon:2.5rem]"
              />
            }
          >
            <span className="tabular-nums">
              {terisi} dari {wajib} terisi
            </span>
          </KepalaHalaman>
          <BarProgres persen={Math.floor((terisi / wajib) * 100)} label="Kelengkapan isian" />
        </header>
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:gap-12">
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
          <div className="grid gap-5">
            <PilihLembar kode={kode} ukur={aset?.ukur} onPilih={pilihLembar} />
            <PenjelasanLembar lembar={lembar} ukur={aset?.ukur} />
          </div>

          <Bagian judul="Data mahasiswa">
            <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
              <Baris id="nama" label="Nama lengkap" galat={galat.nama}>
                <input
                  id="nama"
                  className={gayaIsian}
                  autoComplete="name"
                  maxLength={100}
                  value={data.nama}
                  aria-invalid={!!galat.nama}
                  aria-describedby={galat.nama ? "nama-pesan" : undefined}
                  onChange={(e) => ubah({ nama: e.target.value })}
                />
              </Baris>
              <Baris id="nim" label="NIM" galat={galat.nim}>
                <input
                  id="nim"
                  className={`${gayaIsian} tabular-nums`}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={20}
                  value={data.nim}
                  aria-invalid={!!galat.nim}
                  aria-describedby={galat.nim ? "nim-pesan" : undefined}
                  onChange={(e) => ubah({ nim: e.target.value })}
                />
              </Baris>
            </div>
            <Baris
              id="prodi"
              label="Program studi"
              galat={galat.prodi}
              catatan={
                pengesahan && data.prodi
                  ? `Koordinator prodi: ${PRODI[data.prodi].koordinator.nama}`
                  : undefined
              }
            >
              <select
                id="prodi"
                className={`${gayaIsian} h-12`}
                value={data.prodi}
                aria-invalid={!!galat.prodi}
                aria-describedby={
                  galat.prodi || (pengesahan && data.prodi) ? "prodi-pesan" : undefined
                }
                onChange={(e) => ubah({ prodi: e.target.value as KodeProdi | "" })}
              >
                <option value="">Pilih program studi</option>
                {Object.entries(PRODI).map(([k, p]) => (
                  <option key={k} value={k}>
                    {p.nama}
                  </option>
                ))}
              </select>
            </Baris>
            <Baris id="judul" label="Judul" galat={galat.judul}>
              <textarea
                id="judul"
                className={`${gayaIsian} min-h-24 resize-y`}
                rows={3}
                maxLength={JUDUL_MAKS}
                value={data.judul}
                aria-invalid={!!galat.judul}
                aria-describedby={galat.judul ? "judul-pesan" : undefined}
                onChange={(e) => ubah({ judul: e.target.value })}
              />
            </Baris>
            {pengesahan && (
              <p className="text-sm text-redup">
                Jurusan {JURUSAN} dan ketua jurusan ({KETUA_JURUSAN.nama}) tercetak otomatis.
              </p>
            )}
          </Bagian>

          {kelompokDosen.map(({ judul, keterangan, isi }) => (
            <Bagian key={judul} judul={judul}>
              <p className="text-sm text-redup">{keterangan}</p>
              {isi.map((p) => (
                <IsianDosen
                  key={`${p}-${versiDosen}`}
                  peran={p}
                  data={data}
                  galat={galat}
                  nipTercetak={nipTercetak(lembar)}
                  ubah={ubah}
                />
              ))}
              <TautanDataDosen />
            </Bagian>
          ))}

          {pengesahan && (
            <Bagian judul="Tanggal pengesahan">
              {/* Tanggal dan bulan tidak boleh lebih sempit dari isinya, supaya "September" utuh. */}
              <div className="grid grid-cols-[minmax(max-content,1fr)_minmax(max-content,1.7fr)_minmax(0,1.1fr)] gap-3 max-[22rem]:grid-cols-[1fr_1.7fr] max-[22rem]:*:last:col-span-2 sm:max-w-md">
                <Baris id="tanggal" label="Tanggal">
                  <select
                    id="tanggal"
                    className={`${gayaIsian} h-12`}
                    value={data.tanggal}
                    aria-invalid={!!galat.tanggal}
                    aria-describedby={galat.tanggal ? "tanggal-galat" : undefined}
                    onChange={(e) => ubah({ tanggal: e.target.value })}
                  >
                    {Array.from({ length: 31 }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </Baris>
                <Baris id="bulan" label="Bulan">
                  <select
                    id="bulan"
                    className={`${gayaIsian} h-12`}
                    value={data.bulan}
                    aria-invalid={!!galat.tanggal}
                    onChange={(e) => ubah({ bulan: e.target.value })}
                  >
                    {BULAN.map((b, i) => (
                      <option key={b} value={i + 1}>
                        {b}
                      </option>
                    ))}
                  </select>
                </Baris>
                <Baris id="tahun" label="Tahun">
                  <input
                    id="tahun"
                    className={`${gayaIsian} tabular-nums`}
                    inputMode="numeric"
                    maxLength={4}
                    value={data.tahun}
                    aria-invalid={!!galat.tanggal}
                    onChange={(e) => ubah({ tahun: e.target.value.replace(/\D/g, "") })}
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
          aria-label="Pratinjau"
          className="min-w-0 max-lg:mx-auto max-lg:w-full max-lg:max-w-lg lg:sticky lg:top-20 lg:self-start"
        >
          <div className="mb-3 grid gap-2">
            <h2 className="line-clamp-2 leading-tight font-extrabold">{lembar.namaBerkas}</h2>
            {halaman.length > 1 && (
              <div className="grid grid-cols-2 gap-1 rounded-2xl border border-garis p-1 text-sm font-extrabold">
                {peran.map((p) => NAMA_PERAN[p]).map((t, i) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={depan === i}
                    onClick={() => tukar(i)}
                    className="min-h-11 cursor-pointer rounded-xl px-3 text-redup transition-colors hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus aria-pressed:bg-utama aria-pressed:text-atas-utama"
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Lebar kertas mengikuti tinggi layar supaya seluruh halaman dan tombolnya terlihat. */}
          <div
            style={{ "--sisa": halaman.length > 1 ? "19rem" : "15.5rem" } as CSSProperties}
            className="mx-auto w-full pr-2.5 lg:max-w-[max(16rem,calc((100dvh-var(--sisa))*0.707))]">
            {aset ? (
              <TumpukanKertas
                key={kode}
                halaman={halaman}
                nama={lembar.namaBerkas}
                depan={depan}
                sudahDitukar={sudahDitukar}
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
              {aksi.tersimpan && "PDF tersimpan. Cek folder Unduhan (Download)."}
            </div>
            {aksi.sudahDibuat && (
              <Suspense>
                <TandaiSelesai kode={kode} />
              </Suspense>
            )}
            {/* Di HP tombolnya baru muncul setelah lengkap; sebelumnya cukup satu baris. */}
            <div className={lengkap ? "" : "max-lg:hidden"}>
              <TombolAksi aksi={aksi} terkunci={!lengkap} idAlasan="kelengkapan" />
            </div>
            <p id="kelengkapan" className="text-center text-sm leading-tight text-redup lg:mt-3">
              {lengkap ? (
                <span className="max-lg:hidden">Cetak di kertas A4, skala 100%.</span>
              ) : (
                <>
                  Lengkapi {sisa} isian lagi.{" "}
                  <button
                    type="button"
                    onClick={tunjukkanYangKurang}
                    className="min-h-11 cursor-pointer rounded px-1 font-extrabold text-tautan underline underline-offset-3 hover:text-tinta focus-visible:outline-3 focus-visible:outline-fokus lg:-my-3"
                  >
                    Tunjukkan
                  </button>
                </>
              )}
            </p>
          </div>
        </section>
        </div>
      </main>

      {/* Di HP, ruang bawahnya disediakan untuk tombol simpan yang menempel di layar. */}
      <HakCipta className={aksi.sudahDibuat ? "pb-56 lg:pb-8" : lengkap ? "pb-20 lg:pb-8" : "pb-14 lg:pb-8"} />

      <PanduanWa
        buka={aksi.panduanWa}
        namaBerkas={namaPdf}
        namaLembar={lembar.namaBerkas}
        onTutup={aksi.tutupPanduanWa}
      />
    </>
  );
}
