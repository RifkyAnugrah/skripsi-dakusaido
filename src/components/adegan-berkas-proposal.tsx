import type { ReactNode } from "react";
import { CONTOH } from "@/lib/contoh";
import { PARAF } from "@/lib/tinta";
import { Centang, halus, ketik, KodeQr, Kursor, maju, Teks, TINGGI, Tombol, type Adegan } from "./adegan-bagian";
import { Cap, Cetak, PENA, TandaTangan } from "./adegan-ttd-berita-acara";

/**
 * Contoh menyusun berkas pendukung seminar proposal jadi satu PDF. Urutan dan judul halamannya
 * mengikuti berkas yang pernah diterima; semua nama, tanggal, dan tanda tangannya karangan.
 */
const NAMA_BERKAS = "Berkas Seminar Proposal";
const BIRU_WORD = "#185abd";

/** Kertas di dokumennya, dan scan berkas yang dimasukkan di bawah judulnya. */
const KERTAS = { x: 10, y: 30, lebar: 206, tinggi: 291 };
const SCAN = { x: 12, y: 26, lebar: 182, tinggi: 196 };
const ANTAR_HALAMAN = KERTAS.tinggi + 10;

/** `gulir`: banyaknya halaman yang sudah dilewati. */
const Dokumen = ({ gulir = 0, halaman, children }: { gulir?: number; halaman: ReactNode[]; children: ReactNode }) => (
  <>
    <rect width={360} height={TINGGI} className="fill-kunci" />
    {halaman.map((isi, i) => {
      const y = KERTAS.y + (i - gulir) * ANTAR_HALAMAN;
      return (
        y < TINGGI &&
        y + KERTAS.tinggi > 22 && (
          <g key={i} transform={`translate(${KERTAS.x} ${y.toFixed(1)})`}>
            <rect width={KERTAS.lebar} height={KERTAS.tinggi} fill="#fff" className="stroke-garis-tegas" />
            {isi}
          </g>
        )
      );
    })}
    <KepalaWord />
    {children}
  </>
);

const KepalaWord = () => (
  <>
    <rect width={360} height={22} fill={BIRU_WORD} />
    <rect x={8} y={4} width={14} height={14} rx={3} fill="#fff" />
    <text x={15} y={14.6} fontSize={10} fontWeight={800} textAnchor="middle" fill={BIRU_WORD}>
      W
    </text>
    <text x={30} y={15} fontSize={10.5} fontWeight={700} fill="#fff">
      {NAMA_BERKAS}.docx
    </text>
  </>
);

/** Kolom di kanan kertas: nomor halamannya dan yang perlu dipastikan. `n`: 0 sampai 1 per baris. */
const Pastikan = ({ halaman, judul = "Pastikan ada", daftar }: { halaman: string; judul?: string; daftar: [teks: string, n: number][] }) => (
  <>
    <Teks x={228} y={48} besar={12} tebal warna="fill-tautan">
      {halaman}
    </Teks>
    <Teks x={228} y={66} besar={12} tebal>
      {judul}
    </Teks>
    {daftar.map(([teks, n], i) => (
      <g key={teks}>
        <circle cx={235} cy={87 + i * 23} r={6.5} strokeWidth={1.4} className="fill-kartu stroke-garis-tegas" />
        {n > 0 && <Centang x={235} y={87 + i * 23} n={n} r={7} />}
        <Teks x={247} y={90.5 + i * 23}>{teks}</Teks>
      </g>
    ))}
  </>
);

const Kop = ({ unit }: { unit: string }) => (
  <>
    <rect width={SCAN.lebar} height={SCAN.tinggi} fill="#fdfdfb" stroke="#c3cad2" />
    <circle cx={18} cy={14} r={8} fill="none" stroke="#14181e" strokeWidth={1.4} />
    <circle cx={18} cy={14} r={4} fill="#14181e" />
    <Cetak x={102} y={13} besar={9.2} tebal tengah>
      {unit}
    </Cetak>
    <rect x={58} y={18} width={88} height={3} rx={1.5} fill="#d3d9e0" />
    <path d="M8 27h166" stroke="#14181e" strokeWidth={1.2} />
  </>
);

