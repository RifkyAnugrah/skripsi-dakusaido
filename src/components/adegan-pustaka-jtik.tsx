import { CONTOH } from "@/lib/contoh";
import { Centang, halus, IkonJam, Isian, KartuStatus, ketik, Kursor, maju, PilihBerkas, Teks, TINGGI, Tombol, type Adegan } from "./adegan-bagian";

/** Tiruan Pustaka JTIK untuk peragaan surat bebas perpustakaan jurusan. Semua datanya contoh. */
const ALAMAT = "Jalan Daeng Tata Raya";
const SANDI = "••••••••";

/** Hijau situsnya, dipakai di kedua tema. */
const HIJAU = "#0b5a50";

const sedang = (n: number) => n > 0 && n < 1;

const PanelKiri = ({ baris }: { baris: [string, string] }) => (
  <>
    <rect y={20} width={100} height={TINGGI - 20} fill={HIJAU} />
    <text x={12} y={124} fontSize={13} fontWeight={800} fill="#fff">
      {baris[0]}
    </text>
    <text x={12} y={141} fontSize={13} fontWeight={800} fill="#fff">
      {baris[1]}
    </text>
  </>
);

const PRODI_SITUS = ["Pendidikan Teknik Informatika & Komputer (PTIK)", "Teknik Komputer (TEKOM)"];

function Daftar({ t }: { t: number }) {
  const [nama, nim, sandi] = [maju(t, 700, 700), maju(t, 1800, 700), maju(t, 4400, 600)];
  const daftarProdi = t > 2900 && t < 3900;
  const berhasil = maju(t, 6100, 300);
  return (
    <>
      <PanelKiri baris={["Pustaka", "JTIK"]} />
      <Teks x={114} y={44} besar={14} tebal>
        Registrasi Akun
      </Teks>
      <Isian x={114} y={66} lebar={111} label="Nama Lengkap" aktif={sedang(nama)} isi={[ketik(CONTOH.nama, nama)]} />
      <Isian x={233} y={66} lebar={111} label="NIM" aktif={sedang(nim)} isi={[ketik(CONTOH.nim, nim)]} />
      <Isian x={114} y={114} lebar={230} label="Program Studi" aktif={daftarProdi} isi={[t > 3900 ? PRODI_SITUS[1] : "Pilih Program Studi"]} />
      <path d="m328 130 4 4 4-4" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="stroke-redup" />
      <Isian x={114} y={162} lebar={230} label="Kata Sandi" aktif={sedang(sandi)} isi={[ketik(SANDI, sandi)]} />
      {berhasil > 0 ? (
        <g opacity={berhasil}>
          <Centang x={182} y={222} n={berhasil} r={7} />
          <Teks x={195} y={226} besar={11.5} tebal>
            Akun terdaftar
          </Teks>
        </g>
      ) : (
        <Tombol x={114} y={208} lebar={230} tekan={t > 5700}>
          Daftar Sekarang
        </Tombol>
      )}
      {daftarProdi && (
        <g>
          <rect x={104} y={148} width={248} height={58} rx={8} strokeWidth={1.2} className="fill-popup stroke-garis-tegas" />
          {t > 3400 && <rect x={109} y={178} width={238} height={23} rx={5} className="fill-utama/25" />}
          {PRODI_SITUS.map((prodi, i) => (
            <Teks key={prodi} x={115} y={167 + i * 26} besar={9.4}>
              {prodi}
            </Teks>
          ))}
        </g>
      )}
      <Kursor
        t={t}
        klik={[600, 1700, 2900, 3850, 4300, 5700]}
        jalur={[[0, 330, 242], [500, 206, 88], [1300, 206, 88], [1600, 326, 88], [2400, 326, 88], [2800, 318, 136], [3000, 318, 136], [3600, 236, 192], [3900, 236, 192], [4200, 318, 184], [5100, 318, 184], [5550, 300, 226], [6300, 300, 226], [6900, 326, 246]]}
      />
    </>
  );
}

