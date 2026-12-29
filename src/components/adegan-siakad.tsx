import { Centang, halus, Isian, ketik, KodeQr, Kursor, maju, PilihBerkas, Teks, TINGGI, Tombol, type Adegan } from "./adegan-bagian";

/** Tiruan SIAKAD untuk peragaan permohonan surat tugas akhir. Semua datanya contoh. */
const JudulHalaman = () => (
  <Teks x={16} y={42} besar={13} tebal>
    Permohonan Surat Tugas Akhir
  </Teks>
);

function Masuk({ t }: { t: number }) {
  const berhasil = maju(t, 2500, 300);
  return (
    <>
      <rect x={60} y={44} width={240} height={176} rx={14} className="fill-kartu stroke-garis" />
      <Teks x={180} y={78} besar={16} tebal tengah>
        Masuk ke SIAKAD
      </Teks>
      <Teks x={180} y={96} tengah warna="fill-redup">
        Pakai email yang terdaftar di SIA
      </Teks>
      <rect x={82} y={118} width={196} height={34} rx={9} strokeWidth={1.2} className={t > 1700 ? "fill-utama/25 stroke-tautan" : "fill-latar stroke-garis-tegas"} />
      <Teks x={180} y={139} besar={12} tebal tengah>
        Masuk dengan Google
      </Teks>
      <g opacity={berhasil}>
        <Centang x={130} y={185} n={berhasil} r={7} />
        <Teks x={142} y={189} besar={11.5} tebal>
          Berhasil masuk
        </Teks>
      </g>
      <Kursor t={t} klik={[1700]} jalur={[[400, 310, 236], [1500, 214, 142], [2600, 214, 142], [3400, 262, 204]]} />
    </>
  );
}

const MENU = ["Profil Saya", "Nilai Saya", "Berkas KTM Saya", "Permohonan Cuti Saya", "Permohonan Surat Tugas Akhir", "Isi Evaluasi Dosen"];
const MENU_DIPILIH = 4;

function BukaMenu({ t }: { t: number }) {
  const layanan = t > 1500;
  const dipilih = t > 3100;
  const muncul = maju(t, 1550, 300);
  return (
    <>
      {/* Menu samping SIAKAD berwarna gelap di kedua tema. */}
      <rect y={20} width={78} height={TINGGI - 20} fill="#1a1d2b" />
      {["Utama", "Layanan Saya", "Pembayaran"].map((nama, i) => {
        const aktif = layanan ? i === 1 : i === 0;
        return (
          <g key={nama}>
            <rect x={5} y={32 + i * 44} width={68} height={36} rx={7} fill={aktif ? "#1f6fa8" : "transparent"} />
            <text x={39} y={54 + i * 44} fontSize={9} fontWeight={700} textAnchor="middle" fill={aktif ? "#fff" : "#a9b0c2"}>
              {nama}
            </text>
          </g>
        );
      })}
      <g opacity={muncul}>
        <rect x={78} y={20} width={186} height={TINGGI - 20} fill="#23273a" />
        <text x={92} y={46} fontSize={12} fontWeight={700} fill="#fff">
          Layanan Saya
        </text>
        {MENU.map((nama, i) => (
          <g key={nama}>
            {i === MENU_DIPILIH && dipilih && <rect x={84} y={60 + i * 28} width={174} height={24} rx={6} fill="#1f6fa8" />}
            <text x={92} y={76 + i * 28} fontSize={10.5} fontWeight={i === MENU_DIPILIH ? 700 : 500} fill={i === MENU_DIPILIH ? "#fff" : "#a9b0c2"}>
              {nama}
            </text>
          </g>
        ))}
      </g>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={278} y={40 + i * 58} width={68} height={46} rx={8} className="fill-kunci" opacity={dipilih ? 0.4 : 1} />
      ))}
      <Kursor t={t} klik={[1500, 3100]} jalur={[[300, 300, 214], [1300, 52, 100], [1900, 52, 100], [2900, 206, 186]]} />
    </>
  );
}

const JUDUL_CONTOH = ["Sistem Informasi Pengelolaan Berkas", "Skripsi Berbasis Web"];

