import type { ReactNode } from "react";
import { CONTOH, PEJABAT_CONTOH } from "@/lib/contoh";
import { TANDA_TANGAN } from "@/lib/tinta";
import { Centang, halus, KartuStatus, ketik, LEBAR, maju, Teks, TINGGI, type Adegan } from "./adegan-bagian";
import { NILAI, type Seminar } from "./adegan-berita-acara";
import { ketikBaris } from "./adegan-my-sams";

/**
 * Contoh melengkapi berita acara seminar di atas kertas. Susunannya mengikuti berita acara jurusan,
 * tetapi semua nama, tanggal, nilai, dan tanda tangannya karangan.
 */
const HITAM = "#14181e";
export const PENA = "#2546b8";
const KERTAS = { lebar: 340, tinggi: 604 };

/** Urutannya mengikuti nomor di berita acara. */
const PANITIA = [
  ["Kajur", PEJABAT_CONTOH.ketua],
  ["Sekjur", "Nama Sekjur"],
  ["Koordinator Prodi", PEJABAT_CONTOH.pimpinan],
  ["Pembimbing I", "Nama Pembimbing I"],
  ["Pembimbing II", "Nama Pembimbing II"],
  ["Penguji I", "Nama Penguji I"],
  ["Penguji II", "Nama Penguji II"],
];
const [KAJUR, SEKJUR, KAPRODI] = [0, 1, 2];
const DOSEN = [3, 4, 5, 6];
const nilaiDosen = (i: number) => NILAI[i - DOSEN[0]][1].replace(".", ",");
const barisPanitia = (i: number) => 256 + i * 27;

export const Cetak = ({ x, y, besar = 10.5, tebal = false, tengah = false, children }: { x: number; y: number; besar?: number; tebal?: boolean; tengah?: boolean; children: ReactNode }) => (
  <text x={x} y={y} fontSize={besar} fontWeight={tebal ? 700 : 500} textAnchor={tengah ? "middle" : "start"} fill={HITAM}>
    {children}
  </text>
);

/** Titik-titik isian, dan tulisan tangan di atasnya. */
const Kosong = ({ x, y, lebar, isi = "", n = 0 }: { x: number; y: number; lebar: number; isi?: string; n?: number }) => (
  <>
    <path d={`M${x} ${y + 1}h${lebar}`} strokeWidth={1.1} strokeDasharray="1 2.4" stroke={HITAM} />
    <text x={x + 2} y={y - 1} fontSize={10.5} fontWeight={600} fontStyle="italic" fill={PENA}>
      {ketik(isi, n)}
    </text>
  </>
);

const UNGU = "#6a2fa0";

/** Stempel contoh; `n` dari 0 sampai 1 selama ditekan ke kertas. */
export const Cap = ({ x, y, n }: { x: number; y: number; n: number }) =>
  n > 0 && (
    <g transform={`translate(${x} ${y}) rotate(-10) scale(${(1.35 - 0.35 * halus(n)).toFixed(3)})`} opacity={0.8 * n} fill="none" stroke={UNGU}>
      <circle r={29} strokeWidth={1.8} />
      <circle r={25} strokeWidth={0.8} />
      {["STEMPEL", "CONTOH"].map((teks, i) => (
        <text key={teks} y={-1.5 + i * 10} fontSize={8.6} fontWeight={800} textAnchor="middle" fill={UNGU} stroke="none">
          {teks}
        </text>
      ))}
    </g>
  );

/** Tarikan keduanya, bila ada, dimulai setelah yang pertama. */
export const TandaTangan = ({ x, y, ke, skala, n }: { x: number; y: number; ke: number; skala: number; n: number }) =>
  n > 0 && (
    <g transform={`translate(${x} ${y}) scale(${skala})`} fill="none" stroke={PENA} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
      {TANDA_TANGAN[ke % TANDA_TANGAN.length].map((d, i) => {
        const jalan = maju(n, i * 0.75, i ? 0.25 : 0.75);
        return jalan > 0 && <path key={d} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - jalan} />;
      })}
    </g>
  );