/** Yang dicocokkan di satu scan: tulisannya di daftar, lalu letaknya di scan itu. */
type Cek = [teks: string, x: number, y: number, lebar: number, tinggi: number];
type Lampiran = { judul: string; cek: Cek[]; Isi: () => ReactNode };

const SK: Lampiran = {
  judul: "SK Pembimbing",
  cek: [
    ["Nama pembimbing", 5, 47, 172, 26],
    ["Judul skripsimu", 5, 102, 172, 13],
    ["Kode QR", 5, 148, 38, 36],
  ],
  Isi: () => (
    <>
      <Kop unit="FAKULTAS TEKNIK UNM" />
      <Cetak x={8} y={41} besar={9.2} tebal>
        Hal : Penunjukan Pembimbing
      </Cetak>
      <Cetak x={8} y={57} besar={9.2}>Yth. 1. Nama Pembimbing I</Cetak>
      <Cetak x={27.5} y={69} besar={9.2}>2. Nama Pembimbing II</Cetak>
      <Cetak x={8} y={87} besar={9.2}>Nama : {CONTOH.nama}</Cetak>
      <Cetak x={8} y={99} besar={9.2}>NIM : {CONTOH.nim}</Cetak>
      <Cetak x={8} y={111.5} besar={9.2} tebal>
        Judul : Judul Skripsimu
      </Cetak>
      {[120, 127].map((y) => (
        <rect key={y} x={8} y={y} width={y === 120 ? 166 : 120} height={3} rx={1.5} fill="#d3d9e0" />
      ))}
      <Cetak x={8} y={144} besar={9.2}>Wakil Dekan Bidang Akademik</Cetak>
      <KodeQr x={9} y={151} besar={30} />
    </>
  ),
};

/** Batas kolom No, Tanggal, Keterangan, dan Paraf. */
const KOLOM = [8, 24, 64, 146, 174];
const ATAS_TABEL = 71;
const KEPALA_TABEL = 14;
const BARIS = 16;
const BAWAH_TABEL = ATAS_TABEL + KEPALA_TABEL + 4 * BARIS;

const CEK_KONSULTASI: Cek[] = [
  ["Tanggal bimbingan", KOLOM[1], ATAS_TABEL, 40, BAWAH_TABEL - ATAS_TABEL],
  ["Catatan dosen", KOLOM[2], ATAS_TABEL, 82, BAWAH_TABEL - ATAS_TABEL],
  ["Paraf tiap baris", KOLOM[3], ATAS_TABEL, 28, BAWAH_TABEL - ATAS_TABEL],
  ["ACC di baris akhir", KOLOM[0], BAWAH_TABEL - BARIS, 166, BARIS],
  ["Tanda tangan", 90, 154, 88, 38],
];

