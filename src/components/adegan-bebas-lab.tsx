import { CONTOH } from "@/lib/contoh";
import { Captcha, Centang, halus, Isian, ketik, KodeQr, Kursor, maju, Teks, TINGGI, Tombol, type Adegan } from "./adegan-bagian";

/** Tiruan SIM Lab JTIK untuk peragaan surat bebas laboratorium. Semua datanya contoh. */
const EMAIL = "nama@gmail.com";
const ALAMAT = "Jalan Daeng Tata Raya";
const KONTAK = "0812 0000 0000";
const SANDI = "••••••••";

const sedang = (n: number) => n > 0 && n < 1;

const PRODI_SITUS = ["Pendidikan Teknik Informatika dan Komputer", "Teknik Komputer"];

function Daftar({ t }: { t: number }) {
  const [nim, nama, email, sandi, ulangi, kode] = [
    maju(t, 700, 700),
    maju(t, 1700, 700),
    maju(t, 2700, 600),
    maju(t, 5100, 600),
    maju(t, 6000, 500),
    maju(t, 6900, 400),
  ];
  const daftarProdi = t > 3700 && t < 4600;
  return (
    <>
      <Teks x={16} y={42} besar={14} tebal>
        Registration.
      </Teks>
      <Isian x={16} y={62} lebar={158} label="NIM" aktif={sedang(nim)} isi={[ketik(CONTOH.nim, nim)]} />
      <Isian x={186} y={62} lebar={158} label="Nama Lengkap" aktif={sedang(nama)} isi={[ketik(CONTOH.nama, nama)]} />
      <Isian x={16} y={110} lebar={158} label="Email yang aktif" aktif={sedang(email)} isi={[ketik(EMAIL, email)]} />
      <Isian x={186} y={110} lebar={158} label="Prodi" aktif={daftarProdi} isi={[t > 4600 ? PRODI_SITUS[1] : "Pilih prodi"]} />
      <path d="m328 126 4 4 4-4" fill="none" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="stroke-redup" />
      <Isian x={16} y={158} lebar={158} label="Password" aktif={sedang(sandi)} isi={[ketik(SANDI, sandi)]} />
      <Isian x={186} y={158} lebar={158} label="Konfirmasi Password" aktif={sedang(ulangi)} isi={[ketik(SANDI, ulangi)]} />
      <Captcha x={16} y={204} kode="k7mp" n={kode} />
      <Tombol x={186} y={204} lebar={158} tekan={t > 7900}>
        {t > 7900 ? "Memproses…" : "Registrasi"}
      </Tombol>
      <g opacity={maju(t, 5700, 250)}>
        <Centang x={22} y={247} r={5.5} />
        <Teks x={32} y={250.5} besar={9.6} warna="fill-redup">
          8 karakter, ada angka, huruf kecil, dan huruf besar
        </Teks>
      </g>
      {daftarProdi && (
        <g>
          <rect x={102} y={144} width={242} height={58} rx={8} strokeWidth={1.2} className="fill-popup stroke-garis-tegas" />
          {t > 4150 && <rect x={107} y={174} width={232} height={23} rx={5} className="fill-utama/25" />}
          {PRODI_SITUS.map((prodi, i) => (
            <Teks key={prodi} x={114} y={163 + i * 26} besar={9.8}>
              {prodi}
            </Teks>
          ))}
        </g>
      )}
      <Kursor
        t={t}
        klik={[600, 1600, 2600, 3700, 4550, 5000, 5900, 6800, 7900]}
        jalur={[
          [0, 330, 242],
          [500, 150, 84],
          [1200, 150, 84],
          [1500, 322, 84],
          [2200, 322, 84],
          [2500, 150, 132],
          [3200, 150, 132],
          [3600, 324, 132],
          [3850, 324, 132],
          [4350, 226, 188],
          [4600, 226, 188],
          [4900, 150, 180],
          [5500, 150, 180],
          [5800, 322, 180],
          [6350, 322, 180],
          [6700, 74, 222],
          [7300, 74, 222],
          [7750, 300, 222],
        ]}
      />
    </>
  );
}

const KODE_EMAIL = "482915";