type Isi = {
  seminar: Seminar;
  /** Semuanya 0 sampai 1. */
  waktu?: number;
  tanggal?: number;
  ketua?: number;
  stempel?: number;
  /** Sesuai urutan `PANITIA`; nilai hanya dari pembimbing dan penguji. */
  ttd?: number[];
  nilai?: number[];
  lingkariNilai?: boolean;
  /** Bagian yang diterangi: letak atas dan tingginya. */
  sorot?: [y: number, tinggi: number];
};

function Kertas({ seminar, waktu = 0, tanggal = 0, ketua = 0, stempel = 0, ttd = [], nilai = [], lingkariNilai = false, sorot }: Isi) {
  const nama = seminar === "proposal" ? "Proposal" : "Hasil";
  return (
    <>
      <rect width={KERTAS.lebar} height={KERTAS.tinggi} rx={4} fill="#fff" className="stroke-garis-tegas" />
      {sorot && <rect x={7} y={sorot[0]} width={KERTAS.lebar - 14} height={sorot[1]} rx={7} strokeWidth={1.6} className="fill-utama/20 stroke-utama" />}
      <circle cx={36} cy={32} r={15} fill="none" stroke={HITAM} strokeWidth={1.6} />
      <circle cx={36} cy={32} r={8} fill={HITAM} />
      <Cetak x={190} y={20} besar={10} tebal tengah>
        UNIVERSITAS NEGERI MAKASSAR
      </Cetak>
      <Cetak x={190} y={33} besar={10} tebal tengah>
        FAKULTAS TEKNIK
      </Cetak>
      <Cetak x={190} y={46} besar={9.4} tebal tengah>
        JURUSAN TEKNIK INFORMATIKA DAN KOMPUTER
      </Cetak>
      <path d="M14 56h312" stroke={HITAM} strokeWidth={1.6} />
      <Cetak x={170} y={76} besar={11.5} tebal tengah>
        BERITA ACARA UJIAN SEMINAR {nama.toUpperCase()}
      </Cetak>
      <Cetak x={170} y={90} tebal tengah>
        PROGRAM STRATA SATU (S1)
      </Cetak>
      <Cetak x={96} y={105}>Nomor :</Cetak>
      <Kosong x={140} y={105} lebar={104} />

      <Cetak x={16} y={128}>Pada hari ini,</Cetak>
      <Kosong x={86} y={128} lebar={42} isi="Senin" n={maju(waktu, 0, 0.25)} />
      <Cetak x={132} y={128}>tanggal</Cetak>
      <Kosong x={173} y={128} lebar={84} isi="12 April 2027" n={maju(waktu, 0.3, 0.4)} />
      <Cetak x={261} y={128}>Pukul</Cetak>
      <Kosong x={292} y={128} lebar={34} isi="09.00" n={maju(waktu, 0.75, 0.25)} />
      <Cetak x={16} y={143}>telah diadakan Ujian Seminar {nama} bagi mahasiswa</Cetak>
      {[
        ["Nama", CONTOH.nama],
        ["NIM", CONTOH.nim],
        ["Program Studi", "Nama program studi - S1"],
        ["Judul", "Judul penelitianmu tercetak di sini"],
      ].map(([label, isi], i) => (
        <g key={label}>
          <Cetak x={24} y={163 + i * 15}>{label}</Cetak>
          <Cetak x={118} y={163 + i * 15}>: {isi}</Cetak>
        </g>
      ))}

      <Cetak x={16} y={233}>Dihadapan Panitia Ujian yang terdiri:</Cetak>
      {PANITIA.map(([jabatan, orang], i) => {
        const y = barisPanitia(i);
        const x = i % 2 ? 250 : 234;
        const n = nilai[i] ?? 0;
        return (
          <g key={jabatan}>
            <Cetak x={16} y={y}>
              {i + 1}. {jabatan}
            </Cetak>
            <Cetak x={118} y={y}>: {orang}</Cetak>
            <Cetak x={x} y={y}>{i + 1})</Cetak>
            <Kosong x={x + 12} y={y} lebar={36} />
            <TandaTangan x={x + 10} y={y - 16} ke={i} skala={0.42} n={ttd[i] ?? 0} />
            {n > 0 && (
              <>
                {lingkariNilai && <rect x={x + 53} y={y - 11} width={27} height={15} rx={5} fill="#fff" strokeWidth={1.4} className="stroke-aksi" opacity={n} />}
                <text x={x + 56} y={y} fontSize={10.5} fontWeight={700} fontStyle="italic" fill={PENA}>
                  {ketik(nilaiDosen(i), n)}
                </text>
              </>
            )}
          </g>
        );
      })}

      <Cetak x={16} y={449}>Nilai Seminar {nama} diputuskan sebagai berikut:</Cetak>
      <Kosong x={274} y={449} lebar={50} />
      <Cetak x={196} y={475}>Makassar,</Cetak>
      <Kosong x={248} y={475} lebar={78} isi="16 April 2027" n={tanggal} />
      <Cetak x={196} y={489}>Ketua Panitia</Cetak>
      <TandaTangan x={200} y={494} ke={KAPRODI} skala={0.75} n={ketua} />
      <Cap x={212} y={512} n={stempel} />
      <Cetak x={196} y={543} tebal>
        {PEJABAT_CONTOH.pimpinan}
      </Cetak>
      <Cetak x={196} y={556} besar={9.5}>
        NIP. 666666666666666666
      </Cetak>
      <Cetak x={16} y={578} besar={9}>
        *berita acara ini dinyatakan sah apabila telah ditandatangani
      </Cetak>
      <Cetak x={16} y={590} besar={9}>
        oleh 2 pembimbing, 2 penguji dan 1 unsur pejabat/pimpinan
      </Cetak>
    </>
  );
}