const konsultasi = (nomor: 1 | 2, catatan: [tanggal: string, isi: string][]): Lampiran => {
  const pembimbing = `Pembimbing ${"I".repeat(nomor)}`;
  return {
    judul: `Lembar Konsultasi Pembimbing ${nomor}`,
    cek: CEK_KONSULTASI,
    Isi: () => (
      <>
        <Kop unit="JURUSAN TIK UNM" />
        <Cetak x={91} y={39} besar={9.2} tebal tengah>
          LEMBAR KONSULTASI PROPOSAL
        </Cetak>
        <Cetak x={8} y={52} besar={9.2}>Nama : {CONTOH.nama}</Cetak>
        <Cetak x={8} y={64} besar={9.2}>
          {pembimbing} : Nama Dosen
        </Cetak>
        <g fill="none" stroke="#14181e" strokeWidth={0.9}>
          <rect x={KOLOM[0]} y={ATAS_TABEL} width={166} height={BAWAH_TABEL - ATAS_TABEL} />
          <path d={`M${KOLOM[0]} ${ATAS_TABEL + KEPALA_TABEL}h166${KOLOM.slice(1, 4).map((x) => `M${x} ${ATAS_TABEL}V${BAWAH_TABEL}`).join("")}`} />
        </g>
        {["No", "Tanggal", "Keterangan", "Paraf"].map((nama, i) => (
          <Cetak key={nama} x={(KOLOM[i] + KOLOM[i + 1]) / 2} y={ATAS_TABEL + 10} besar={8.8} tengah>
            {nama}
          </Cetak>
        ))}
        {catatan.map(([tanggal, isi], i) => {
          const y = ATAS_TABEL + KEPALA_TABEL + 11.5 + i * BARIS;
          return (
            <g key={tanggal} fontSize={9.2} fontWeight={600} fontStyle="italic" fill={PENA}>
              <text x={13.5} y={y}>{i + 1}</text>
              <text x={KOLOM[1] + 3} y={y}>{tanggal}</text>
              <text x={KOLOM[2] + 4} y={y} fontWeight={i === catatan.length - 1 ? 800 : 600}>
                {isi}
              </text>
              <path d={PARAF[nomor - 1]} transform={`translate(${KOLOM[3] + 4} ${y - 9.5}) scale(.58)`} fill="none" stroke={PENA} strokeWidth={2} strokeLinecap="round" />
            </g>
          );
        })}
        <Cetak x={94} y={163} besar={9.2}>{pembimbing}</Cetak>
        <TandaTangan x={98} y={163} ke={nomor - 1} skala={0.42} n={1} />
        <Cetak x={94} y={190} besar={9.2} tebal>
          Nama Dosen
        </Cetak>
      </>
    ),
  };
};

const KONSULTASI_1 = konsultasi(1, [
  ["25/1/27", "Perbaiki Bab I"],
  ["28/1/27", "Tambah teori"],
  ["1/2/27", "Tambah sumber"],
  ["4/2/27", "ACC"],
]);
const KONSULTASI_2 = konsultasi(2, [
  ["11/1/27", "Latar belakang"],
  ["14/1/27", "Rapikan nomor"],
  ["18/1/27", "Cek penulisan"],
  ["21/1/27", "ACC"],
]);

const PENGESAHAN: Lampiran = {
  judul: "Lembar Pengesahan Seminar Proposal",
  cek: [
    ["Pembimbing I", 5, 83, 84, 41],
    ["Pembimbing II", 93, 83, 86, 41],
    ["Ketua prodi", 93, 139, 86, 50],
    ["Paraf Sekjur", 68, 137, 23, 17],
    ["Ketua jurusan", 5, 139, 86, 50],
    ["Stempel", 3, 145, 40, 40],
  ],
  Isi: () => (
    <>
      <Kop unit="JURUSAN TIK UNM" />
      <Cetak x={91} y={39} besar={9.2} tebal tengah>
        LEMBAR PENGESAHAN
      </Cetak>
      <Cetak x={91} y={50} besar={9.2} tebal tengah>
        PROPOSAL PENELITIAN
      </Cetak>
      <Cetak x={8} y={64} besar={9.2}>Nama : {CONTOH.nama}</Cetak>
      <Cetak x={8} y={76} besar={9.2}>Judul : Judul Skripsimu</Cetak>
      {[
        ["Pembimbing I", "Nama Dosen", 8, 93, 0],
        ["Pembimbing II", "Nama Dosen", 96, 93, 1],
        ["Ketua Jurusan", "Nama Kajur", 8, 150, 5],
        ["Ketua Prodi", "Nama Kaprodi", 96, 150, 4],
      ].map(([jabatan, nama, x, y, ke]) => (
        <g key={jabatan}>
          <Cetak x={Number(x)} y={Number(y)} besar={9}>{jabatan}</Cetak>
          <TandaTangan x={Number(x) + 14} y={Number(y) + (Number(y) > 100 ? 7 : 1)} ke={Number(ke)} skala={0.42} n={1} />
          <Cetak x={Number(x)} y={Number(y) > 100 ? 186 : 121} besar={8.8} tebal>
            {nama}
          </Cetak>
        </g>
      ))}
      <Cetak x={91} y={136} besar={9} tengah>Mengetahui,</Cetak>
      <path d={PARAF[1]} transform="translate(71 139) scale(.6)" fill="none" stroke={PENA} strokeWidth={2} strokeLinecap="round" />
      <g transform="translate(23 165) scale(.62)">
        <Cap x={0} y={0} n={1} />
      </g>
    </>
  ),
};