function Verifikasi({ t }: { t: number }) {
  const surel = halus(maju(t, 500, 450));
  const angka = Math.round(KODE_EMAIL.length * maju(t, 2300, 1300));
  const berhasil = maju(t, 4500, 300);
  return (
    <>
      <g opacity={surel} transform={`translate(${((1 - surel) * -18).toFixed(1)} 0)`}>
        <rect x={16} y={36} width={150} height={150} rx={10} className="fill-kartu stroke-garis-tegas" />
        <path d="M28 52h18v13H28Zm0 1 9 7 9-7" fill="none" strokeWidth={1.4} strokeLinejoin="round" className="stroke-tautan" />
        <Teks x={53} y={62} tebal>
          Email dari SIM Lab
        </Teks>
        <Teks x={91} y={92} besar={10} tengah warna="fill-redup">
          Masukkan kode berikut:
        </Teks>
        <text x={92.5} y={128} fontSize={22} fontWeight={800} letterSpacing={3} textAnchor="middle" className="fill-tautan">
          {KODE_EMAIL}
        </text>
        <Teks x={91} y={156} besar={9.8} tengah warna="fill-redup">
          Berlaku selama 10 menit
        </Teks>
        <Teks x={91} y={170} besar={9.8} tengah warna="fill-redup">
          Jangan bagikan ke siapa pun
        </Teks>
      </g>
      <Teks x={186} y={50} besar={14} tebal>
        Verifikasi Email.
      </Teks>
      <Teks x={186} y={67} besar={10} warna="fill-redup">
        Kode 6 digit dikirim ke emailmu
      </Teks>
      {[...KODE_EMAIL].map((a, i) => (
        <g key={i}>
          <rect
            x={186 + i * 27}
            y={82}
            width={23}
            height={32}
            rx={6}
            strokeWidth={i === angka && t > 2200 ? 1.8 : 1}
            className={`fill-latar ${i === angka && t > 2200 ? "stroke-tautan" : "stroke-garis-tegas"}`}
          />
          {i < angka && (
            <Teks x={197.5 + i * 27} y={104} besar={15} tebal tengah>
              {a}
            </Teks>
          )}
        </g>
      ))}
      <Tombol x={186} y={130} lebar={158} tekan={t > 4300}>
        Verifikasi Email
      </Tombol>
      <g opacity={berhasil}>
        <rect x={16} y={202} width={328} height={38} rx={10} className="fill-utama/20" />
        <Centang x={36} y={221} n={berhasil} r={8} />
        <Teks x={52} y={225} besar={11.5} tebal>
          Email berhasil diverifikasi
        </Teks>
      </g>
      <Kursor
        t={t}
        klik={[2150, 4300]}
        jalur={[[600, 330, 236], [1300, 128, 132], [1600, 128, 132], [2050, 200, 104], [3700, 200, 104], [4150, 300, 148], [4700, 300, 148], [5400, 326, 190]]}
      />
    </>
  );
}

function Masuk({ t }: { t: number }) {
  const [nim, sandi, kode] = [maju(t, 700, 700), maju(t, 1800, 600), maju(t, 2800, 400)];
  const berhasil = maju(t, 4100, 300);
  return (
    <>
      <rect x={82} y={30} width={196} height={222} rx={14} className="fill-kartu stroke-garis" />
      <Teks x={98} y={56} besar={16} tebal>
        Log in.
      </Teks>
      <Isian x={98} y={78} lebar={164} label="NIM / Email" aktif={sedang(nim)} isi={[ketik(CONTOH.nim, nim)]} />
      <Isian x={98} y={126} lebar={164} label="Password" aktif={sedang(sandi)} isi={[ketik(SANDI, sandi)]} />
      <Captcha x={98} y={168} lebar={164} kode="w3hf" n={kode} />
      {berhasil > 0 ? (
        <g opacity={berhasil}>
          <Centang x={136} y={222} n={berhasil} r={7} />
          <Teks x={149} y={226} besar={11.5} tebal>
            Berhasil masuk
          </Teks>
        </g>
      ) : (
        <Tombol x={98} y={208} lebar={164} tekan={t > 3700}>
          {t > 3700 ? "Memproses…" : "Log in"}
        </Tombol>
      )}
      <Kursor
        t={t}
        klik={[600, 1700, 2700, 3700]}
        jalur={[[0, 330, 236], [500, 238, 100], [1300, 238, 100], [1600, 238, 148], [2300, 238, 148], [2600, 154, 186], [3150, 154, 186], [3550, 240, 226], [4000, 240, 226], [4600, 300, 238]]}
      />
    </>
  );
}

const MENU = ["Dashboard", "Ajukan Peminjaman", "Riwayat Peminjaman", "Bebas Lab", "Usulan Barang", "Feedback", "Profil"];

/** Menu samping SIM Lab berwarna gelap di kedua tema. */
const MenuSamping = ({ dipilih }: { dipilih: number }) => (
  <>
    <rect y={20} width={114} height={TINGGI - 20} fill="#1f3350" />
    <text x={12} y={43} fontSize={12} fontWeight={800} fill="#fff">
      SIM-Lab JTIK
    </text>
    {MENU.map((nama, i) => (
      <g key={nama}>
        {i === dipilih && <rect x={6} y={56 + i * 26} width={102} height={22} rx={6} fill="#1f6fa8" />}
        <text x={12} y={70.5 + i * 26} fontSize={9.6} fontWeight={i === dipilih ? 700 : 500} fill={i === dipilih ? "#fff" : "#c3cede"}>
          {nama}
        </text>
      </g>
    ))}
  </>
);