function Masuk({ t }: { t: number }) {
  const [nim, sandi] = [maju(t, 700, 700), maju(t, 1900, 600)];
  const berhasil = maju(t, 3400, 300);
  return (
    <>
      <PanelKiri baris={["Selamat", "datang"]} />
      <rect x={114} y={34} width={230} height={214} rx={14} className="fill-kartu stroke-garis" />
      <Teks x={130} y={64} besar={16} tebal>
        Masuk ke Akun
      </Teks>
      <Isian x={130} y={90} lebar={198} label="NIM" aktif={sedang(nim)} isi={[ketik(CONTOH.nim, nim)]} />
      <Isian x={130} y={140} lebar={198} label="Kata Sandi" aktif={sedang(sandi)} isi={[ketik(SANDI, sandi)]} />
      {berhasil > 0 ? (
        <g opacity={berhasil}>
          <Centang x={182} y={207} n={berhasil} r={7} />
          <Teks x={195} y={211} besar={11.5} tebal>
            Berhasil masuk
          </Teks>
        </g>
      ) : (
        <Tombol x={130} y={194} lebar={198} tekan={t > 3000}>
          Masuk Sekarang
        </Tombol>
      )}
      <Kursor
        t={t}
        klik={[600, 1800, 3000]}
        jalur={[[0, 334, 242], [500, 300, 112], [1300, 300, 112], [1700, 300, 162], [2500, 300, 162], [2850, 284, 212], [3400, 284, 212], [4000, 330, 240]]}
      />
    </>
  );
}

const Kepala = () => (
  <>
    <rect y={20} width={360} height={30} className="fill-kartu" />
    <path d="M0 50h360" className="stroke-garis" />
    <Teks x={14} y={39} besar={12} tebal>
      Pustaka JTIK
    </Teks>
    <path d="M326 30h16M326 35h16M326 40h16" strokeWidth={1.8} strokeLinecap="round" className="stroke-tinta" />
  </>
);

const MENU = ["Beranda", "QR Code", "Riwayat Kunjungan", "Surat Bebas Perpustakaan", "Surat Donasi Buku", "Katalog Buku", "Layanan Buku"];

function BukaMenu({ t }: { t: number }) {
  const laci = halus(maju(t, 1450, 350));
  const dipilih = t > 3300 ? 3 : 0;
  return (
    <>
      <Kepala />
      <Teks x={16} y={76} besar={15} tebal>
        Halo!
      </Teks>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={16 + (i % 2) * 168} y={90 + Math.floor(i / 2) * 80} width={160} height={70} rx={10} className="fill-kunci" />
      ))}
      <rect y={20} width={360} height={TINGGI - 20} fill={HIJAU} opacity={laci * 0.45} />
      <g transform={`translate(${((1 - laci) * 172).toFixed(1)} 0)`}>
        <rect x={190} y={20} width={170} height={TINGGI - 20} className="fill-popup" />
        <rect x={190} y={20} width={170} height={30} fill={HIJAU} />
        <text x={202} y={39} fontSize={11} fontWeight={700} fill="#fff">
          Menu
        </text>
        {MENU.map((nama, i) => (
          <g key={nama}>
            {i === dipilih && <rect x={195} y={57 + i * 28} width={160} height={24} rx={6} className="fill-utama/25" />}
            <Teks x={204} y={73 + i * 28} besar={10.5} tebal={i === 3} warna={i === 3 ? "fill-tinta" : "fill-redup"}>
              {nama}
            </Teks>
          </g>
        ))}
      </g>
      <Kursor t={t} klik={[1400, 3300]} jalur={[[300, 200, 220], [1200, 334, 36], [1900, 334, 36], [3000, 300, 156], [3700, 300, 156], [4300, 170, 230]]} />
    </>
  );
}

/** Buktinya foto cover buku yang akan diserahkan; harus JPG atau PNG. */
const BERKAS_BUKTI: [string, string][] = [
  ["Cover Buku.jpg", "1,4 MB"],
  ["Lembar Pengesahan.pdf", "1,1 MB"],
  ["KTP.pdf", "1,2 MB"],
];