/** Judul halaman diketik, scan dimasukkan di bawahnya, lalu bagian-bagiannya dicocokkan satu per satu. */
const MULAI_CEK = 2500;
const LAMA_CEK = 850;
const habisCek = ({ cek }: Lampiran) => MULAI_CEK + cek.length * LAMA_CEK;

function HalamanLampiran({ t, lampiran: { judul, cek, Isi } }: { t: number; lampiran: Lampiran }) {
  const masuk = halus(maju(t, 1500, 450));
  const ke = Math.floor((t - MULAI_CEK) / LAMA_CEK);
  const sorot = cek[ke];
  return (
    <>
      <text x={SCAN.x} y={18} fontSize={9.7} fontWeight={600} fill="#14181e">
        {ketik(judul, maju(t, 400, 900))}
        {t < 1500 && Math.floor(t / 350) % 2 === 0 && <tspan fill={BIRU_WORD}>|</tspan>}
      </text>
      {masuk > 0 && (
        <g opacity={masuk} transform={`translate(${SCAN.x} ${(SCAN.y + (1 - masuk) * 30).toFixed(1)})`}>
          <Isi />
          {sorot && <rect x={sorot[1]} y={sorot[2]} width={sorot[3]} height={sorot[4]} rx={4} strokeWidth={1.8} className="fill-utama/25 stroke-aksi" />}
        </g>
      )}
    </>
  );
}

const dicocokkan = ({ cek }: Lampiran, t: number): [string, number][] => cek.map(([teks], i) => [teks, maju(t, MULAI_CEK + i * LAMA_CEK + 150, 300)]);

const SatuLampiran = ({ t, lampiran, halaman }: { t: number; lampiran: Lampiran; halaman: string }) => (
  <Dokumen halaman={[<HalamanLampiran key={halaman} t={t} lampiran={lampiran} />]}>
    <Pastikan halaman={halaman} daftar={dicocokkan(lampiran, t)} />
  </Dokumen>
);

const SESUDAH_PEMBIMBING_1 = habisCek(KONSULTASI_1) + 200;

function DuaKonsultasi({ t }: { t: number }) {
  const gulir = halus(maju(t, SESUDAH_PEMBIMBING_1, 800));
  return (
    <Dokumen gulir={gulir} halaman={[<HalamanLampiran key={1} t={t} lampiran={KONSULTASI_1} />, <HalamanLampiran key={2} t={Infinity} lampiran={KONSULTASI_2} />]}>
      <Pastikan halaman={gulir < 0.5 ? "Halaman 2" : "Halaman 3"} daftar={dicocokkan(KONSULTASI_1, t)} />
    </Dokumen>
  );
}

const DAFTAR_BERKAS = [
  ["SK Pembimbing", "Unduhan dari MY SAMS", "Hal. 1"],
  ["Lembar konsultasi", "Pembimbing I dan Pembimbing II", "Hal. 2–3"],
  ["Lembar pengesahan proposal", "Tanda tangan dan stempelnya lengkap", "Hal. 4"],
  ["Bukti ikut 5 seminar proposal", "Tangkapan layar saat angkat tangan", "Hal. 5–7"],
];

