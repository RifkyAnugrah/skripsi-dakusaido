import type { KodeDenah } from "@/lib/alur";
import type { KodeProdi } from "@/lib/pejabat";
import { Centang, halus, LEBAR, maju, Teks, TINGGI, type Adegan } from "./adegan-bagian";

/**
 * Denah Jurusan JTIK, disusun dari foto tangga, lobi, dan kedua lorongnya. Tidak berskala: yang mengikuti
 * aslinya adalah urutan dan sisi pintunya, bukan jaraknya.
 */
type Titik = [x: number, y: number];
export type Ruang = "perpus" | "lab" | "admin-ptik" | "admin-tekom" | "sekjur" | "kaprodi" | "kajur" | "dosen";
export type PintuMasuk = "depan" | "belakang";

/** Tengah lorong, dan ujung tangga di lobi lantai 2. */
const LORONG = 166;
const TANGGA_ATAS: Titik = [146, 262];

type Isi = {
  kotak: [x: number, y: number, lebar: number, tinggi: number];
  /** Titik berhenti, sedikit di dalam pintunya. */
  tiba: Titik;
  nama: string[];
  /** Baris pertama namanya, dan letak pin tujuannya. */
  yNama: number;
  pin: Titik;
  judul: string;
  arah: string;
  keterangan: string;
  /** Boleh tidaknya menitip berkas saat orangnya tidak ada; kosong berarti tidak berlaku. */
  titip?: boolean;
  /** Pemberitahuan yang tertempel di pintunya. */
  papan?: string[];
};

const RUANG: Record<Ruang, Isi> = {
  perpus: {
    kotak: [62, 74, 52, 72],
    tiba: [88, 137],
    nama: ["Perpus"],
    yNama: 113,
    pin: [88, 90],
    judul: "Perpustakaan JTIK",
    arah: "Lorong kiri, pintu pertama di kanan",
    keterangan: "Masuk ke lorong kiri dari lobi. Perpustakaan ada di pintu pertama sebelah kanan.",
  },
  lab: {
    kotak: [8, 74, 52, 72],
    tiba: [34, 137],
    nama: ["Lab", "AE.208"],
    yNama: 110,
    pin: [34, 90],
    judul: "Lab JTIK",
    arah: "Lorong kiri, pintu kedua di kanan",
    keterangan: "Di lorong kiri, tepat setelah perpustakaan. Ruang kepala laboratorium bernomor AE.208.",
  },
  "admin-ptik": {
    kotak: [178, 74, 52, 72],
    tiba: [204, 137],
    nama: ["Admin", "PTIK"],
    yNama: 110,
    pin: [204, 90],
    judul: "Admin PTIK",
    arah: "Lorong kanan, pintu pertama di kiri",
    keterangan: "Tempat tanda tangan ketua prodi PTIK dan stempel untuk kedua prodi (AE.211). Berkasmu boleh dititip di sini.",
    titip: true,
  },
  "admin-tekom": {
    kotak: [178, 186, 52, 72],
    tiba: [215, 197],
    nama: ["Admin", "Tekom", "AE.212"],
    yNama: 226,
    pin: [191, 204],
    judul: "Admin dan ketua prodi Tekom",
    arah: "Lorong kanan, pintu pertama di kanan",
    keterangan: "Ketua prodi Tekom tanda tangan di sini (AE.212). Berkasmu boleh dititip, tetapi stempelnya di Admin PTIK.",
    titip: true,
  },
  sekjur: {
    kotak: [232, 74, 52, 72],
    tiba: [258, 137],
    nama: ["Sekjur"],
    yNama: 113,
    pin: [258, 90],
    judul: "Sekretaris jurusan",
    arah: "Lorong kanan, pintu kedua di kiri",
    keterangan: "Tepat setelah Admin PTIK. Berkas tidak bisa dititip, jadi temui langsung sambil membawa naskahmu.",
    titip: false,
    papan: ["Syarat paraf: bawa naskah sesuai panduan skripsi", "Jam istirahat 12.00–13.00 WITA", "Tutup kembali pintunya"],
  },
  kaprodi: {
    kotak: [272, 186, 54, 72],
    tiba: [313, 197],
    nama: ["Kaprodi", "PTIK", "AE.214"],
    yNama: 226,
    pin: [285, 204],
    judul: "Ketua prodi PTIK",
    arah: "Lorong kanan, sebelah kanan sebelum Kajur",
    keterangan: "Di sebelah kanan lorong kanan (AE.214). Kalau hanya perlu tanda tangan, urus di ruang Admin PTIK (AE.211).",
  },
  kajur: {
    kotak: [328, 186, 54, 72],
    tiba: [341, 197],
    nama: ["Kajur"],
    yNama: 232,
    pin: [368, 206],
    judul: "Ketua jurusan",
    arah: "Lorong kanan, sebelah kanan sebelum sekat",
    keterangan: "Bersebelahan dengan ketua prodi PTIK. Kalau Pak Kajur tidak ada, taruh berkasmu dengan rapi di atas mejanya.",
    titip: true,
  },
  dosen: {
    kotak: [386, 74, 60, 72],
    tiba: [412, 137],
    nama: ["Dosen", "AE.218"],
    yNama: 110,
    pin: [416, 90],
    judul: "Ruang dosen",
    arah: "Lorong kanan, sebelah kiri setelah sekat",
    keterangan: "Terus di lorong kanan sampai melewati sekat teralis. Ruang dosen (AE.218) ada di pintu pertama sebelah kiri.",
  },
};

