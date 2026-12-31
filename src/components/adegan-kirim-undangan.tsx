import { CONTOH } from "@/lib/contoh";
import { Centang, halus, Kursor, maju, PilihBerkas, Teks, type Adegan } from "./adegan-bagian";
import type { Seminar } from "./adegan-berita-acara";
import { sedang } from "./adegan-my-sams";
import { INGATKAN_DOSEN, SEMINAR_DIMULAI } from "./adegan-pengingat";
import { NAMA_SEMINAR } from "./adegan-undangan";
import { Gelembung, KartuPdf, KolomPesan, Obrolan, PesanKu, sedangDiketik, TeksAdmin, Terkirim } from "./adegan-whatsapp";

/** Peragaan mengirim undangan dan naskah ke dosen di tiruan WhatsApp. Semua isinya contoh. */
const DOSEN = "Dosen Penguji 1";

const CATATAN = ["Catatan yang harus diperhatikan:", "1. Kirim minimal 2 hari sebelum seminar.", "2. Teks undangan di atas jangan diubah."];

function PesanAdmin({ t, seminar }: { t: number; seminar: Seminar }) {
  const menu = maju(t, 3300, 200) - maju(t, 4700, 200);
  const disalin = maju(t, 4800, 300);
  return (
    <Obrolan nama="Admin JTIK">
      <Gelembung x={12} y={58} lebar={276} tinggi={82} />
      {t > 3200 && <rect x={12} y={58} width={276} height={82} rx={9} className="fill-utama/20" />}
      <TeksAdmin x={22} y={75} seminar={seminar} />
      <g opacity={maju(t, 900, 300)}>
        <Gelembung x={12} y={148} lebar={276} tinggi={52} />
        {CATATAN.map((baris, i) => (
          <Teks key={baris} x={22} y={165 + i * 13} besar={10} tebal={!i}>
            {baris}
          </Teks>
        ))}
      </g>
      <KolomPesan isi={[]} />
      {menu > 0 && (
        <g opacity={menu}>
          <rect x={214} y={104} width={96} height={56} rx={8} strokeWidth={1.2} className="fill-popup stroke-garis-tegas" />
          <rect x={219} y={109} width={86} height={22} rx={5} className="fill-utama/30" />
          <Teks x={228} y={124} besar={11} tebal>
            Salin
          </Teks>
          <Teks x={228} y={149} besar={11}>
            Balas
          </Teks>
        </g>
      )}
      {disalin > 0 && (
        <g opacity={disalin}>
          <rect x={116} y={206} width={128} height={24} rx={12} className="fill-popup stroke-garis-tegas" />
          <Centang x={132} y={218} n={disalin} r={6.5} />
          <Teks x={145} y={222} tebal>
            Teks disalin
          </Teks>
        </g>
      )}
      <Kursor t={t} klik={[3200, 4600]} jalur={[[1600, 318, 210], [2800, 206, 100], [3700, 206, 100], [4400, 246, 122], [5000, 246, 122], [5700, 316, 190]]} />
    </Obrolan>
  );
}

const sapaan = (seminar: Seminar) => [
  "Assalamualaikum, Bapak/Ibu.",
  `Perkenalkan, saya ${CONTOH.nama},`,
  `NIM ${CONTOH.nim}. Izin mengirimkan`,
  `undangan ${NAMA_SEMINAR[seminar]} dan naskah saya.`,
];

function Sapa({ t, seminar }: { t: number; seminar: Seminar }) {
  const n = maju(t, 700, 3400);
  const terkirim = t > 4900;
  return (
    <Obrolan nama={DOSEN}>
      <PesanKu x={98} y={62} lebar={250} isi={sapaan(seminar)} n={halus(maju(t, 4900, 300))} />
      <KolomPesan isi={terkirim ? [] : sedangDiketik(sapaan(seminar), n)} aktif={sedang(n)} tekan={t > 4800 && t < 5100} />
      <Kursor t={t} klik={[600, 4800]} jalur={[[0, 316, 150], [500, 200, 246], [900, 300, 176], [4000, 300, 176], [4600, 340, 246], [5200, 340, 246], [5900, 310, 190]]} />
    </Obrolan>
  );
}