const SKALA_UTUH = (TINGGI - 20) / KERTAS.tinggi;

/** `dekat`: 0 = selembar utuh dengan tepi kiri di `kiri`, 1 = ukuran penuh mulai dari `atas`. */
const Kamera = ({ dekat = 1, atas, kiri = (LEBAR - KERTAS.lebar * SKALA_UTUH) / 2, children }: { dekat?: number; atas: number; kiri?: number; children: ReactNode }) => {
  const d = halus(dekat);
  return (
    <>
      <rect width={LEBAR} height={TINGGI} className="fill-kunci" />
      <g transform={`translate(${(kiri + (10 - kiri) * d).toFixed(2)} ${(10 - (10 + atas) * d).toFixed(2)}) scale(${(SKALA_UTUH + (1 - SKALA_UTUH) * d).toFixed(4)})`}>{children}</g>
    </>
  );
};

/** Bagian daftar panitia, bagian dosen dan nilai akhirnya, dan bagian nilai akhir sampai catatan kaki. */
const LIHAT_PANITIA = 212;
const LIHAT_NILAI = 238;
const LIHAT_BAWAH = 340;

const LAMA_TTD = 850;
const JARAK_DOSEN = 1200;
const untukDosen = (n: (urutan: number) => number) => PANITIA.map((_, i) => (DOSEN.includes(i) ? n(i - DOSEN[0]) : 0));
const LENGKAP = untukDosen(() => 1);
/** Penguji II di contoh ini menginput nilainya sendiri, sama seperti di peragaan mengunggahnya. */
const LEWAT_SAMS = DOSEN[3];
const DITULIS = LENGKAP.map((n, i) => (i === LEWAT_SAMS ? 0 : n));
const ditambah = (ttd: number[], i: number, n: number) => ttd.map((lama, j) => (j === i ? n : lama));

const Catatan = ({ x, y, lebar, children }: { x: number; y: number; lebar: number; children: ReactNode }) => (
  <>
    <rect x={x} y={y - 16} width={lebar} height={24} rx={12} fill="#e4e9ef" />
    <Cetak x={x + lebar / 2} y={y} besar={11} tebal tengah>
      {children}
    </Cetak>
  </>
);

/** Isinya sama dengan pertanyaan di langkah tugasnya. */
const PERTANYAAN = ["“Tabe Bapak/Ibu, untuk nilainya apakah", "ditulis di berita acara, ataukah Bapak/Ibu", "input melalui MY SAMS?”"];