function IsiData({ t }: { t: number }) {
  const [j1, j2, tahun, hp, email, alamat] = [
    maju(t, 700, 900),
    maju(t, 1600, 600),
    maju(t, 2700, 300),
    maju(t, 3500, 500),
    maju(t, 4500, 700),
    maju(t, 5700, 800),
  ];
  const sedang = (n: number) => n > 0 && n < 1;
  return (
    <>
      <JudulHalaman />
      <Isian x={16} y={64} lebar={252} tinggi={38} label="Judul Tugas Akhir" aktif={sedang(j1) || sedang(j2)} isi={[ketik(JUDUL_CONTOH[0], j1), ketik(JUDUL_CONTOH[1], j2)]} />
      <Isian x={280} y={64} lebar={64} tinggi={38} label="Tahun" aktif={sedang(tahun)} isi={[ketik("2027", tahun)]} />
      <Isian x={16} y={126} lebar={158} label="Nomor HP" aktif={sedang(hp)} isi={[ketik("0812 0000 0000", hp)]} />
      <Isian x={186} y={126} lebar={158} label="Email" aktif={sedang(email)} isi={[ketik("nama@gmail.com", email)]} />
      <Isian x={16} y={176} lebar={328} tinggi={38} label="Alamat" aktif={sedang(alamat)} isi={[ketik("Jalan Daeng Tata Raya, Makassar", alamat)]} />
      <Kursor
        t={t}
        klik={[600, 2600, 3400, 4400, 5600]}
        jalur={[
          [0, 320, 236],
          [500, 246, 96],
          [2200, 246, 96],
          [2500, 326, 96],
          [3000, 326, 96],
          [3300, 140, 148],
          [4000, 140, 148],
          [4300, 316, 148],
          [5200, 316, 148],
          [5500, 300, 204],
        ]}
      />
    </>
  );
}

const BERKAS = [
  ["KTP", "KTP.pdf"],
  ["Ijazah SMA", "Ijazah SMA.pdf"],
  ["Transkrip Nilai", "Transkrip.pdf"],
  ["Bukti UKT / Suket Beasiswa", "Bukti UKT.pdf"],
  ["Bebas Perpustakaan Fakultas", "Bebas Fakultas.pdf"],
  ["Bebas Perpustakaan Universitas", "Bebas Universitas.pdf"],
  ["Akta Kelahiran", "Akta.pdf"],
];
const BERKAS_PEMILIH: [string, string][] = [
  ["KTP.pdf", "1,2 MB"],
  ["Ijazah SMA.pdf", "2,4 MB"],
  ["Transkrip.pdf", "0,9 MB"],
];
/** Berkas pertama diperagakan lengkap; sisanya menyusul satu per satu. */
const mulaiUnggah = (i: number) => (i === 0 ? 2900 : 3700 + (i - 1) * 750);

function UnggahBerkas({ t }: { t: number }) {
  const pemilih = maju(t, 1050, 200) - maju(t, 2650, 200);
  const jumlah = BERKAS.filter((_, i) => t >= mulaiUnggah(i) + 550).length;
  return (
    <>
      <Teks x={16} y={41} besar={13} tebal>
        Dokumen Persyaratan
      </Teks>
      <text x={344} y={41} fontSize={11} fontWeight={700} textAnchor="end" className="fill-tautan">
        {jumlah} dari {BERKAS.length} berkas
      </text>
      {BERKAS.map(([label, nama], i) => {
        const x = i % 2 ? 186 : 16;
        const y = 60 + Math.floor(i / 2) * 51;
        const n = maju(t, mulaiUnggah(i), 550);
        return (
          <g key={label}>
            <Teks x={x} y={y} besar={9.4} tebal>
              {label} <tspan className="fill-galat">*</tspan>
            </Teks>
            <rect x={x} y={y + 6} width={158} height={27} rx={6} className="fill-latar stroke-garis" />
            {n === 0 ? (
              <>
                <path d={`M${x + 6} ${y + 6}h60v27h-60a6 6 0 0 1-6-6v-15a6 6 0 0 1 6-6`} className="fill-kunci" />
                <Teks x={x + 6} y={y + 23} besar={9.8} tebal>
                  Choose File
                </Teks>
                <Teks x={x + 73} y={y + 23} besar={9.8} warna="fill-redup">
                  No file chosen
                </Teks>
              </>
            ) : (
              <>
                <rect x={x} y={y + 29.5} width={158 * n} height={3.5} rx={1.75} className="fill-utama" />
                <Teks x={x + 8} y={y + 22} tebal>
                  {nama}
                </Teks>
                {n === 1 && <Centang x={x + 146} y={y + 18} n={maju(t, mulaiUnggah(i) + 550, 200)} />}
              </>
            )}
          </g>
        );
      })}
      <PilihBerkas x={74} y={96} berkas={BERKAS_PEMILIH} dipilih={t > 1900} tampak={pemilih} />
      <Kursor t={t} klik={[950, 2450]} jalur={[[200, 300, 236], [800, 52, 82], [1300, 52, 82], [2200, 176, 138], [2700, 176, 138], [3500, 330, 240]]} />
    </>
  );
}