const MENU_LAMPIRAN = 900;

function KirimUndangan({ t, seminar }: { t: number; seminar: Seminar }) {
  const berkas: [string, string][] = [
    ["Undangan.pdf", "0,5 MB"],
    [`Naskah ${seminar === "proposal" ? "Proposal" : "Skripsi"}.pdf`, "4 MB"],
    ["Berita Acara.pdf", "0,3 MB"],
  ];
  const siap = maju(t, 2500, 250);
  const ditempel = t > 3700;
  const dikirim = halus(maju(t, 5500, 300));
  const Isi = (
    <>
      <KartuPdf x={82} y={64} lebar={256} nama="Undangan.pdf" rincian="1 halaman · PDF" />
      {ditempel && <TeksAdmin x={88} y={114} seminar={seminar} />}
    </>
  );
  return (
    <Obrolan nama={DOSEN}>
      {dikirim > 0 ? (
        <g opacity={dikirim}>
          <Gelembung x={76} y={58} lebar={272} tinggi={128} milikku />
          {Isi}
          <Terkirim x={328} y={178} />
        </g>
      ) : (
        siap > 0 && (
          <g opacity={siap}>
            <rect x={76} y={58} width={272} height={122} rx={9} strokeWidth={1.2} className="fill-popup stroke-garis-tegas" />
            <rect x={82} y={102} width={260} height={72} rx={6} strokeWidth={ditempel || t < 3300 ? 1 : 1.8} className={`fill-latar ${ditempel || t < 3300 ? "stroke-garis" : "stroke-tautan"}`} />
            {!ditempel && (
              <Teks x={90} y={118} besar={10} warna="fill-redup">
                Tempel teks dari admin
              </Teks>
            )}
            {Isi}
          </g>
        )
      )}
      <KolomPesan isi={[]} tekan={t > 5300 && t < 5600} />
      <PilihBerkas x={14} y={92} berkas={berkas} dipilih={t > 1900} tampak={maju(t, MENU_LAMPIRAN + 100, 200) - maju(t, 2300, 200)} />
      <Kursor t={t} klik={[MENU_LAMPIRAN, 2100, 3300, 5300]} jalur={[[200, 200, 200], [700, 21, 246], [1100, 21, 246], [1900, 140, 136], [2400, 140, 136], [3100, 250, 150], [4300, 250, 150], [5100, 340, 246], [5700, 340, 246], [6400, 300, 214]]} />
    </Obrolan>
  );
}

const TANYA = ["Apakah Bapak/Ibu juga ingin dikirimi", "naskah cetaknya?"];

function KirimNaskah({ t, seminar }: { t: number; seminar: Seminar }) {
  const nama = `Naskah ${seminar === "proposal" ? "Proposal" : "Skripsi"}.pdf`;
  const berkas: [string, string][] = [
    [nama, "4 MB"],
    ["Undangan.pdf", "0,5 MB"],
    ["Berita Acara.pdf", "0,3 MB"],
  ];
  const naskah = halus(maju(t, 2500, 300));
  const n = maju(t, 3300, 1500);
  const tanya = t > 5500;
  return (
    <Obrolan nama={DOSEN}>
      {naskah > 0 && (
        <g opacity={naskah}>
          <Gelembung x={106} y={58} lebar={242} tinggi={58} milikku />
          <KartuPdf x={112} y={64} lebar={230} nama={nama} rincian="Sampul sampai lampiran · PDF" />
          <Terkirim x={328} y={108} />
        </g>
      )}
      <PesanKu x={130} y={126} lebar={218} isi={TANYA} n={halus(maju(t, 5500, 300))} />
      <KolomPesan isi={tanya ? [] : sedangDiketik(TANYA, n)} aktif={sedang(n)} tekan={t > 5400 && t < 5700} />
      <PilihBerkas x={14} y={92} berkas={berkas} dipilih={t > 1800} tampak={maju(t, MENU_LAMPIRAN + 100, 200) - maju(t, 2200, 200)} />
      <Kursor t={t} klik={[MENU_LAMPIRAN, 2000, 3200, 5400]} jalur={[[200, 200, 200], [700, 21, 246], [1100, 21, 246], [1800, 140, 136], [2300, 140, 136], [3000, 200, 246], [3500, 300, 200], [4800, 300, 200], [5200, 340, 246], [5800, 340, 246], [6400, 300, 206]]} />
    </Obrolan>
  );
}