/** Ruangan yang tampil di denah tetapi bukan tujuan; yang tanpa nama belum diketahui isinya. */
const LAINNYA: { kotak: Isi["kotak"]; nama?: string[]; pintu?: number }[] = [
  { kotak: [286, 74, 98, 72], nama: ["Ruang Ujian", "AE.215"], pintu: 302 },
  { kotak: [232, 186, 38, 72] },
];

/** Lobi beserta kedua lorongnya, dengan celah ke tangga di bawah. */
const LANTAI = "M132 250H114V186H8V146H114V118L128 104H164L178 118V146H446V186H178V250H160";
/** Sekat teralis yang memotong lorong kanan; di tengahnya terbuka. */
const SEKAT = 384;

const panjang = (jalur: Titik[]) => jalur.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - jalur[i][0], y - jalur[i][1]), 0);
const rute = (jalur: Titik[]) => `M${jalur.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;

/** Bagian jalur yang sudah dilalui sejauh `jarak`, dan arah hadapnya dalam derajat. */
function lalui(jalur: Titik[], jarak: number): { lewat: Titik[]; hadap: number } {
  const lewat: Titik[] = [jalur[0]];
  let hadap = 0;
  for (let i = 1; i < jalur.length; i++) {
    const [[x0, y0], [x1, y1]] = [jalur[i - 1], jalur[i]];
    const ruas = Math.hypot(x1 - x0, y1 - y0);
    if (ruas === 0) continue;
    hadap = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    if (jarak < ruas) {
      lewat.push([x0 + ((x1 - x0) * jarak) / ruas, y0 + ((y1 - y0) * jarak) / ruas]);
      break;
    }
    lewat.push([x1, y1]);
    jarak -= ruas;
  }
  return { lewat, hadap };
}

const NamaRuang = ({ kotak: [x, , lebar], nama, y, redup = false }: { kotak: Isi["kotak"]; nama: string[]; y: number; redup?: boolean }) =>
  nama.map((baris, i) => (
    <Teks key={baris} x={x + lebar / 2} y={y + i * 13} besar={i > 0 && baris.startsWith("AE") ? 10.5 : 12} tebal tengah warna={redup || baris.startsWith("AE") ? "fill-redup" : "fill-tinta"}>
      {baris}
    </Teks>
  ));

/** Celah pintu di dinding lorong; ruangan di atas lorong pintunya di dinding atas. */
const Pintu = ({ x, diAtas, tuju = false }: { x: number; diAtas: boolean; tuju?: boolean }) => (
  <path d={`M${x - 10} ${LORONG + (diAtas ? -20 : 20)}h20`} strokeWidth={4} className={tuju ? "stroke-utama" : "stroke-redup"} />
);

const Pin = ({ di: [x, y], t }: { di: Titik; t: number }) => (
  <g transform={`translate(${x} ${(y - Math.abs(Math.sin(t / 260)) * 4).toFixed(1)})`}>
    <path d="M0 9C-5 3-7 .5-7-3a7 7 0 0 1 14 0C7 .5 5 3 0 9Z" className="fill-utama" />
    <circle cy={-3} r={2.6} className="fill-atas-utama" />
  </g>
);

type Arah = "atas" | "kiri" | "kanan" | "putar" | "tangga";
const PANAH = "M28 31V18m-5 5 5-5 5 5";
const GAMBAR_ARAH: Record<Arah, { d: string; putar?: number }> = {
  atas: { d: PANAH },
  kiri: { d: PANAH, putar: -90 },
  kanan: { d: PANAH, putar: 90 },
  putar: { d: "M22 31v-8a5 5 0 0 1 10 0v7m-4-4 4 4 4-4" },
  tangga: { d: "M20 31h5v-4.5h5V22h5v-4.5h3" },
};

/** Petunjuk arah di atas denah, seperti di aplikasi peta. */
const Petunjuk = ({ arah, tiba, titip, children }: { arah: Arah; tiba: boolean; titip?: boolean; children: string }) => (
  <g>
    <rect x={8} y={8} width={LEBAR - 16} height={32} rx={10} className="fill-aksi" />
    <path
      d={tiba ? "m22 24.5 4 4 8-8.5" : GAMBAR_ARAH[arah].d}
      transform={!tiba && GAMBAR_ARAH[arah].putar ? `rotate(${GAMBAR_ARAH[arah].putar} 28 24.5)` : undefined}
      fill="none"
      stroke="#fff"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <text x={45} y={28.5} fontSize={12.5} fontWeight={700} fill="#fff">
      {children}
    </text>
    {tiba && titip !== undefined && (
      <>
        <rect x={LEBAR - 15 - (titip ? 78 : 104)} y={14} width={titip ? 78 : 104} height={20} rx={10} fill="#fff" />
        <text x={LEBAR - 15 - (titip ? 39 : 52)} y={28} fontSize={11} fontWeight={700} textAnchor="middle" className="fill-aksi">
          {titip ? "Bisa dititip" : "Tidak bisa dititip"}
        </text>
      </>
    )}
  </g>
);

/** Muncul setelah sampai, di bawah lorong supaya ruang tujuannya tetap terlihat. */
const Papan = ({ isi, muncul }: { isi: string[]; muncul: number }) => (
  <g opacity={muncul} transform={`translate(0 ${((1 - muncul) * 10).toFixed(1)})`}>
    <rect x={14} y={174} width={LEBAR - 28} height={78} rx={10} strokeWidth={1.4} className="fill-kartu stroke-garis-tegas" />
    <Teks x={28} y={193} besar={11.5} tebal warna="fill-redup">
      Tertulis di pintunya
    </Teks>
    {isi.map((baris, i) => (
      <g key={baris}>
        <circle cx={31} cy={206 + i * 16} r={2.4} className="fill-utama" />
        <Teks x={40} y={210 + i * 16} besar={12} tebal>
          {baris}
        </Teks>
      </g>
    ))}
  </g>
);

/** Rute, bagian yang sudah dilalui, dan titik yang berjalan. */
function Pejalan({ t, jalur, berangkat, sampai }: { t: number; jalur: Titik[]; berangkat: number; sampai: number }) {
  const { lewat, hadap } = lalui(jalur, panjang(jalur) * maju(t, berangkat, sampai - berangkat));
  const [x, y] = lewat[lewat.length - 1];
  const riak = maju(t, sampai, 700);
  return (
    <>
      <path d={rute(jalur)} fill="none" strokeWidth={3} strokeLinecap="round" strokeDasharray="0 7" className="stroke-tautan" />
      <path d={rute(lewat)} fill="none" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" className="stroke-utama" />
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
        {riak > 0 && riak < 1 && <circle r={8 + riak * 16} fill="none" strokeWidth={2.5} opacity={1 - riak} className="stroke-utama" />}
        <circle r={8} strokeWidth={2} stroke="#fff" className="fill-aksi" />
        <path d="M4.4 0-2.8-3.8-1.2 0-2.8 3.8Z" transform={`rotate(${hadap.toFixed(0)})`} fill="#fff" />
      </g>
    </>
  );
}

/** Anak tangga, dari `y` ke bawah. */
const AnakTangga = ({ x, y, lebar, jumlah, jarak }: { x: number; y: number; lebar: number; jumlah: number; jarak: number }) => (
  <path d={Array.from({ length: jumlah }, (_, i) => `M${x} ${y + i * jarak}h${lebar}`).join("")} strokeWidth={1.4} className="stroke-garis-tegas" />
);

/** Skala dan letak atas saat seluruh denah tampil, dan saat mengikuti jalannya. */
const JAUH = { skala: 0.793, atas: 66 };
const DEKAT = { skala: 1.13, atas: 46 };
const LEBAR_DENAH = LEBAR / JAUH.skala;

function Denah({
  t,
  jalur,
  berangkat,
  sampai,
  dekat,
  tujuan,
}: {
  t: number;
  jalur: Titik[];
  berangkat: number;
  sampai: number;
  /** 0 = seluruh denah tampil, 1 = mengikuti jalannya. */
  dekat: number;
  tujuan: Ruang;
}) {
  const { lewat } = lalui(jalur, panjang(jalur) * maju(t, berangkat, sampai - berangkat));
  const [x] = lewat[lewat.length - 1];
  const tiba = maju(t, sampai, 300);
  const skala = JAUH.skala + (DEKAT.skala - JAUH.skala) * dekat;
  const atas = JAUH.atas + (DEKAT.atas - JAUH.atas) * dekat;
  // Pandangannya mengikuti yang berjalan, tetapi tidak pernah melewati tepi denah.
  const tepi = LEBAR / 2 / skala;
  const tengah = Math.min(Math.max(x, tepi), LEBAR_DENAH - tepi);
  return (
    <>
      <rect width={LEBAR} height={TINGGI} className="fill-kunci" />
      <g transform={`translate(${(LEBAR / 2 - tengah * skala).toFixed(2)} ${(atas - 72 * skala).toFixed(2)}) scale(${skala.toFixed(4)})`}>
        <path d={LANTAI} strokeWidth={2} strokeLinejoin="round" className="fill-latar stroke-garis-tegas" />
        {LAINNYA.map(({ kotak, nama, pintu }) => (
          <g key={kotak.join()}>
            <rect x={kotak[0]} y={kotak[1]} width={kotak[2]} height={kotak[3]} strokeWidth={1.4} className={nama ? "fill-kartu stroke-garis-tegas" : "fill-kunci stroke-garis-tegas"} />
            {pintu && <Pintu x={pintu} diAtas={kotak[1] < LORONG} />}
            {nama && <NamaRuang kotak={kotak} nama={nama} y={110} redup />}
          </g>
        ))}
        <path d={`M${SEKAT} 146v9M${SEKAT} 177v9`} strokeWidth={4} className="stroke-redup" />
        <path d={`M${SEKAT} 157v18`} strokeWidth={1.4} strokeDasharray="2 3" className="stroke-redup" />
        <path d="M446 155v22" strokeWidth={4} className="stroke-redup" />
        {(Object.keys(RUANG) as Ruang[]).map((kode) => {
          const { kotak, nama, yNama, tiba: diPintu } = RUANG[kode];
          const tuju = kode === tujuan;
          return (
            <g key={kode}>
              <rect x={kotak[0]} y={kotak[1]} width={kotak[2]} height={kotak[3]} strokeWidth={1.4} className="fill-kartu stroke-garis-tegas" />
              {tuju && <rect x={kotak[0] + 1} y={kotak[1] + 1} width={kotak[2] - 2} height={kotak[3] - 2} strokeWidth={2} className="fill-utama/20 stroke-tautan" />}
              <Pintu x={diPintu[0]} diAtas={kotak[1] < LORONG} tuju={tuju} />
              <NamaRuang kotak={kotak} nama={nama} y={yNama} />
            </g>
          );
        })}
        <Teks x={146} y={122} besar={11} tebal tengah warna="fill-redup">
          Lobi
        </Teks>
        <rect x={140} y={129} width={12} height={12} rx={2} className="fill-redup" />
        <path d="M132 250v34M160 250v34" strokeWidth={2} strokeLinecap="round" className="stroke-garis-tegas" />
        <AnakTangga x={132} y={256} lebar={28} jumlah={5} jarak={6.5} />
        <Teks x={167} y={276} besar={11.5} tebal warna="fill-redup">
          Tangga
        </Teks>

        {tiba > 0 ? <Centang x={RUANG[tujuan].pin[0]} y={RUANG[tujuan].pin[1]} n={tiba} r={8} /> : <Pin di={RUANG[tujuan].pin} t={t} />}
        <Pejalan t={t} jalur={jalur} berangkat={berangkat} sampai={sampai} />
      </g>
    </>
  );
}

/** Lobi dan ruang tangganya. Di lantai 1 bawahnya terbuka ke pintu belakang, di atasnya bordes. */
const LANTAI_TANGGA = "H128V132H84L70 118V72L86 56H274L290 72V118L276 132H230V238H";
const LORONG_BAWAH = 152.5;
const TANGGA_PERTAMA = 205.5;
const KAKI_TANGGA: Titik = [TANGGA_PERTAMA, 130];

const MASUK_LEWAT: Record<PintuMasuk, { jalur: Titik[]; sampai: number; keterangan: string; petunjuk: (t: number) => [Arah, string] }> = {
  depan: {
    jalur: [[180, 58], [180, 96], [TANGGA_PERTAMA, 114], KAKI_TANGGA],
    sampai: 3400,
    keterangan: "Pintu depannya pintu kaca. Tangganya langsung terlihat di seberang lobi. Denahnya tidak berskala.",
    petunjuk: () => ["atas", "Lurus ke tangga di seberang lobi"],
  },
  belakang: {
    jalur: [[LORONG_BAWAH, 252], [LORONG_BAWAH, 112], [TANGGA_PERTAMA, 112], KAKI_TANGGA],
    sampai: 4000,
    keterangan: "Jalan lurus melewati bawah tangga, lalu putar balik ke kanan sampai ke kaki tangga. Denahnya tidak berskala.",
    petunjuk: (t) => (t < 1900 ? ["atas", "Masuk lewat pintu belakang"] : ["putar", "Putar balik ke kanan"]),
  },
};

const NamaLantai1 = () => (
  <Teks x={112} y={91} besar={12} tebal tengah>
    Lobi lantai 1
  </Teks>
);

function masukGedung(pintu: PintuMasuk): Adegan {
  const { jalur, sampai, keterangan, petunjuk } = MASUK_LEWAT[pintu];
  return {
    judul: `Masuk lewat pintu ${pintu}`,
    keterangan,
    lama: sampai + 2200,
    Gambar: ({ t }) => {
      const [arah, teks] = petunjuk(t);
      const warna = (p: PintuMasuk) => (p === pintu ? "stroke-utama" : "stroke-redup");
      return (
        <>
          <rect width={LEBAR} height={TINGGI} className="fill-kunci" />
          <path d={`M139 238${LANTAI_TANGGA}166`} strokeWidth={2} strokeLinejoin="round" className="fill-latar stroke-garis-tegas" />
          <path d="M156 56h48" strokeWidth={4} className={warna("depan")} />
          <Teks x={212} y={51} besar={11} tebal warna={pintu === "depan" ? "fill-tinta" : "fill-redup"}>
            Pintu depan
          </Teks>
          <NamaLantai1 />
          <rect x={181} y={140} width={49} height={98} className="fill-kartu" />
          <AnakTangga x={181} y={140} lebar={49} jumlah={9} jarak={9.5} />
          <path d="M181 140v98" strokeWidth={2.4} className="stroke-garis-tegas" />
          <Teks x={238} y={186} besar={12} tebal>
            Tangga
          </Teks>
          <path d="M139 233v10M166 233v10" strokeWidth={4} strokeLinecap="round" className={warna("belakang")} />
          <Teks x={174} y={256} besar={11} tebal warna={pintu === "belakang" ? "fill-tinta" : "fill-redup"}>
            Pintu belakang
          </Teks>
          <Pejalan t={t} jalur={jalur} berangkat={1000} sampai={sampai} />
          <Petunjuk arah={arah} tiba={t >= sampai}>
            {t >= sampai ? "Sampai di kaki tangga" : teks}
          </Petunjuk>
        </>
      );
    },
  };
}

const NAIK_TANGGA: Adegan = {
  judul: "Naik ke lantai 2",
  keterangan: "Naik sampai dinding roster, belok kanan, lalu naik lagi ke lobi JTIK. Penandanya tiang kayu besar di tengah lobi.",
  lama: 7400,
  Gambar: ({ t }) => {
    const sampai = 5000;
    const atas = maju(t, 3300, 700);
    return (
      <>
        <rect width={LEBAR} height={TINGGI} className="fill-kunci" />
        <path d={`M128 238${LANTAI_TANGGA}128Z`} strokeWidth={2} strokeLinejoin="round" className="fill-latar stroke-garis-tegas" />
        <g opacity={1 - atas}>
          <NamaLantai1 />
        </g>
        <g opacity={atas}>
          <Teks x={180} y={78} besar={12} tebal tengah>
            Lobi lantai 2
          </Teks>
          <rect x={174} y={86} width={12} height={12} rx={2} className="fill-redup" />
          <Teks x={192} y={96} besar={10.5} warna="fill-redup">
            Tiang kayu
          </Teks>
        </g>
        <rect x={129} y={140} width={100} height={76} className="fill-kartu" />
        <AnakTangga x={129} y={140} lebar={100} jumlah={9} jarak={9.5} />
        <path d="M179 138v78" strokeWidth={4} className="stroke-garis-tegas" />
        <path d="M132 238h95" strokeWidth={6} strokeDasharray="5 3" className="stroke-redup" />
        <Teks x={238} y={232} besar={12} tebal>
          Dinding roster
        </Teks>
        <Pejalan t={t} jalur={[KAKI_TANGGA, [TANGGA_PERTAMA, 225], [LORONG_BAWAH, 225], [LORONG_BAWAH, 112]]} berangkat={900} sampai={sampai} />
        <Petunjuk arah="tangga" tiba={t >= sampai}>
          {t >= sampai ? "Sampai di lobi JTIK, lantai 2" : t < 3300 ? "Naik, lalu belok kanan" : "Naik lagi ke lantai 2"}
        </Petunjuk>
      </>
    );
  },
};

/** `pertama`: baru tiba dari tangga, jadi seluruh denahnya ditampilkan dulu. */
function menuju(ruang: Ruang, dari: Titik, pertama: boolean, khusus?: Pick<Isi, "judul" | "arah" | "keterangan">): Adegan {
  const { tiba, titip, papan } = RUANG[ruang];
  const { judul, arah, keterangan } = khusus ?? RUANG[ruang];
  // `arah` ditulis dari lobi, jadi tidak berlaku saat berbalik di lorong kanan.
  const berbalik = !pertama && dari[0] > TANGGA_ATAS[0] && tiba[0] < dari[0];
  const jalur: Titik[] = [dari, [dari[0], LORONG], [tiba[0], LORONG], tiba];
  const berangkat = pertama ? 1800 : 900;
  const sampai = berangkat + Math.max(panjang(jalur) * 14, 1400);
  return {
    judul,
    keterangan,
    lama: Math.round(sampai + (papan ? 5500 : 2800)),
    Gambar: ({ t }) => (
      <>
        <Denah t={t} jalur={jalur} berangkat={berangkat} sampai={sampai} dekat={pertama ? halus(maju(t, 1500, 1200)) : 1} tujuan={ruang} />
        {papan && t >= sampai && <Papan isi={papan} muncul={halus(maju(t, sampai + 300, 400))} />}
        <Petunjuk arah={tiba[0] < dari[0] ? "kiri" : "kanan"} tiba={t >= sampai} titip={khusus ? undefined : titip}>
          {t < sampai ? (berbalik && !khusus ? `Kembali ke arah lobi, menuju ${NAMA_RUANG[ruang]}` : arah) : khusus ? khusus.judul : `Sampai: ${NAMA_RUANG[ruang]}`}
        </Petunjuk>
      </>
    ),
  };
}

/** Nama pendeknya, untuk pilihan tujuan dan petunjuk di atas denah. */
export const NAMA_RUANG: Record<Ruang, string> = {
  perpus: "Perpus JTIK",
  lab: "Lab JTIK",
  "admin-ptik": "Admin PTIK",
  "admin-tekom": "Admin Tekom",
  sekjur: "Sekjur",
  kaprodi: "Kaprodi PTIK",
  kajur: "Kajur",
  dosen: "Ruang dosen",
};

/** "admin" mengikuti prodi mahasiswanya, "stempel" selalu di Admin PTIK, dan "nilai" di ruang dosen. */
type Singgah = Ruang | "admin" | "stempel" | "nilai";

const RUTE: Record<KodeDenah, Singgah[]> = {
  semua: Object.keys(NAMA_RUANG) as Ruang[],
  perpus: ["perpus"],
  lab: ["lab"],
  admin: ["admin"],
  "ttd-kaprodi": ["admin", "stempel"],
  sekjur: ["sekjur"],
  dosen: ["dosen"],
  kajur: ["kajur", "stempel"],
  pengesahan: ["admin", "sekjur", "kajur", "stempel"],
  "tanda-tangan": ["nilai", "admin", "sekjur", "kajur", "stempel"],
};

/** Dua adegan pertama selalu masuk gedung dan naik tangga. */
export const ADEGAN_LANTAI_2 = 2;

/** Adegan pertama yang rutenya bergantung pada prodi, atau -1 bila tidak ada. */
export function adeganProdi(kode: KodeDenah): number {
  const i = RUTE[kode].indexOf("admin");
  return i < 0 ? i : i + ADEGAN_LANTAI_2;
}

/** Persinggahan yang keterangannya berbeda dari keterangan ruangannya. */
const KHUSUS: Partial<Record<Singgah, Pick<Isi, "judul" | "arah" | "keterangan">>> = {
  stempel: {
    judul: "Stempel di Admin PTIK",
    arah: "Terakhir, ke Admin PTIK",
    keterangan: "Setelah tanda tangannya lengkap, minta stempel di sini. Berlaku untuk mahasiswa PTIK maupun Tekom.",
  },
  nilai: {
    judul: "Tanda tangan dan nilai dosen",
    arah: RUANG.dosen.arah,
    keterangan: "Di ruang dosen (AE.218). Tanyakan juga nilainya: ditulis di berita acara, atau diinput dosennya lewat MY SAMS?",
  },
};

/** Dari pintu masuk naik ke lantai 2, lalu singgah di tiap ruangan sesuai urutannya. */
export function adeganDenah(kode: KodeDenah, masuk: PintuMasuk, prodi: KodeProdi, tujuan?: Ruang): Adegan[] {
  let dari = TANGGA_ATAS;
  return [
    masukGedung(masuk),
    NAIK_TANGGA,
    ...(tujuan ? [tujuan] : RUTE[kode]).flatMap((s, i) => {
      const ruang = s === "admin" ? (`admin-${prodi}` as const) : s === "stempel" ? "admin-ptik" : s === "nilai" ? "dosen" : s;
      const { tiba } = RUANG[ruang];
      // Ketua prodi PTIK tanda tangan di tempat stempelnya, jadi tidak perlu pindah ruangan.
      if (dari === tiba) return [];
      const adegan = menuju(ruang, dari, i === 0, KHUSUS[s]);
      dari = tiba;
      return adegan;
    }),
  ];
}