function TanyaNilai({ t }: { t: number }) {
  const jawaban = maju(t, 4200, 400);
  return (
    <>
      <circle cx={34} cy={62} r={20} className="fill-aksi" />
      <circle cx={34} cy={56} r={6.5} fill="#fff" />
      <path d="M21.5 74.5a12.5 11 0 0 1 25 0" fill="#fff" />
      <path d="M66 52L56 62l10 9Z" className="fill-utama/20" />
      <rect x={66} y={24} width={282} height={76} rx={12} className="fill-utama/20" />
      {ketikBaris(PERTANYAAN, maju(t, 500, 3000)).map((baris, i) => (
        <Teks key={i} x={79} y={49 + i * 19} besar={12.4} tebal>
          {baris}
        </Teks>
      ))}
      <g opacity={jawaban}>
        <Teks x={24} y={135} besar={12} tebal>
          Jawaban dosennya bisa:
        </Teks>
        <KartuStatus x={24} aktif judul="Di berita acara" isi={["Nilainya ditulis di", "samping tanda tangan."]}>
          <path d="M37 175l1-4.500 8-8 3.500 3.500-8 8Z" fill="none" strokeWidth={1.5} strokeLinejoin="round" className="stroke-tinta" />
        </KartuStatus>
      </g>
      <g opacity={maju(t, 5000, 400)}>
        <KartuStatus x={188} aktif judul="Lewat MY SAMS" isi={["Dosen input sendiri,", "di kertas dikosongkan."]}>
          <path d="M200.500 164h13v8.500h-13ZM204 176h6" fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="stroke-tinta" />
        </KartuStatus>
      </g>
    </>
  );
}