function IsiFormulir({ t }: { t: number }) {
  const [buku, hp, alamat] = [maju(t, 800, 800), maju(t, 2100, 600), maju(t, 3200, 800)];
  const unggah = maju(t, 6500, 600);
  const dikirim = t > 8100;
  return (
    <>
      <Teks x={16} y={42} besar={13} tebal>
        Pengajuan Surat Bebas Perpustakaan
      </Teks>
      <Isian x={16} y={64} lebar={158} label="Nama Lengkap" terkunci isi={[CONTOH.nama]} />
      <Isian x={186} y={64} lebar={158} label="NIM" terkunci isi={[CONTOH.nim]} />
      <Isian x={16} y={112} lebar={158} label="Judul Buku" aktif={sedang(buku)} isi={[ketik("Judul Buku Contoh", buku)]} />
      <Isian x={186} y={112} lebar={158} label="Nomor HP" aktif={sedang(hp)} isi={[ketik("0812 0000 0000", hp)]} />
      <Isian x={16} y={160} lebar={158} tinggi={42} label="Alamat" aktif={sedang(alamat)} isi={[ketik(ALAMAT, alamat)]} />
      <Teks x={186} y={160} tebal>
        Bukti / File Pendukung
      </Teks>
      <rect x={186} y={166} width={158} height={42} rx={7} strokeWidth={1.3} strokeDasharray={unggah > 0 ? undefined : "4 3"} className="fill-latar stroke-garis-tegas" />
      {unggah > 0 ? (
        <>
          <rect x={194} y={170.5} width={22} height={30} rx={2} className="fill-utama" />
          <path d="M198 170.5v30" stroke="#fff" strokeWidth={1.2} opacity={0.6} />
          <path d="M202 177.5h10M202 181.5h7" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
          <Teks x={224} y={189} besar={10} tebal>
            {BERKAS_BUKTI[0][0]}
          </Teks>
          <rect x={186} y={204.5} width={158 * unggah} height={3.5} rx={1.75} className="fill-utama" />
          <Centang x={332} y={187} n={maju(t, 7100, 200)} />
        </>
      ) : (
        <>
          <Teks x={265} y={184} tebal tengah warna="fill-tautan">
            Klik untuk upload
          </Teks>
          <Teks x={265} y={199} besar={9.6} tengah warna="fill-redup">
            JPG atau PNG (maks. 5 MB)
          </Teks>
        </>
      )}
      <Tombol x={186} y={220} lebar={158} tekan={dikirim}>
        {dikirim ? "Terkirim" : "Kirim Pengajuan"}
      </Tombol>
      <PilihBerkas x={64} y={72} berkas={BERKAS_BUKTI} dipilih={t > 5700} tampak={maju(t, 4900, 200) - maju(t, 6300, 200)} />
      <Kursor
        t={t}
        klik={[700, 2000, 3100, 4800, 6150, 8100]}
        jalur={[[0, 330, 246], [600, 150, 134], [1650, 150, 134], [1900, 320, 134], [2700, 320, 134], [3000, 150, 190], [4100, 150, 190], [4600, 290, 194], [5000, 290, 194], [5900, 196, 114], [6350, 196, 114], [7000, 330, 240], [7300, 330, 240], [7900, 300, 238]]}
      />
    </>
  );
}