const DaftarBerkas = ({ t }: { t: number }) => (
  <>
    <Teks x={18} y={28} besar={13} tebal>
      Isi berkas pendukungnya
    </Teks>
    {DAFTAR_BERKAS.map(([nama, isi, halaman], i) => {
      const n = halus(maju(t, 500 + i * 900, 350));
      const y = 40 + i * 54;
      return (
        <g key={nama} opacity={n} transform={`translate(0 ${((1 - n) * 14).toFixed(1)})`}>
          <rect x={16} y={y} width={328} height={47} rx={10} className="fill-kartu stroke-garis" />
          <path d={`M30 ${y + 11}h12l6 6v19h-18ZM42 ${y + 11}v6h6M34 ${y + 24}h10M34 ${y + 29}h7`} fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="stroke-tautan" />
          <Teks x={60} y={y + 21} besar={12} tebal>
            {nama}
          </Teks>
          <Teks x={60} y={y + 36} besar={10.5}>
            {isi}
          </Teks>
          <rect x={280} y={y + 13} width={54} height={21} rx={10.5} className="fill-utama/25" />
          <Teks x={307} y={y + 27.5} besar={10.5} tebal tengah>
            {halaman}
          </Teks>
        </g>
      );
    })}
  </>
);

const TANGAN = "#f6b93b";

/** Tangan terangkat, kira-kira 14 x 18, dengan titik tengah di telapaknya. */
const Tangan = ({ x, y, skala = 1 }: { x: number; y: number; skala?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${skala})`}>
    <path d="M-4 2v-7.5M-1.3 1v-9.6M1.4 1v-9M4.1 2v-6.6M-4.6 5l-3.3-3.8" fill="none" stroke={TANGAN} strokeWidth={2.5} strokeLinecap="round" />
    <path d="M-5.2 .5h10.5v4a5.2 5.2 0 0 1-10.5 0Z" fill={TANGAN} />
  </g>
);

/** Warna jendela rapatnya gelap di kedua tema, seperti aslinya. */
const ZOOM = { latar: "#14181e", petak: "#323b47", slide: "#1a3a7a" };

const Orang = ({ x, y, skala = 1 }: { x: number; y: number; skala?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${skala})`} fill="#aebac7">
    <circle cy={-6} r={5.5} />
    <path d="M-11 9a11 9.5 0 0 1 22 0Z" />
  </g>
);

const PESERTA = ["Kamu", "Penyaji", "Pembimbing I", "Penguji I"];
const ALAT = ["Audio", "Video", "React", "Chat", "Share"];
const [BUKA_REACT, ANGKAT, JEPRET] = [1500, 2900, 4600];