const PENERIMA = ["Pembimbing I", "Pembimbing II", "Penguji I", "Penguji II"];
const KIRIMAN = ["Undangan", "Teks admin", "Naskah"];

const SemuaDosen = ({ t }: { t: number }) => (
  <>
    {PENERIMA.map((nama, i) => {
      const y = 34 + i * 55;
      return (
        <g key={nama}>
          <rect x={14} y={y} width={332} height={47} rx={9} className="fill-kartu stroke-garis" />
          <Teks x={26} y={y + 18} besar={11.5} tebal>
            {nama}
          </Teks>
          {KIRIMAN.map((isi, b) => {
            const n = maju(t, 500 + i * 1000 + b * 250, 250);
            return (
              <g key={isi} opacity={0.45 + n * 0.55}>
                {n > 0 ? <Centang x={33 + b * 104} y={y + 33} n={n} r={6} /> : <circle cx={33 + b * 104} cy={y + 33} r={5.4} fill="none" strokeWidth={1.3} className="stroke-garis-tegas" />}
                <Teks x={44 + b * 104} y={y + 36.5}>{isi}</Teks>
              </g>
            );
          })}
        </g>
      );
    })}
  </>
);

const buat = (seminar: Seminar): Adegan[] => [
  {
    judul: "Salin undangan dari Admin JTIK",
    keterangan: "Cocokkan dulu nama, jadwal, dan tautan Zoom-nya. Kalau ada yang keliru, lapor ke admin. Kalau benar, salin teksnya.",
    lama: 6200,
    Gambar: ({ t }) => <PesanAdmin t={t} seminar={seminar} />,
  },
  {
    judul: "Sapa dosennya lebih dulu",
    keterangan: "Buka obrolan dosennya, beri salam, lalu perkenalkan nama dan NIM-mu.",
    lama: 6400,
    Gambar: ({ t }) => <Sapa t={t} seminar={seminar} />,
  },
  {
    judul: "Kirim undangannya",
    keterangan: "Lampirkan undangan halaman 1 (PDF), lalu tempel teks dan tautan Zoom dari admin. Isinya jangan diubah.",
    lama: 7000,
    Gambar: ({ t }) => <KirimUndangan t={t} seminar={seminar} />,
  },
  {
    judul: "Kirim naskah lengkapnya",
    keterangan: "Satu PDF utuh, dari sampul sampai lampiran. Tanyakan juga apakah dosennya ingin naskah cetak.",
    lama: 7000,
    Gambar: ({ t }) => <KirimNaskah t={t} seminar={seminar} />,
  },
  {
    judul: "Ulangi ke keempat dosen",
    keterangan: "Paling lambat 2 hari sebelum seminar. Kalau naskahnya tidak dikirim, jadwalmu bisa dibatalkan atau ditunda.",
    lama: 6000,
    Gambar: SemuaDosen,
  },
  INGATKAN_DOSEN[seminar],
  SEMINAR_DIMULAI,
];

export const ADEGAN_KIRIM_UNDANGAN = { proposal: buat("proposal"), hasil: buat("hasil") };