/** Satu baris di Riwayat Pengajuan. Tombol lihat dan unduhnya baru ada setelah disetujui. */
function BarisRiwayat({ selesai, tekanLihat = false }: { selesai: number; tekanLihat?: boolean }) {
  return (
    <>
      <Teks x={16} y={44} besar={14} tebal>
        Riwayat Pengajuan
      </Teks>
      <rect x={16} y={58} width={328} height={66} rx={10} className="fill-kartu stroke-garis" />
      <circle cx={42} cy={91} r={15} className="fill-kunci" />
      <path d="M36.5 83h7.5l4 4v12h-11.5ZM40 91h5M40 95h5" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="stroke-tinta" />
      <Teks x={66} y={88} besar={11} tebal>
        Bebas Perpustakaan
      </Teks>
      <Teks x={66} y={103} besar={9.8} warna="fill-redup">
        Lihat Bukti Upload
      </Teks>
      {selesai < 1 && (
        <g opacity={1 - selesai}>
          <rect x={258} y={80} width={74} height={22} rx={11} className="fill-kunci" />
          <Teks x={295} y={94.5} besar={10} tebal tengah>
            PENDING
          </Teks>
        </g>
      )}
      <g opacity={selesai}>
        <rect x={196} y={80} width={70} height={22} rx={11} className="fill-utama/30" />
        <Teks x={231} y={94.5} besar={10} tebal tengah>
          SELESAI
        </Teks>
        <rect x={274} y={79} width={26} height={24} rx={6} fill={tekanLihat ? HIJAU : undefined} className={tekanLihat ? undefined : "fill-kunci"} />
        <path
          d="M279 91q8-9 16 0q-8 9-16 0M285 91a2 2 0 1 0 4 0a2 2 0 1 0-4 0"
          fill="none"
          strokeWidth={1.4}
          strokeLinejoin="round"
          stroke={tekanLihat ? "#fff" : undefined}
          className={tekanLihat ? undefined : "stroke-tinta"}
        />
        <rect x={306} y={79} width={26} height={24} rx={6} className="fill-kunci" />
        <path d="M319 84.5v8m-3.5-3.2 3.5 3.5 3.5-3.5M313 95.5v2h12v-2" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="stroke-tinta" />
      </g>
    </>
  );
}

const DISETUJUI = 3600;

function TungguStatus({ t }: { t: number }) {
  const selesai = maju(t, DISETUJUI, 350);
  const panah = maju(t, 1500, DISETUJUI - 1500);
  return (
    <>
      <BarisRiwayat selesai={selesai} />
      <KartuStatus x={16} aktif={t < DISETUJUI} judul="Pending" isi={["Sudah diajukan,", "menunggu disetujui", "perpustakaan."]}>
        <IkonJam x={34} y={170} />
      </KartuStatus>
      <path d="M170 194h20" strokeWidth={2.6} strokeLinecap="round" className="stroke-kunci" />
      <path d={`M170 194h${(20 * panah).toFixed(1)}`} strokeWidth={2.6} strokeLinecap="round" className="stroke-utama" />
      <KartuStatus x={196} aktif={t >= DISETUJUI} judul="Selesai" isi={["Sudah disetujui.", "Suratnya bisa dilihat", "dan diunduh."]}>
        <Centang x={214} y={170} r={6.5} />
      </KartuStatus>
      <Kursor t={t} jalur={[[400, 330, 246], [1200, 300, 112], [3900, 300, 112], [4700, 236, 118]]} />
    </>
  );
}

const ISI_SURAT = [
  ["Nama", CONTOH.nama],
  ["NIM", CONTOH.nim],
  ["Alamat", ALAMAT],
];
const SYARAT = ["Pinjaman buku sudah kembali", "Denda sudah lunas (jika ada)", "Bukti donasi buku", "Lembar pengesahan hasil"];