function AngkatTangan({ t }: { t: number }) {
  const menu = maju(t, BUKA_REACT + 100, 200) - maju(t, ANGKAT + 250, 200);
  const tangan = maju(t, ANGKAT + 300, 300);
  const tersimpan = halus(maju(t, JEPRET + 500, 350));
  return (
    <>
      <rect y={20} width={360} height={TINGGI - 20} fill={ZOOM.latar} />
      {PESERTA.map((nama, i) => (
        <g key={nama}>
          <rect x={12 + i * 85} y={28} width={80} height={50} rx={6} fill={ZOOM.petak} stroke={i === 0 && tangan > 0 ? "#40b6fe" : "none"} strokeWidth={2.2} />
          <Orang x={52 + i * 85} y={50} skala={0.95} />
          <text x={52 + i * 85} y={73} fontSize={9.6} fontWeight={600} textAnchor="middle" fill="#fff">
            {nama}
          </text>
        </g>
      ))}
      {tangan > 0 && <Tangan x={25} y={46} skala={halus(tangan) * 1.15} />}
      <rect x={62} y={86} width={236} height={126} rx={4} fill={ZOOM.slide} />
      <text x={78} y={114} fontSize={14} fontWeight={800} fill="#fff">
        SEMINAR PROPOSAL
      </text>
      <text x={78} y={132} fontSize={10.5} fontWeight={600} fill="#ffd35c">
        Nama Mahasiswa 1
      </text>
      <rect x={78} y={142} width={92} height={4} rx={2} fill="#6f8ec4" />
      <rect x={78} y={152} width={70} height={4} rx={2} fill="#6f8ec4" />
      <Orang x={248} y={182} skala={3} />
      <rect y={222} width={360} height={40} fill="#0a0c0f" />
      {ALAT.map((nama, i) => (
        <g key={nama}>
          {i === 2 && t > BUKA_REACT && t < ANGKAT + 300 && <rect x={154} y={226} width={52} height={32} rx={7} fill={ZOOM.petak} />}
          <g transform={`translate(${44 + i * 68} 236)`} fill="none" stroke="#fff" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            {
              [
                <path key={nama} d="M0-7a2.5 2.5 0 0 1 2.5 2.5v3.5a2.5 2.5 0 0 1-5 0v-3.5A2.5 2.5 0 0 1 0-7M-5-1.5a5 5 0 0 0 10 0M0 3.5V6" />,
                <path key={nama} d="M-8-4.5h10v9H-8ZM2-1.5l5-2.5v8L2 1.5" />,
                <path key={nama} d="M0 5.5C-9-.5-6-7 0-3.5 6-7 9-.5 0 5.5Z" />,
                <path key={nama} d="M-7-5.5H7V3H-1l-3.5 3V3H-7Z" />,
                <path key={nama} d="M-7-5H7V5H-7ZM0 2.5v-5M-2.2-.5 0-2.7 2.2-.5" />,
              ][i]
            }
          </g>
          <text x={44 + i * 68} y={255} fontSize={9.6} fontWeight={600} textAnchor="middle" fill="#fff">
            {nama}
          </text>
        </g>
      ))}
      {menu > 0 && (
        <g opacity={menu}>
          <rect x={120} y={180} width={120} height={36} rx={10} fill="#252c36" stroke="#7a8696" />
          <rect x={126} y={186} width={108} height={24} rx={7} fill={t > ANGKAT ? "#1f6fa8" : ZOOM.petak} />
          <Tangan x={141} y={199} skala={0.85} />
          <text x={154} y={202} fontSize={11} fontWeight={700} fill="#fff">
            Raise Hand
          </text>
        </g>
      )}
      {t >= JEPRET && <rect y={20} width={360} height={TINGGI - 20} fill="#fff" opacity={0.9 * (1 - maju(t, JEPRET, 450))} />}
      {tersimpan > 0 && (
        <g opacity={tersimpan} transform={`translate(0 ${((1 - tersimpan) * 12).toFixed(1)})`}>
          <rect x={82} y={176} width={196} height={34} rx={10} className="fill-popup stroke-garis-tegas" />
          <Centang x={101} y={193} n={tersimpan} r={7.5} />
          <Teks x={115} y={197} besar={11.5} tebal>
            Tangkapan layar tersimpan
          </Teks>
        </g>
      )}
      <Kursor t={t} klik={[BUKA_REACT, ANGKAT]} jalur={[[400, 318, 170], [1300, 182, 238], [1900, 182, 238], [2700, 196, 200], [3300, 196, 200], [4200, 318, 150]]} />
    </>
  );
}

/** Gambar rapat tadi dalam ukuran kecil. */
const TangkapanLayar = () => (
  <>
    <rect width={142} height={62} rx={2} fill={ZOOM.latar} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={6 + i * 33.5} y={4} width={30} height={16} rx={2} fill={ZOOM.petak} stroke={i ? "none" : "#40b6fe"} />
        <Orang x={21 + i * 33.5} y={13.5} skala={0.5} />
      </g>
    ))}
    <Tangan x={11.5} y={12} skala={0.5} />
    <rect x={26} y={24} width={90} height={32} fill={ZOOM.slide} />
    <rect x={32} y={31} width={38} height={4} rx={2} fill="#fff" />
    <rect x={32} y={39} width={26} height={3} rx={1.5} fill="#ffd35c" />
    <Orang x={98} y={48} skala={0.85} />
  </>
);

const TANGGAL_SEMINAR = ["11/01/2027", "13/01/2027", "18/01/2027", "20/01/2027", "25/01/2027"];

