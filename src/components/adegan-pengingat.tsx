import { Centang, halus, IkonJam, maju, Teks, type Adegan } from "./adegan-bagian";
import type { Seminar } from "./adegan-berita-acara";
import { HIJAU } from "./adegan-my-sams";
import { JADWAL, NAMA_SEMINAR } from "./adegan-undangan";
import { PesanKu, WHATSAPP } from "./adegan-whatsapp";

/** Yang dilakukan setelah undangan terkirim. Dipakai di animasi mendaftar dan mengirim undangan. */
const pengingat = (seminar: Seminar): { kapan: string; ke: string; pesan: string[] }[] => {
  const acara = `${NAMA_SEMINAR[seminar]} saya`;
  const pukul = `pukul ${JADWAL[seminar].jam} WITA.`;
  return [
    { kapan: "H-2", ke: "ke-1", pesan: ["Izin mengingatkan, Bapak/Ibu.", `${acara} lusa,`, pukul] },
    { kapan: "H-1", ke: "ke-2", pesan: ["Izin mengingatkan, Bapak/Ibu.", `${acara} besok,`, pukul] },
    { kapan: "Hari H", ke: "ke-3", pesan: ["Izin mengingatkan, Bapak/Ibu.", `${acara} hari ini,`, pukul] },
    { kapan: "Pembukaan", ke: "sekali lagi", pesan: ["Izin menyampaikan, Bapak/Ibu.", "Seminarnya sudah dibuka.", "Mohon bergabung di Zoom."] },
  ];
};

const JEDA_PENGINGAT = 1700;

function Ingatkan({ t, seminar }: { t: number; seminar: Seminar }) {
  const daftar = pengingat(seminar);
  const kini = Math.min(Math.max(Math.floor((t - 300) / JEDA_PENGINGAT), 0), daftar.length - 1);
  return (
    <>
      <Teks x={18} y={44} besar={11.5} tebal warna="fill-tautan">
        {daftar[kini].kapan}
      </Teks>
      <PesanKu key={kini} x={98} y={34} lebar={248} isi={daftar[kini].pesan} n={halus(maju(t, 300 + kini * JEDA_PENGINGAT, 300))} />
      <path d="M48 144h264" strokeWidth={2.6} className="stroke-kunci" />
      <path d={`M48 144h${(264 * maju(t, 300, 3 * JEDA_PENGINGAT)).toFixed(1)}`} strokeWidth={2.6} className="stroke-utama" />
      {daftar.map(({ kapan, ke }, i) => {
        const x = 48 + i * 88;
        const n = maju(t, 300 + i * JEDA_PENGINGAT, 300);
        return (
          <g key={kapan}>
            <circle cx={x} cy={144} r={i === kini ? 13 : 11} className={n > 0 ? "fill-utama" : "fill-kunci"} />
            <path
              d={`M${x - 5} 146.4h10q-1.8-1.6-1.8-4.6a3.2 3.2 0 0 0-6.4 0q0 3-1.8 4.6M${x - 1.4} 149.2h2.8`}
              fill="none"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={n > 0 ? "stroke-atas-utama" : "stroke-redup"}
            />
            <Teks x={x} y={175} besar={11.5} tebal tengah>
              {kapan}
            </Teks>
            <Teks x={x} y={190} besar={10} tengah>
              {i < 3 ? `Pengingat ${ke}` : "Ingatkan lagi"}
            </Teks>
          </g>
        );
      })}
      <g opacity={maju(t, 300 + JEDA_PENGINGAT, 300)}>
        <path d="M136 197v9" strokeWidth={1.4} className="stroke-garis-tegas" />
        <rect x={62} y={206} width={148} height={26} rx={13} className="fill-kartu stroke-garis-tegas" />
        <Teks x={136} y={222.5} besar={10} tebal tengah>
          Ingatkan Sekjur juga
        </Teks>
      </g>
    </>
  );
}

const buatPengingat = (seminar: Seminar): Adegan => ({
  judul: "Ingatkan dosenmu 3 kali",
  keterangan: "Kirim pengingat di H-2, H-1, dan hari H. Setelah seminar dibuka, ingatkan sekali lagi.",
  lama: 7400,
  alamat: WHATSAPP,
  Gambar: ({ t }) => <Ingatkan t={t} seminar={seminar} />,
});

export const INGATKAN_DOSEN = { proposal: buatPengingat("proposal"), hasil: buatPengingat("hasil") };

/** `hadir`: milidetik saat dosennya masuk; yang kosong belum datang. */
const PESERTA: { nama: string; hadir?: number }[] = [
  { nama: "Pembimbing I", hadir: 1000 },
  { nama: "Pembimbing II" },
  { nama: "Penguji I", hadir: 2400 },
  { nama: "Penguji II" },
];

const Mulai = ({ t }: { t: number }) => {
  const mulai = halus(maju(t, 3600, 400));
  return (
    <>
      {PESERTA.map(({ nama, hadir }, i) => {
        const n = hadir ? maju(t, hadir, 300) : 0;
        const [x, y] = [16 + (i % 2) * 168, 32 + Math.floor(i / 2) * 78];
        return (
          <g key={nama}>
            <rect x={x} y={y} width={160} height={70} rx={9} strokeWidth={n > 0 ? 2 : 1} className={n > 0 ? "fill-utama/20 stroke-tautan" : "fill-kunci stroke-garis"} />
            <g opacity={0.45 + n * 0.55}>
              <circle cx={x + 28} cy={y + 35} r={17} className="fill-kartu stroke-garis-tegas" />
              <path d={`M${x + 28} ${y + 34}a5.4 5.4 0 1 0 0-10.8 5.4 5.4 0 0 0 0 10.8M${x + 17.5} ${y + 46}q2-7.4 10.5-7.4t10.5 7.4`} fill="none" strokeWidth={1.6} strokeLinecap="round" className="stroke-tinta" />
            </g>
            <Teks x={x + 54} y={y + 32} besar={11.5} tebal>
              {nama}
            </Teks>
            {n > 0 ? <Centang x={x + 60} y={y + 47} n={n} r={6} /> : <IkonJam x={x + 60} y={y + 47} />}
            <Teks x={x + 71} y={y + 50.5} besar={10}>
              {n > 0 ? "Hadir" : "Belum hadir"}
            </Teks>
          </g>
        );
      })}
      <rect x={16} y={192} width={328} height={56} rx={10} className="fill-kartu stroke-garis" opacity={1 - mulai} />
      <g opacity={1 - mulai}>
        <Teks x={180} y={216} besar={11.5} tebal tengah>
          Menunggu dosen hadir
        </Teks>
        <Teks x={180} y={233} tengah>
          Minimal 1 pembimbing dan 1 penguji
        </Teks>
      </g>
      {mulai > 0 && (
        <g opacity={mulai}>
          <rect x={16} y={192} width={328} height={56} rx={10} fill={HIJAU} />
          <text x={180} y={216} fontSize={13} fontWeight={800} textAnchor="middle" fill="#fff">
            Seminar bisa dimulai
          </text>
          <text x={180} y={234} fontSize={10.5} fontWeight={500} textAnchor="middle" fill="#fff">
            1 pembimbing dan 1 penguji sudah hadir
          </text>
        </g>
      )}
    </>
  );
};

export const SEMINAR_DIMULAI: Adegan = {
  judul: "Kapan seminar bisa dimulai",
  keterangan: "Kalau minimal 1 pembimbing dan 1 penguji sudah hadir. Berita acaranya tetap perlu tanda tangan keempat dosen.",
  lama: 5800,
  alamat: "zoom.us",
  Gambar: Mulai,
};