function LihatSurat({ t }: { t: number }) {
  const surat = halus(maju(t, 1300, 450));
  const diunduh = maju(t, 4500, 300);
  return (
    <>
      <BarisRiwayat selesai={1} tekanLihat={t > 1100} />
      {surat > 0 && (
        <g opacity={surat} transform={`translate(0 ${((1 - surat) * 24).toFixed(1)})`}>
          <rect y={20} width={360} height={TINGGI - 20} fill="#0c0f13" opacity={0.5} />
          <rect x={48} y={25} width={264} height={233} rx={10} className="fill-popup stroke-garis-tegas" />
          <Teks x={60} y={43} besar={11} tebal>
            Preview Surat Balasan
          </Teks>
          <rect x={diunduh > 0 ? 224 : 278} y={29} width={diunduh > 0 ? 80 : 26} height={21} rx={6} className="fill-kunci" />
          {diunduh > 0 ? (
            <g opacity={diunduh}>
              <Centang x={235} y={39.5} r={5.5} />
              <Teks x={245} y={43} besar={10} tebal>
                Terunduh
              </Teks>
            </g>
          ) : (
            <path d="M291 33v7m-3-2.8 3 3 3-3M285.5 43v2h11v-2" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="stroke-tinta" />
          )}
          <rect x={66} y={55} width={228} height={197} rx={2} fill="#fff" stroke="#7d8896" />
          <g fill="#0a0a0a">
            <text x={180} y={71} fontSize={9.8} fontWeight={700} textAnchor="middle">
              SURAT KETERANGAN BEBAS PUSTAKA
            </text>
            <path d="M78 78h204" stroke="#0a0a0a" />
            {ISI_SURAT.map(([label, isi], i) => (
              <text key={label} y={93 + i * 13} fontSize={9.4}>
                <tspan x={80}>{label}</tspan>
                <tspan x={116} fontWeight={700}>
                  : {isi}
                </tspan>
              </text>
            ))}
            <text x={80} y={137} fontSize={9.4} fontWeight={700}>
              Syarat yang dicentang:
            </text>
            {SYARAT.map((syarat, i) => (
              <g key={syarat}>
                <text x={80} y={151 + i * 13} fontSize={9.4}>
                  {i + 1}. {syarat}
                </text>
                <rect x={264} y={143 + i * 13} width={13} height={9} fill="none" stroke="#2f8f3a" />
              </g>
            ))}
            {[
              ["Penyumbang", 116],
              ["Penerima", 244],
            ].map(([peran, x]) => (
              <g key={peran}>
                <text x={x} y={210} fontSize={9.4} textAnchor="middle">
                  {peran}
                </text>
                <path d={`M${Number(x) - 32} 242h64`} stroke="#0a0a0a" strokeWidth={0.8} />
              </g>
            ))}
          </g>
        </g>
      )}
      <Kursor t={t} klik={[1100, 4400]} jalur={[[200, 236, 118], [900, 286, 93], [1700, 286, 93], [2400, 306, 200], [3500, 306, 200], [4200, 290, 42], [4900, 290, 42], [5600, 326, 120]]} />
    </>
  );
}

export const ADEGAN_PUSTAKA_JTIK: Adegan[] = [
  {
    judul: "Daftar akun Pustaka JTIK",
    keterangan: "Tekan Login, lalu Daftar Akun Baru. Kalau NIM-mu sudah terdaftar, langsung ke langkah 2.",
    lama: 7400,
    Gambar: Daftar,
  },
  {
    judul: "Masuk ke akunmu",
    keterangan: "Pakai NIM dan kata sandi. Kalau situsnya meminta kata sandi diganti, ganti dulu.",
    lama: 4600,
    Gambar: Masuk,
  },
  {
    judul: "Buka Surat Bebas Perpustakaan",
    keterangan: "Tekan ikon garis tiga di kanan atas, lalu pilih menunya.",
    lama: 4800,
    Gambar: BukaMenu,
  },
  {
    judul: "Isi formulir dan unggah foto cover",
    keterangan: "Buktinya foto cover buku yang akan kamu serahkan ke perpustakaan JTIK. Harus JPG atau PNG, maksimal 5 MB.",
    lama: 9200,
    Gambar: IsiFormulir,
  },
  {
    judul: "Tunggu sampai statusnya Selesai",
    keterangan: "Setelah diajukan statusnya Pending. Kalau sudah disetujui, statusnya berubah menjadi Selesai.",
    lama: 6200,
    Gambar: TungguStatus,
  },
  {
    judul: "Lihat dan unduh suratnya",
    keterangan: "Tekan ikon mata, lalu unduh dan cetak. Bawa surat dan bukunya ke perpustakaan JTIK.",
    lama: 6600,
    Gambar: LihatSurat,
  },
];