/** Satu bukti di kertasnya. `t`: milidetik sejak bukti ini mulai ditulis. */
function Bukti({ ke, t }: { ke: number; t: number }) {
  const gambar = halus(maju(t, 2100, 400));
  return (
    <g transform={`translate(${SCAN.x} ${(ke % 2) * 112})`} fontSize={10} fontWeight={600} fill="#14181e">
      <text y={17}>{ketik("Dokumentasi Seminar Proposal", maju(t, 300, 700))}</text>
      <text y={29}>{ketik(`Nama Mahasiswa ${ke + 1}`, maju(t, 1050, 400))}</text>
      <text y={41}>{ketik(TANGGAL_SEMINAR[ke], maju(t, 1550, 350))}</text>
      {gambar > 0 && (
        <g opacity={gambar} transform={`translate(0 ${(47 + (1 - gambar) * 20).toFixed(1)})`}>
          <TangkapanLayar />
        </g>
      )}
    </g>
  );
}

/** Milidetik saat tiap bukti sudah lengkap di dokumennya. */
const BUKTI_LENGKAP = [2500, 3300, 4700, 5100, 6500];

function SusunBukti({ t }: { t: number }) {
  const gulir = halus(maju(t, 3900, 700)) + halus(maju(t, 5700, 700));
  const jumlah = BUKTI_LENGKAP.filter((k) => t >= k).length;
  return (
    <Dokumen
      gulir={gulir}
      halaman={[
        <g key={5}>
          <Bukti ke={0} t={t} />
          <Bukti ke={1} t={t > 2800 ? Infinity : 0} />
        </g>,
        <g key={6}>
          <Bukti ke={2} t={Infinity} />
          <Bukti ke={3} t={Infinity} />
        </g>,
        <Bukti key={7} ke={4} t={Infinity} />,
      ]}
    >
      <Pastikan
        halaman={`Halaman ${5 + Math.round(gulir)}`}
        judul="Tulis dan masukkan"
        daftar={[
          ["Nama mahasiswa", maju(t, 1450, 300)],
          ["Tanggal seminar", maju(t, 1900, 300)],
          ["Tangkapan layar", maju(t, 2500, 300)],
        ]}
      />
      <rect x={226} y={170} width={126} height={66} rx={10} className="fill-kartu stroke-garis" />
      <Teks x={289} y={193} besar={12} tebal tengah>
        {jumlah} dari 5 bukti
      </Teks>
      {BUKTI_LENGKAP.map((_, i) => (
        <circle key={i} cx={249 + i * 20} cy={214} r={6.5} strokeWidth={1.4} className={i < jumlah ? "fill-utama stroke-utama" : "fill-latar stroke-garis-tegas"} />
      ))}
    </Dokumen>
  );
}

const JUMLAH_HALAMAN = 7;
const SIMPAN = 1900;