const KOTAK = { x: 16, y: 72, lebar: 328, tinggi: 128 };
const [MULAI_TTD, LAMA_TTD] = [1000, 3000];
const JUMLAH_TITIK = 160;

/** Goresan melingkar ke kanan, lalu garis bawah ke kiri. */
const GORESAN = Array.from({ length: JUMLAH_TITIK + 1 }, (_, i): [number, number] => {
  const n = i / JUMLAH_TITIK;
  if (n < 0.8) {
    const s = n / 0.8;
    const besar = 34 - 20 * s;
    return [92 + 150 * s + 16 * Math.sin(s * 34), 132 - besar * Math.cos(s * 34) * (0.55 + 0.45 * Math.cos(s * 9))];
  }
  const s = halus((n - 0.8) / 0.2);
  const [x0, y0] = [92 + 150 + 16 * Math.sin(34), 132 - 14 * Math.cos(34) * (0.55 + 0.45 * Math.cos(9))];
  return [x0 + 26 * Math.sin(s * Math.PI) - 150 * s, y0 + (170 - y0) * Math.min(s * 1.6, 1) - 5 * Math.sin(s * Math.PI * 2)];
});

function TandaTangan({ t }: { t: number }) {
  const n = maju(t, MULAI_TTD, LAMA_TTD);
  const sampai = Math.round(n * JUMLAH_TITIK);
  const [x, y] = GORESAN[sampai];
  const terekam = maju(t, MULAI_TTD + LAMA_TTD + 500, 300);
  return (
    <>
      <Teks x={16} y={42} besar={13} tebal>
        Tanda Tangan Pemohon
      </Teks>
      <Teks x={16} y={59} warna="fill-redup">
        Pakai tetikus, atau jari di layar sentuh
      </Teks>
      {/* Kotaknya putih di kedua tema, seperti kertas. */}
      <rect x={KOTAK.x} y={KOTAK.y} width={KOTAK.lebar} height={KOTAK.tinggi} rx={8} fill="#fff" strokeWidth={1.4} strokeDasharray="5 4" className="stroke-garis-tegas" />
      {sampai > 0 && (
        <polyline
          points={GORESAN.slice(0, sampai + 1).map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}
          fill="none"
          stroke="#1f3fb0"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <g opacity={terekam}>
        <Centang x={24} y={222} n={terekam} r={7} />
        <Teks x={37} y={226} besar={11.5} tebal>
          Terekam
        </Teks>
        <Teks x={16} y={246} warna="fill-redup">
          Tidak dicetak. Di surat hanya tampil QR.
        </Teks>
      </g>
      {n > 0 && n < 1 ? (
        <Kursor t={0} jalur={[[1, x, y]]} />
      ) : (
        <Kursor
          t={t}
          jalur={[
            [0, 320, 236],
            [MULAI_TTD, ...GORESAN[0]],
            [MULAI_TTD + LAMA_TTD, ...GORESAN[JUMLAH_TITIK]],
            [MULAI_TTD + LAMA_TTD + 700, 300, 226],
          ]}
        />
      )}
    </>
  );
}

const STATUS = ["Diajukan", "Loket Registrasi", "Loket Evaluasi", "Surat Terbit"];
const [MULAI_STATUS, JARAK_STATUS] = [1700, 1000];
const TERBIT = MULAI_STATUS + 3 * JARAK_STATUS;

function Ajukan({ t }: { t: number }) {
  const diajukan = t > 1100;
  const garis = maju(t, MULAI_STATUS, 3 * JARAK_STATUS);
  const kartu = maju(t, TERBIT + 300, 300);
  const surat = halus(maju(t, TERBIT + 2100, 500));
  const letak = (i: number) => 52 + i * 85;
  return (
    <>
      <JudulHalaman />
      <Tombol x={16} y={56} lebar={92} tekan={diajukan}>
        {diajukan ? "Diajukan" : "Ajukan"}
      </Tombol>
      <Teks x={118} y={73} warna="fill-redup">
        Hanya bisa diajukan satu kali
      </Teks>
      <g opacity={maju(t, 1300, 300)}>
        <rect x={16} y={96} width={328} height={68} rx={10} className="fill-kartu stroke-garis" />
        <path d={`M${letak(0)} 120H${letak(3)}`} strokeWidth={3} className="stroke-kunci" />
        <path d={`M${letak(0)} 120H${letak(0) + (letak(3) - letak(0)) * garis}`} strokeWidth={3} className="stroke-utama" />
        {STATUS.map((nama, i) => (
          <g key={nama}>
            <circle cx={letak(i)} cy={120} r={9} className="fill-kunci" />
            <Centang x={letak(i)} y={120} r={9} n={maju(t, MULAI_STATUS + i * JARAK_STATUS - 100, 250)} />
            <Teks x={letak(i)} y={148} besar={9.6} tebal tengah>
              {nama}
            </Teks>
          </g>
        ))}
      </g>
      <g opacity={kartu}>
        <rect x={16} y={176} width={328} height={64} rx={10} className="fill-kartu stroke-garis" />
        <Teks x={28} y={203} besar={11} tebal>
          Surat Permohonan
        </Teks>
        <Teks x={28} y={219} besar={11} tebal>
          Ujian Tugas Akhir
        </Teks>
        <Tombol x={240} y={195} lebar={92} tekan={t > TERBIT + 1900}>
          Buka Surat
        </Tombol>
      </g>
      {surat > 0 && (
        <g opacity={surat} transform={`translate(0 ${((1 - surat) * 26).toFixed(1)})`}>
          <rect x={112} y={34} width={136} height={192} rx={3} fill="#fff" stroke="#7d8896" />
          <text x={180} y={56} fontSize={9.5} fontWeight={700} textAnchor="middle" fill="#0a0a0a">
            Surat Permohonan
          </text>
          <text x={180} y={68} fontSize={9.5} fontWeight={700} textAnchor="middle" fill="#0a0a0a">
            Ujian Tugas Akhir
          </text>
          {[84, 94, 104, 114, 130, 140, 150].map((y, i) => (
            <rect key={y} x={126} y={y} width={i % 3 === 2 ? 66 : 108} height={3.6} rx={1.8} fill="#d3d9e0" />
          ))}
          <KodeQr x={196} y={172} besar={37.8} />
        </g>
      )}
      <Kursor
        t={t}
        klik={[1100, TERBIT + 1900]}
        jalur={[[100, 300, 232], [900, 74, 74], [1500, 74, 74], [2300, 300, 88], [TERBIT + 700, 300, 88], [TERBIT + 1700, 300, 212], [TERBIT + 2400, 300, 212], [TERBIT + 3000, 326, 236]]}
      />
    </>
  );
}

export const ADEGAN_SIAKAD: Adegan[] = [
  {
    judul: "Masuk dengan Google",
    keterangan: "Buka siakad.unm.ac.id, tekan Masuk ke SIAKAD, lalu pilih akun Google yang terdaftar di SIA.",
    lama: 4200,
    Gambar: Masuk,
  },
  {
    judul: "Buka Permohonan Surat Tugas Akhir",
    keterangan: "Menunya ada di Layanan Saya.",
    lama: 4600,
    Gambar: BukaMenu,
  },
  {
    judul: "Isi data permohonan",
    keterangan: "Tulis judul tugas akhir, tahun, nomor HP, email, dan alamat.",
    lama: 7600,
    Gambar: IsiData,
  },
  {
    judul: "Unggah 7 berkas",
    keterangan: "Semuanya wajib: JPG, PNG, GIF, atau PDF, maksimal 4 MB. Transkripnya dari operator prodi (Sitrans).",
    lama: 9800,
    Gambar: UnggahBerkas,
  },
  {
    judul: "Tanda tangan di kotaknya",
    keterangan: "Pakai tetikus, atau jari di layar sentuh. Tanda tangannya tidak dicetak; di surat hanya tampil QR.",
    lama: 6800,
    Gambar: TandaTangan,
  },
  {
    judul: "Ajukan, lalu tunggu surat terbit",
    keterangan: "Periksa lagi sebelum mengajukan, karena hanya bisa satu kali. Setelah Surat Terbit, tekan Buka Surat dan cetak 3 rangkap.",
    lama: 8600,
    Gambar: Ajukan,
  },
];