/** Titik tengah isi halaman, di kanan menu samping. */
const TENGAH = 237;

function CekPinjaman({ t }: { t: number }) {
  const dibuka = t > 1300;
  const memeriksa = t > 2900 && t < 4500;
  const bersih = maju(t, 4500, 300);
  const [judul, isi] =
    bersih > 0
      ? ["Peminjaman anda bersih", ["Kamu bisa lanjut membuat", "dokumen bebas lab."]]
      : memeriksa
        ? ["Memeriksa…", ["Tunggu sebentar.", "Jangan muat ulang halaman."]]
        : ["Periksa status pinjamanmu", ["Pastikan tidak ada pinjaman", "yang belum selesai."]];
  return (
    <>
      <MenuSamping dipilih={dibuka ? 3 : 0} />
      {!dibuka && (
        <>
          <Teks x={TENGAH} y={112} besar={14} tebal tengah>
            Selamat datang!
          </Teks>
          <Teks x={TENGAH} y={130} tengah warna="fill-redup">
            Buka menu Bebas Lab
          </Teks>
        </>
      )}
      {dibuka && (
        <g opacity={maju(t, 1300, 250)}>
          {bersih > 0 ? (
            <Centang x={TENGAH} y={74} n={bersih} r={17} />
          ) : (
            <>
              <circle cx={TENGAH} cy={74} r={17} className="fill-kunci" />
              {memeriksa ? (
                <circle
                  cx={TENGAH}
                  cy={74}
                  r={8}
                  fill="none"
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  strokeDasharray="30 21"
                  transform={`rotate(${Math.round(t * 0.45) % 360} ${TENGAH} 74)`}
                  className="stroke-tautan"
                />
              ) : (
                <path d={`M${TENGAH + 3.5} 77.5l5 5M${TENGAH - 7} 72a6 6 0 1 0 12 0a6 6 0 1 0-12 0`} fill="none" strokeWidth={2} strokeLinecap="round" className="stroke-redup" />
              )}
            </>
          )}
          <Teks x={TENGAH} y={120} besar={14} tebal tengah>
            {judul}
          </Teks>
          {isi.map((baris, i) => (
            <Teks key={baris} x={TENGAH} y={139 + i * 14} tengah warna="fill-redup">
              {baris}
            </Teks>
          ))}
          {bersih > 0 ? (
            <Tombol x={TENGAH - 70} y={172} lebar={140} tekan={t > 6200}>
              Generate
            </Tombol>
          ) : (
            !memeriksa && (
              <Tombol x={TENGAH - 32} y={172} lebar={64}>
                Cek
              </Tombol>
            )
          )}
        </g>
      )}
      <Kursor
        t={t}
        klik={[1300, 2900, 6200]}
        jalur={[[300, 320, 236], [1100, 66, 146], [1600, 66, 146], [2600, 244, 188], [3200, 244, 188], [3900, 312, 232], [5200, 312, 232], [6000, 262, 188]]}
      />
    </>
  );
}

function IsiAlamat({ t }: { t: number }) {
  const [alamat, kontak] = [maju(t, 1100, 1300), maju(t, 3000, 900)];
  const selesai = t > 5600;
  return (
    <>
      <MenuSamping dipilih={3} />
      <rect y={20} width={360} height={TINGGI - 20} fill="#0c0f13" opacity={0.5} />
      <rect x={56} y={28} width={248} height={226} rx={12} className="fill-popup stroke-garis-tegas" />
      <Teks x={72} y={51} besar={13} tebal>
        Lengkapi Data Kamu
      </Teks>
      <Isian x={72} y={73} lebar={216} label="Alamat" aktif={sedang(alamat)} isi={[ketik(`${ALAMAT}, Makassar`, alamat)]} />
      <Isian x={72} y={121} lebar={216} label="Kontak" aktif={sedang(kontak)} isi={[ketik(KONTAK, kontak)]} />
      <rect x={72} y={162} width={216} height={40} rx={8} strokeWidth={t > 4100 && t < 5400 ? 1.8 : 1} className="fill-utama/20 stroke-tautan" />
      <Teks x={82} y={179} besar={10} tebal>
        Setelah Finalisasi, kamu tidak bisa
      </Teks>
      <Teks x={82} y={193} besar={10} tebal>
        meminjam alat atau bahan lab lagi.
      </Teks>
      <Tombol x={72} y={214} lebar={216} tekan={selesai}>
        {selesai ? "Memproses…" : "Finalisasi"}
      </Tombol>
      <Kursor
        t={t}
        klik={[1000, 2900, 5600]}
        jalur={[[300, 330, 236], [850, 262, 96], [2500, 262, 96], [2800, 262, 144], [3900, 262, 144], [4300, 276, 190], [5000, 276, 190], [5450, 240, 232]]}
      />
    </>
  );
}