function SimpanPdf({ t }: { t: number }) {
  const satu = halus(maju(t, SIMPAN + 250, 800));
  const jadi = halus(maju(t, SIMPAN + 850, 400));
  const ukuran = maju(t, SIMPAN + 1500, 900);
  const siap = maju(t, SIMPAN + 2600, 300);
  return (
    <>
      <rect width={360} height={TINGGI} className="fill-kunci" />
      <KepalaWord />
      {Array.from({ length: JUMLAH_HALAMAN }, (_, i) => {
        const [x, y] = [20 + i * 47, 34];
        return (
          <g key={i} opacity={1 - satu} transform={`translate(${(x + (164 - x) * satu).toFixed(1)} ${(y + 120 * satu).toFixed(1)})`}>
            <rect width={38} height={50} rx={2} fill="#fff" className="stroke-garis-tegas" />
            <rect x={5} y={6} width={20} height={3} rx={1.5} fill="#14181e" />
            {i < 4 ? (
              <>
                <rect x={5} y={13} width={28} height={32} fill="#eef1f4" stroke="#c3cad2" />
                <text x={19} y={33} fontSize={11} fontWeight={800} textAnchor="middle" fill="#14181e">
                  {i + 1}
                </text>
              </>
            ) : (
              [13, 30].slice(0, i === 6 ? 1 : 2).map((atas) => <rect key={atas} x={5} y={atas} width={28} height={14} fill={ZOOM.slide} />)
            )}
          </g>
        );
      })}
      <Tombol x={105} y={98} lebar={150} tekan={t > SIMPAN}>
        Simpan sebagai PDF
      </Tombol>
      {jadi > 0 && (
        <g opacity={jadi}>
          <rect x={30} y={136} width={300} height={114} rx={12} className="fill-popup stroke-garis-tegas" />
          <path d="M46 150h17l8 8v25H46Z" fill="#c62828" />
          <text x={58.5} y={177} fontSize={9.6} fontWeight={800} textAnchor="middle" fill="#fff">
            PDF
          </text>
          <Teks x={82} y={164} besar={12.5} tebal>
            {NAMA_BERKAS}.pdf
          </Teks>
          <Teks x={82} y={180} besar={11}>
            {JUMLAH_HALAMAN} halaman
          </Teks>
          <rect x={46} y={194} width={268} height={7} rx={3.5} className="fill-kunci" />
          <rect x={46} y={194} width={268 * 0.9 * ukuran} height={7} rx={3.5} className="fill-utama" />
          <Teks x={46} y={216} besar={11} tebal>
            {ukuran > 0 ? `${(0.9 * ukuran).toFixed(1).replace(".", ",")} MB` : ""}
          </Teks>
          <text x={314} y={216} fontSize={11} fontWeight={500} textAnchor="end" className="fill-tinta">
            Maksimal 1 MB
          </text>
          {siap > 0 && (
            <g opacity={siap}>
              <Centang x={53} y={234} n={siap} r={7} />
              <Teks x={66} y={238} besar={11.5} tebal>
                Siap diunggah di MY SAMS
              </Teks>
            </g>
          )}
        </g>
      )}
      <Kursor t={t} klik={[SIMPAN]} jalur={[[700, 318, 128], [1600, 214, 112], [2500, 214, 112], [3400, 322, 118]]} />
    </>
  );
}

export const ADEGAN_BERKAS_PROPOSAL: Adegan[] = [
  {
    judul: "Siapkan 4 berkas ini",
    keterangan: "Semuanya digabung jadi satu PDF. Lembar konsultasi dan lembar pengesahan di-scan setelah ditandatangani.",
    lama: 5800,
    Gambar: DaftarBerkas,
  },
  {
    judul: "Halaman 1: SK Pembimbing",
    keterangan: "Buat dokumen baru, misalnya di Word. Tulis nama berkasnya di atas, lalu masukkan SK-nya di bawahnya.",
    lama: habisCek(SK) + 900,
    Gambar: ({ t }) => <SatuLampiran t={t} lampiran={SK} halaman="Halaman 1" />,
  },
  {
    judul: "Halaman 2 dan 3: lembar konsultasi",
    keterangan: "Satu halaman untuk tiap pembimbing. Baris terakhirnya ACC, dan sudah ditandatangani dosennya.",
    lama: SESUDAH_PEMBIMBING_1 + 2800,
    Gambar: DuaKonsultasi,
  },
  {
    judul: "Halaman 4: lembar pengesahan",
    keterangan: "Masukkan scan lembar pengesahan proposal yang tanda tangan, paraf, dan stempelnya sudah lengkap.",
    lama: habisCek(PENGESAHAN) + 900,
    Gambar: ({ t }) => <SatuLampiran t={t} lampiran={PENGESAHAN} halaman="Halaman 4" />,
  },
  {
    judul: "Ambil bukti saat ikut seminar",
    keterangan: "Ikuti 5 seminar proposal. Ajukan pertanyaan, angkat tangan di Zoom, lalu ambil tangkapan layarnya.",
    lama: 6600,
    alamat: "zoom.us",
    Gambar: AngkatTangan,
  },
  {
    judul: "Halaman 5 sampai 7: bukti seminar",
    keterangan: "Di atas tiap gambar, tulis nama mahasiswa yang seminar dan tanggalnya. Ulangi sampai ada 5 bukti.",
    lama: 7800,
    Gambar: SusunBukti,
  },
  {
    judul: "Simpan jadi satu PDF",
    keterangan: "Di Word, pilih Save As, lalu PDF. Kalau ukurannya lebih dari 1 MB, perkecil dulu gambarnya.",
    lama: 6200,
    Gambar: SimpanPdf,
  },
];
