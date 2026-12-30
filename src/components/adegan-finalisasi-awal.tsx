import { CONTOH } from "@/lib/contoh";
import { Centang, halus, KodeQr, Kursor, maju, Teks, TINGGI, type Adegan } from "./adegan-bagian";
import { DaftarLayanan, FormulirLayanan, HIJAU, Lencana, MASUK_MY_SAMS, PilihLayanan, StatusLayanan, TAMBAH_LAYANAN } from "./adegan-my-sams";

/** Peragaan mengajukan finalisasi nilai awal di tiruan MY SAMS. Semua datanya contoh. */
const LAYANAN = "Finalisasi Nilai Awal";

const DAFTAR_LAYANAN = [
  "Pilih Layanan",
  "Layanan Seputar SIA",
  "Pengajuan Judul",
  "Daftar Seminar Proposal",
  "Surat Izin Penelitian",
  "Permintaan Validator",
  "Keterangan Selesai Meneliti",
  "Daftar Seminar Hasil",
  LAYANAN,
  "Finalisasi Nilai Akhir",
  "Surat Observasi",
];
const SYARAT = ["Pastikan mata kuliah selain skripsi", "sudah tuntas. Setelah finalisasi,", "nilaimu tidak bisa diubah lagi."];

const DETAIL = ["Kak, saya ingin finalisasi nilai awal.", `Nama: ${CONTOH.nama}`, `NIM: ${CONTOH.nim}`, "Prodi: PTIK"];

const BERKAS_PENDUKUNG: [string, string][] = [
  ["Lembar Pengesahan.pdf", "0,8 MB"],
  ["Lembar Konsultasi.pdf", "0,6 MB"],
  ["KRS.pdf", "0,3 MB"],
];

/** Transkripnya, digambar 170 x 224. */
const Transkrip = () => (
  <g fill="#0a0a0a">
    <rect width={170} height={224} fill="#fff" />
    <text x={85} y={19} fontSize={10.5} fontWeight={700} textAnchor="middle">
      TRANSKRIP NILAI
    </text>
    <text x={85} y={32} fontSize={9.4} fontWeight={700} textAnchor="middle">
      SEBELUM UJIAN
    </text>
    <text x={12} y={51} fontSize={9.4}>
      Nama : {CONTOH.nama}
    </text>
    <text x={12} y={64} fontSize={9.4}>
      NIM : {CONTOH.nim}
    </text>
    <path d="M12 73h146v78h-146ZM12 86h146M111 73v78M132 73v78" fill="none" stroke="#0a0a0a" strokeWidth={0.8} />
    <text y={82.5} fontSize={8.8} fontWeight={700}>
      <tspan x={16}>Mata Kuliah</tspan>
      <tspan x={113}>SKS</tspan>
      <tspan x={134.5}>Nilai</tspan>
    </text>
    {[92, 102, 112, 122, 132, 142].map((y, i) => (
      <g key={y} fill="#d3d9e0">
        <rect x={16} y={y} width={[84, 70, 88, 60, 80, 74][i]} height={3.2} rx={1.6} />
        <rect x={117.5} y={y} width={8} height={3.2} rx={1.6} />
        <rect x={141} y={y} width={8} height={3.2} rx={1.6} />
      </g>
    ))}
    <text x={12} y={170} fontSize={9.2}>
      Ketua Prodi
    </text>
    <path d="M12 206h72" stroke="#0a0a0a" strokeWidth={0.8} />
    <KodeQr x={122} y={168} besar={36} />
  </g>
);

const SESUDAH_UNDUH = ["Cetak 3 rangkap", "TTD ketua prodi", "Minta stempel"];

function UnduhTranskrip({ t }: { t: number }) {
  const surat = halus(maju(t, 1900, 450));
  const ditekan = t > 1700;
  return (
    <>
      <DaftarLayanan layanan={LAYANAN} tinggi={104} />
      <Lencana x={188} y={97} lebar={58} warna={HIJAU}>
        Selesai
      </Lencana>
      {["Cetak 3 rangkap, tanda tangan", "ketua prodi, kemudian stempel"].map((baris, i) => (
        <Teks key={baris} x={188} y={129 + i * 12} besar={9.6}>
          {baris}
        </Teks>
      ))}
      <rect x={188} y={148} width={86} height={20} rx={5} strokeWidth={ditekan ? 1.8 : 1} className={ditekan ? "fill-utama/30 stroke-tautan" : "fill-latar stroke-garis-tegas"} />
      <Teks x={231} y={161.5} besar={9.8} tebal tengah>
        Download File
      </Teks>
      {surat > 0 && (
        <g opacity={surat} transform={`translate(0 ${((1 - surat) * 24).toFixed(1)})`}>
          <rect y={20} width={360} height={TINGGI - 20} fill="#0c0f13" opacity={0.6} />
          <g transform="translate(18 29)">
            <Transkrip />
          </g>
          <rect x={202} y={86} width={142} height={104} rx={10} className="fill-popup stroke-garis-tegas" />
          {SESUDAH_UNDUH.map((isi, i) => {
            const n = maju(t, 3000 + i * 900, 300);
            return (
              <g key={isi} opacity={0.4 + n * 0.6}>
                {n > 0 ? <Centang x={220} y={108 + i * 30} n={n} r={7} /> : <circle cx={220} cy={108 + i * 30} r={6.5} fill="none" strokeWidth={1.4} className="stroke-garis-tegas" />}
                <Teks x={234} y={112 + i * 30} besar={11} tebal>
                  {isi}
                </Teks>
              </g>
            );
          })}
        </g>
      )}
      <Kursor t={t} klik={[1700]} jalur={[[400, 300, 130], [1400, 250, 160], [2300, 250, 160], [3000, 304, 216]]} />
    </>
  );
}

export const ADEGAN_FINALISASI_AWAL: Adegan[] = [
  MASUK_MY_SAMS,
  TAMBAH_LAYANAN,
  {
    judul: "Pilih Finalisasi Nilai Awal",
    keterangan: "Gulir daftarnya sampai ketemu. Pastikan mata kuliah selain skripsi sudah tuntas, karena nilaimu tidak bisa diubah lagi.",
    lama: 6800,
    Gambar: ({ t }) => <PilihLayanan t={t} layanan={LAYANAN} daftar={DAFTAR_LAYANAN} syarat={SYARAT} />,
  },
  {
    judul: "Isi detail dan unggah lembar pengesahan",
    keterangan: "Unggah Lembar Pengesahan yang di-TTD 1 dosen pembimbing (PDF, maksimal 1 MB). Tanpa itu pengajuanmu bisa ditolak.",
    lama: 9200,
    Gambar: ({ t }) => <FormulirLayanan t={t} layanan={LAYANAN} detail={DETAIL} berkas={BERKAS_PENDUKUNG} />,
  },
  {
    judul: "Tunggu statusnya Selesai",
    keterangan: "Lihat di Daftar Layanan. Kalau Ditolak, baca alasannya di kolom Status, lalu ajukan lagi.",
    lama: 6200,
    Gambar: ({ t }) => <StatusLayanan t={t} layanan={LAYANAN} sesudah={["Tombol Download File", "muncul di kolom", "Status."]} />,
  },
  {
    judul: "Unduh dan cetak transkripnya",
    keterangan: "Tekan Download File, cetak 3 rangkap, minta tanda tangan ketua prodi, lalu stempel.",
    lama: 7000,
    Gambar: UnduhTranskrip,
  },
];