const ISI_SURAT = [
  ["Nama", CONTOH.nama],
  ["NIM", CONTOH.nim],
  ["Alamat", ALAMAT],
  ["Kontak", KONTAK],
];

function LihatSurat({ t }: { t: number }) {
  const surat = halus(maju(t, 2300, 500));
  return (
    <>
      <MenuSamping dipilih={3} />
      <Centang x={TENGAH} y={70} n={maju(t, 100, 350)} r={17} />
      <Teks x={TENGAH} y={114} besar={14} tebal tengah>
        Dokumen bebas lab dibuat
      </Teks>
      <rect x={126} y={136} width={222} height={52} rx={10} className="fill-kartu stroke-garis" />
      <Teks x={136} y={159} besar={10} tebal>
        Surat keterangan
      </Teks>
      <Teks x={136} y={173} besar={10} tebal>
        bebas laboratorium
      </Teks>
      <Tombol x={256} y={149} lebar={82} tekan={t > 2100}>
        Lihat Surat
      </Tombol>
      {surat > 0 && (
        <g opacity={surat} transform={`translate(0 ${((1 - surat) * 26).toFixed(1)})`}>
          <rect y={20} width={360} height={TINGGI - 20} fill="#0c0f13" opacity={0.5} />
          <rect x={86} y={27} width={188} height={229} rx={3} fill="#fff" stroke="#7d8896" />
          {[104, 128, 90].map((lebar, i) => (
            <rect key={lebar} x={180 - lebar / 2} y={36 + i * 7} width={lebar} height={3.4} rx={1.7} fill="#c3cbd4" />
          ))}
          <path d="M98 60h164" stroke="#0a0a0a" />
          {["SURAT KETERANGAN", "BEBAS LABORATORIUM"].map((baris, i) => (
            <text key={baris} x={180} y={76 + i * 12} fontSize={9.6} fontWeight={700} textAnchor="middle" fill="#0a0a0a">
              {baris}
            </text>
          ))}
          {ISI_SURAT.map(([label, isi], i) => (
            <text key={label} y={108 + i * 14} fontSize={9.4} fill="#0a0a0a">
              <tspan x={100}>{label}</tspan>
              <tspan x={138} fontWeight={700}>
                : {isi}
              </tspan>
            </text>
          ))}
          {[164, 172, 180].map((y, i) => (
            <rect key={y} x={100} y={y} width={i === 2 ? 96 : 160} height={3.4} rx={1.7} fill="#d3d9e0" />
          ))}
          <text x={200} y={199} fontSize={8.8} fill="#0a0a0a">
            Kepala Lab
          </text>
          <KodeQr x={200} y={205} besar={40} />
        </g>
      )}
      <Kursor t={t} klik={[2100]} jalur={[[700, 330, 236], [1700, 306, 166], [2500, 306, 166], [3300, 320, 240]]} />
    </>
  );
}

export const ADEGAN_BEBAS_LAB: Adegan[] = [
  {
    judul: "Daftar akun SIM Lab",
    keterangan: "Tekan Daftar, lalu isi semuanya. Pakai email yang aktif. Kalau sudah punya akun, langsung ke langkah 3.",
    lama: 8600,
    Gambar: Daftar,
  },
  {
    judul: "Verifikasi email",
    keterangan: "Buka emailmu dan salin kode 6 angka dari SIM Lab. Kodenya berlaku 10 menit.",
    lama: 6200,
    Gambar: Verifikasi,
  },
  {
    judul: "Masuk ke akunmu",
    keterangan: "Pakai NIM dan password. Kalau kode captcha salah, ketik kode baru yang muncul.",
    lama: 5600,
    Gambar: Masuk,
  },
  {
    judul: "Cek pinjaman di Bebas Lab",
    keterangan: "Buka menu Bebas Lab, lalu tekan Cek. Kalau tidak ada pinjaman, tekan Generate.",
    lama: 7000,
    Gambar: CekPinjaman,
  },
  {
    judul: "Isi alamat dan kontak",
    keterangan: "Tekan Finalisasi kalau sudah tidak perlu alat lab, karena setelahnya kamu tidak bisa meminjam lagi.",
    lama: 6400,
    Gambar: IsiAlamat,
  },
  {
    judul: "Lihat dan simpan suratnya",
    keterangan: "Suratnya langsung terbit dengan kode QR. Tekan Lihat Surat, lalu unduh atau cetak.",
    lama: 6000,
    Gambar: LihatSurat,
  },
];