const buat = (seminar: Seminar): Adegan[] => [
  {
    judul: "Lengkapi waktu seminarnya",
    keterangan: "Nama, judul, dan daftar dosennya sudah tercetak. Tulis hari, tanggal, dan pukul seminarnya.",
    lama: 6400,
    Gambar: ({ t }) => (
      <Kamera dekat={maju(t, 900, 1000)} atas={62}>
        <Kertas seminar={seminar} waktu={maju(t, 2300, 2400)} sorot={t > 1900 ? [113, 20] : undefined} />
      </Kamera>
    ),
  },
  {
    judul: "Pembimbing dan penguji lebih dulu",
    keterangan: "Mereka tanda tangan di nomor 4 sampai 7, sebelum ketua prodi, Sekjur, dan Kajur.",
    lama: 7200,
    Gambar: ({ t }) => (
      <Kamera atas={LIHAT_PANITIA}>
        <Kertas seminar={seminar} waktu={1} ttd={untukDosen((k) => maju(t, 1000 + k * JARAK_DOSEN, LAMA_TTD))} sorot={[barisPanitia(3) - 18, 107]} />
        <rect x={7} y={barisPanitia(0) - 15} width={KERTAS.lebar - 14} height={77} fill="#fff" opacity={0.72} />
        <Catatan x={112} y={barisPanitia(1)} lebar={132}>
          Setelah nomor 4–7
        </Catatan>
      </Kamera>
    ),
  },
  {
    judul: "Tanyakan nilainya dengan sopan",
    keterangan: "Tanyakan ke tiap dosen saat tanda tangan, karena cara mengisi nilainya bisa berbeda-beda.",
    lama: 8800,
    Gambar: ({ t }) => <TanyaNilai t={t} />,
  },
  {
    judul: "Ikuti jawaban dosennya",
    keterangan: "Nilai ditulis di samping tanda tangan, atau dikosongkan kalau dosennya input lewat MY SAMS. Baris nilai akhir tetap kosong.",
    lama: 7600,
    Gambar: ({ t }) => (
      <Kamera atas={LIHAT_NILAI}>
        <Kertas
          seminar={seminar}
          waktu={1}
          ttd={LENGKAP}
          nilai={untukDosen((k) => (DOSEN[k] === LEWAT_SAMS ? 0 : maju(t, 900 + k * 800, 400)))}
          lingkariNilai
          sorot={t < 4600 ? [barisPanitia(3) - 18, 107] : [435, 20]}
        />
        <g opacity={maju(t, 3400, 300)}>
          <rect x={286} y={barisPanitia(LEWAT_SAMS) - 11.5} width={45} height={16} rx={5} className="fill-aksi" />
          <text x={308.5} y={barisPanitia(LEWAT_SAMS)} fontSize={8.8} fontWeight={700} textAnchor="middle" fill="#fff">
            MY SAMS
          </text>
        </g>
        <g opacity={maju(t, 4900, 300)}>
          <Catatan x={24} y={477} lebar={112}>
            Tetap kosong
          </Catatan>
        </g>
      </Kamera>
    ),
  },
  {
    judul: "Lalu ketua prodi",
    keterangan: "Ketua prodi tanda tangan di nomor 3 dan di bagian Ketua Panitia. Isi juga tanggal di atasnya.",
    lama: 7000,
    Gambar: ({ t }) => (
      <Kamera atas={LIHAT_PANITIA + (LIHAT_BAWAH - LIHAT_PANITIA) * halus(maju(t, 2100, 900))}>
        <Kertas
          seminar={seminar}
          waktu={1}
          nilai={DITULIS}
          ttd={ditambah(LENGKAP, KAPRODI, maju(t, 800, LAMA_TTD))}
          tanggal={maju(t, 3100, 700)}
          ketua={maju(t, 4100, LAMA_TTD)}
          sorot={t < 2500 ? [barisPanitia(KAPRODI) - 18, 26] : [461, 101]}
        />
      </Kamera>
    ),
  },
  {
    judul: "Lanjut ke Sekjur, lalu Kajur",
    keterangan: "Sekjur di nomor 2, lalu Kajur di nomor 1. Berkas boleh dititip di ruang Kajur, tetapi tidak di ruang Sekjur.",
    lama: 5600,
    Gambar: ({ t }) => {
      const sekjur = ditambah(ditambah(LENGKAP, KAPRODI, 1), SEKJUR, maju(t, 800, LAMA_TTD));
      return (
        <Kamera atas={LIHAT_PANITIA}>
          <Kertas
            seminar={seminar}
            waktu={1}
            nilai={DITULIS}
            tanggal={1}
            ketua={1}
            ttd={ditambah(sekjur, KAJUR, maju(t, 2300, LAMA_TTD))}
            sorot={[barisPanitia(t < 2000 ? SEKJUR : KAJUR) - 18, 26]}
          />
        </Kamera>
      );
    },
  },
  {
    judul: "Terakhir, stempel",
    keterangan: "Di ruang Admin PTIK, juga untuk mahasiswa Tekom. Stempelnya mengenai tanda tangan Ketua Panitia.",
    lama: 4600,
    Gambar: ({ t }) => (
      <Kamera atas={LIHAT_BAWAH}>
        <Kertas seminar={seminar} waktu={1} nilai={DITULIS} tanggal={1} ketua={1} stempel={maju(t, 1200, 350)} ttd={PANITIA.map(() => 1)} />
      </Kamera>
    ),
  },
  {
    judul: "Periksa, lalu scan",
    keterangan: "Berita acara sah bila ditandatangani 2 pembimbing, 2 penguji, dan 1 pejabat. Setelah lengkap, unggah di MY SAMS.",
    lama: 7000,
    Gambar: ({ t }) => (
      <>
        <Kamera dekat={1 - maju(t, 2400, 900)} atas={LIHAT_BAWAH} kiri={38}>
          <Kertas
            seminar={seminar}
            waktu={1}
            nilai={DITULIS}
            tanggal={1}
            ketua={1}
            stempel={1}
            ttd={PANITIA.map(() => 1)}
            sorot={t < 2400 ? [565, 32] : undefined}
          />
        </Kamera>
        {["TTD 4 dosen", "Nilai ditanyakan", "Ketua prodi", "Sekjur", "Kajur", "Stempel"].map((isi, i) => {
          const n = maju(t, 3400 + i * 260, 300);
          return (
            <g key={isi} opacity={n}>
              <Centang x={216} y={53 + i * 32} n={n} r={8} />
              <Teks x={232} y={57.5 + i * 32} besar={13} tebal>
                {isi}
              </Teks>
            </g>
          );
        })}
      </>
    ),
  },
];

export const ADEGAN_TTD_BERITA_ACARA = { proposal: buat("proposal"), hasil: buat("hasil") };
