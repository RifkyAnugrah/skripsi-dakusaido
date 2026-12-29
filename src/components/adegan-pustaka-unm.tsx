import { CONTOH } from "@/lib/contoh";
import { Centang, halus, IkonJam, Isian, KartuStatus, ketik, KodeQr, Kursor, maju, PilihBerkas, Teks, TINGGI, Tombol, type Adegan } from "./adegan-bagian";

/** Tiruan situs UPA Perpustakaan UNM untuk peragaan surat bebas pustaka universitas. Semua datanya contoh. */
const ALAMAT = "Jalan Daeng Tata Raya";
const PRODI = "Teknik Komputer";
const SANDI = "••••••••";

/** Warna situsnya, dipakai di kedua tema. */
const BIRU_TUA = "#14224a";
const UNGU = "#4840a3";

const sedang = (n: number) => n > 0 && n < 1;

const MENU_AKUN = ["siip.UNM", "e-Repository", "LibPresensi", "InlisLite", "Login"];
/** Saat halaman depan berganti ke formulir login. */
const KE_LOGIN = 2700;

function HalamanDepan({ t }: { t: number }) {
  const terbuka = maju(t, 1000, 200);
  return (
    <>
      <rect y={50} width={360} height={TINGGI - 50} fill={BIRU_TUA} />
      <text x={20} y={120} fontSize={17} fontWeight={800} fill="#fff">
        UPA Perpustakaan
      </text>
      <text x={20} y={141} fontSize={17} fontWeight={800} fill="#fff">
        Universitas Negeri Makassar
      </text>
      <rect y={20} width={360} height={30} className="fill-kartu" />
      <Teks x={14} y={39} besar={11.5} tebal>
        Perpustakaan UNM
      </Teks>
      {["Beranda", "Layanan", "Kontak"].map((nama, i) => (
        <Teks key={nama} x={164 + i * 50} y={39} besar={9.8} warna="fill-redup">
          {nama}
        </Teks>
      ))}
      <path d="M331 31.5a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0M328 41.5q6.2-7.5 12.4 0Z" className={t > 1000 ? "fill-tautan" : "fill-tinta"} />
      {terbuka > 0 && (
        <g opacity={terbuka}>
          <rect x={244} y={54} width={106} height={124} rx={8} className="fill-popup stroke-garis-tegas" />
          {t > 1900 && <rect x={249} y={150} width={96} height={23} rx={5} className="fill-utama/30" />}
          {MENU_AKUN.map((nama, i) => (
            <Teks key={nama} x={258} y={72 + i * 23.5} tebal={i === 4} warna={i === 4 ? "fill-tinta" : "fill-redup"}>
              {nama}
            </Teks>
          ))}
        </g>
      )}
    </>
  );
}

function Masuk({ t }: { t: number }) {
  const [nim, sandi] = [maju(t, 3700, 700), maju(t, 4900, 600)];
  const berhasil = maju(t, 6400, 300);
  return (
    <>
      {t < KE_LOGIN ? (
        <HalamanDepan t={t} />
      ) : (
        <>
          <rect x={82} y={30} width={196} height={222} rx={14} className="fill-kartu stroke-garis" />
          <Teks x={180} y={54} besar={13} tebal tengah>
            Perpustakaan UNM
          </Teks>
          <Isian x={98} y={76} lebar={164} label="Login sebagai" isi={["Mahasiswa"]} />
          <Isian x={98} y={122} lebar={164} label="Username (NIM)" aktif={sedang(nim)} isi={[ketik(CONTOH.nim, nim)]} />
          <Isian x={98} y={168} lebar={164} label="Password" aktif={sedang(sandi)} isi={[ketik(SANDI, sandi)]} />
          {berhasil > 0 ? (
            <g opacity={berhasil}>
              <Centang x={136} y={226} n={berhasil} r={7} />
              <Teks x={149} y={230} besar={11.5} tebal>
                Berhasil masuk
              </Teks>
            </g>
          ) : (
            <Tombol x={98} y={212} lebar={164} tekan={t > 6000}>
              Login
            </Tombol>
          )}
        </>
      )}
      <Kursor
        t={t}
        klik={[1000, 2400, 3600, 4800, 6000]}
        jalur={[[200, 200, 220], [850, 334, 38], [1300, 334, 38], [2100, 292, 162], [2700, 292, 162], [3400, 240, 144], [4300, 240, 144], [4650, 240, 190], [5500, 240, 190], [5850, 236, 230], [6300, 236, 230], [7000, 310, 240]]}
      />
    </>
  );
}

const MENU = ["Beranda", "Bebas Pustaka", "Karya Ilmiah", "E-Book"];

function BukaMenu({ t }: { t: number }) {
  const dibuka = t > 1400;
  return (
    <>
      <rect y={20} width={104} height={TINGGI - 20} className="fill-kartu" />
      <Teks x={12} y={43} besar={10.5} tebal>
        Perpustakaan
      </Teks>
      {MENU.map((nama, i) => {
        const aktif = i === (dibuka ? 1 : 0);
        return (
          <g key={nama}>
            {aktif && <rect x={6} y={58 + i * 30} width={92} height={24} rx={6} fill={UNGU} />}
            <text x={14} y={74 + i * 30} fontSize={10.5} fontWeight={aktif ? 700 : 500} fill={aktif ? "#fff" : undefined} className={aktif ? undefined : "fill-redup"}>
              {nama}
            </text>
          </g>
        );
      })}
      {dibuka ? (
        <g opacity={maju(t, 1400, 250)}>
          <rect x={112} y={32} width={240} height={150} rx={10} className="fill-kartu stroke-garis" />
          <Teks x={124} y={54} besar={11.5} tebal>
            Daftar Pengajuan Bebas Pustaka
          </Teks>
          <rect x={124} y={68} width={204} height={28} rx={8} fill={t > 3400 ? "#373084" : UNGU} />
          <text x={226} y={86} fontSize={11} fontWeight={700} textAnchor="middle" fill="#fff">
            + Pengajuan Suket Bebas Pustaka
          </text>
          <path d="M124 112h216M124 134h216" className="stroke-garis" />
          <Teks x={130} y={127} besar={10} tebal>
            Opsi
          </Teks>
          <Teks x={186} y={127} besar={10} tebal>
            Nama
          </Teks>
          <Teks x={290} y={127} besar={10} tebal>
            Status
          </Teks>
          <Teks x={232} y={160} tengah warna="fill-redup">
            Belum ada pengajuan
          </Teks>
        </g>
      ) : (
        ["Bebas Pustaka", "Karya Ilmiah"].map((nama, i) => (
          <g key={nama}>
            <rect x={116 + i * 120} y={36} width={112} height={64} rx={10} fill={i ? "#7a70d8" : UNGU} />
            <text x={128 + i * 120} y={58} fontSize={10.5} fontWeight={700} fill="#fff">
              {nama}
            </text>
            <text x={128 + i * 120} y={84} fontSize={16} fontWeight={800} fill="#fff">
              0
            </text>
          </g>
        ))
      )}
      <Kursor t={t} klik={[1400, 3400]} jalur={[[300, 300, 220], [1200, 74, 104], [1800, 74, 104], [3100, 250, 88], [3800, 250, 88], [4500, 320, 210]]} />
    </>
  );
}

const BERKAS_PENGANTAR: [string, string][] = [
  ["Surat Pengantar.pdf", "0,6 MB"],
  ["Lembar Pengesahan.pdf", "1,1 MB"],
  ["KTP.pdf", "1,2 MB"],
];

function IsiFormulir({ t }: { t: number }) {
  const [alamat, hp] = [maju(t, 900, 900), maju(t, 2300, 700)];
  const unggah = maju(t, 5200, 600);
  const diajukan = t > 6900;
  return (
    <>
      <Teks x={16} y={42} besar={13} tebal>
        Pengajuan Surat Bebas Pustaka
      </Teks>
      <Isian x={16} y={62} lebar={158} label="Nama Mahasiswa" terkunci isi={[CONTOH.nama]} />
      <Isian x={186} y={62} lebar={158} label="NIM" terkunci isi={[CONTOH.nim]} />
      <Isian x={16} y={108} lebar={158} label="Fakultas" terkunci isi={["Teknik"]} />
      <Isian x={186} y={108} lebar={158} label="Program Studi" terkunci isi={[PRODI]} />
      <Isian x={16} y={154} lebar={158} label="Alamat *" aktif={sedang(alamat)} isi={[ketik(ALAMAT, alamat)]} />
      <Isian x={186} y={154} lebar={158} label="No. Telp / HP *" aktif={sedang(hp)} isi={[ketik("0812 0000 0000", hp)]} />
      <Isian x={16} y={200} lebar={158} tinggi={27} label="Surat Pengantar (PDF) *" isi={[]} />
      {unggah > 0 ? (
        <>
          <Teks x={24} y={223} tebal>
            {BERKAS_PENGANTAR[0][0]}
          </Teks>
          <rect x={16} y={229.5} width={158 * unggah} height={3.5} rx={1.75} className="fill-utama" />
          <Centang x={162} y={218} n={maju(t, 5800, 200)} />
        </>
      ) : (
        <>
          <path d="M22 206h60v27h-60a6 6 0 0 1-6-6v-15a6 6 0 0 1 6-6" className="fill-kunci" />
          <Teks x={22} y={223} besar={9.8} tebal>
            Choose File
          </Teks>
          <Teks x={89} y={223} besar={9.8} warna="fill-redup">
            No file chosen
          </Teks>
        </>
      )}
      <Tombol x={186} y={206} lebar={158} tekan={diajukan}>
        {diajukan ? "Diajukan" : "Ajukan"}
      </Tombol>
      <PilihBerkas x={64} y={70} berkas={BERKAS_PENGANTAR} dipilih={t > 4500} tampak={maju(t, 3700, 200) - maju(t, 5000, 200)} />
      <Kursor
        t={t}
        klik={[800, 2200, 3600, 4850, 6900]}
        jalur={[[0, 330, 246], [650, 150, 176], [1800, 150, 176], [2050, 320, 176], [3000, 320, 176], [3450, 52, 222], [3800, 52, 222], [4650, 190, 112], [5000, 190, 112], [5700, 250, 250], [6100, 250, 250], [6700, 296, 224]]}
      />
    </>
  );
}

/** Tabel pengajuan. Tombol Print baru ada setelah disetujui. */
function TabelPengajuan({ selesai, tekan = false }: { selesai: number; tekan?: boolean }) {
  return (
    <>
      <Teks x={16} y={43} besar={13} tebal>
        Daftar Pengajuan Bebas Pustaka
      </Teks>
      <rect x={16} y={54} width={328} height={72} rx={10} className="fill-kartu stroke-garis" />
      <path d="M16 80h328" className="stroke-garis" />
      {[
        ["Opsi", 28],
        ["Nama", 104],
        ["Status", 258],
      ].map(([nama, x]) => (
        <Teks key={nama} x={Number(x)} y={71} besar={10} tebal warna="fill-redup">
          {nama}
        </Teks>
      ))}
      <Teks x={104} y={107}>
        {CONTOH.nama}
      </Teks>
      {selesai < 1 && (
        <g opacity={1 - selesai}>
          <Teks x={28} y={107} warna="fill-redup">
            –
          </Teks>
          <rect x={254} y={92} width={66} height={22} rx={11} className="fill-kunci" />
          <Teks x={287} y={106.5} besar={10} tebal tengah>
            Pending
          </Teks>
        </g>
      )}
      <g opacity={selesai}>
        <Tombol x={26} y={90} lebar={56} tekan={tekan}>
          Print
        </Tombol>
        <rect x={254} y={92} width={78} height={22} rx={11} className="fill-utama/30" />
        <Teks x={293} y={106.5} besar={10} tebal tengah>
          Completed
        </Teks>
      </g>
    </>
  );
}

const DISETUJUI = 3600;

function TungguStatus({ t }: { t: number }) {
  const panah = maju(t, 1500, DISETUJUI - 1500);
  return (
    <>
      <TabelPengajuan selesai={maju(t, DISETUJUI, 350)} />
      <KartuStatus x={16} aktif={t < DISETUJUI} judul="Pending" isi={["Sudah diajukan,", "menunggu disetujui", "perpustakaan UNM."]}>
        <IkonJam x={34} y={170} />
      </KartuStatus>
      <path d="M170 194h20" strokeWidth={2.6} strokeLinecap="round" className="stroke-kunci" />
      <path d={`M170 194h${(20 * panah).toFixed(1)}`} strokeWidth={2.6} strokeLinecap="round" className="stroke-utama" />
      <KartuStatus x={196} aktif={t >= DISETUJUI} judul="Completed" isi={["Sudah disetujui.", "Tombol Print muncul", "di kolom Opsi."]}>
        <Centang x={214} y={170} r={6.5} />
      </KartuStatus>
      <Kursor t={t} jalur={[[400, 330, 246], [1200, 306, 118], [4100, 306, 118], [5100, 66, 122]]} />
    </>
  );
}

const ISI_SURAT = [
  ["Nama", CONTOH.nama],
  ["NIM", CONTOH.nim],
  ["Fakultas", "Teknik"],
  ["Prodi", PRODI],
  ["Alamat", ALAMAT],
];

function CetakSurat({ t }: { t: number }) {
  const surat = halus(maju(t, 1300, 450));
  const dicetak = maju(t, 3900, 300);
  return (
    <>
      <TabelPengajuan selesai={1} tekan={t > 1100} />
      {surat > 0 && (
        <g opacity={surat} transform={`translate(0 ${((1 - surat) * 24).toFixed(1)})`}>
          <rect y={20} width={360} height={TINGGI - 20} fill="#0c0f13" opacity={0.5} />
          <rect x={74} y={26} width={212} height={231} rx={2} fill="#fff" stroke="#7d8896" />
          <g fill="#0a0a0a">
            <text x={180} y={42} fontSize={9.4} fontWeight={700} textAnchor="middle">
              UPA PERPUSTAKAAN UNM
            </text>
            <path d="M86 49h188" stroke="#0a0a0a" />
            <text x={180} y={65} fontSize={9.8} fontWeight={700} textAnchor="middle">
              SURAT KETERANGAN BEBAS PUSTAKA
            </text>
            {ISI_SURAT.map(([label, isi], i) => (
              <text key={label} y={84 + i * 13.5} fontSize={9.4}>
                <tspan x={88}>{label}</tspan>
                <tspan x={130} fontWeight={700}>
                  : {isi}
                </tspan>
              </text>
            ))}
            <text x={88} y={168} fontSize={9.2} fontWeight={700}>
              Berlaku 3 bulan sejak dikeluarkan
            </text>
            <text x={88} y={190} fontSize={9.2}>
              Kepala Perpustakaan
            </text>
            <path d="M88 218h84" stroke="#0a0a0a" strokeWidth={0.8} />
          </g>
          {[148, 155].map((y, i) => (
            <rect key={y} x={88} y={y - 2} width={i ? 120 : 184} height={3.2} rx={1.6} fill="#d3d9e0" />
          ))}
          <KodeQr x={226} y={180} besar={42} />
          <g opacity={dicetak}>
            <rect x={108} y={229} width={144} height={24} rx={12} className="fill-popup stroke-garis-tegas" />
            <Centang x={124} y={241} n={dicetak} r={6.5} />
            <Teks x={136} y={245} tebal>
              Dicetak 3 rangkap
            </Teks>
          </g>
        </g>
      )}
      <Kursor t={t} klik={[1100]} jalur={[[200, 66, 122], [800, 58, 108], [1700, 58, 108], [2800, 310, 200]]} />
    </>
  );
}

export const ADEGAN_PUSTAKA_UNM: Adegan[] = [
  {
    judul: "Masuk dengan akun SIA",
    keterangan: "Di lib.unm.ac.id, tekan ikon orang di kanan atas, pilih Login, lalu masuk sebagai Mahasiswa.",
    lama: 7600,
    Gambar: Masuk,
  },
  {
    judul: "Buka menu Bebas Pustaka",
    keterangan: "Setelah itu tekan Pengajuan Suket Bebas Pustaka.",
    lama: 5000,
    Gambar: BukaMenu,
  },
  {
    judul: "Isi formulir pengajuan",
    keterangan: "Nama sampai prodi terisi sendiri. Isi alamat dan nomor HP, unggah Surat Pengantar (PDF), lalu tekan Ajukan.",
    lama: 8000,
    Gambar: IsiFormulir,
  },
  {
    judul: "Tunggu statusnya Completed",
    keterangan: "Statusnya Pending dulu, lalu menjadi Completed setelah disetujui. Geser tabelnya ke kanan untuk melihatnya.",
    lama: 6200,
    Gambar: TungguStatus,
  },
  {
    judul: "Print suratnya",
    keterangan: "Tekan Print, lalu cetak 3 rangkap. Suratnya berlaku 3 bulan sejak dikeluarkan.",
    lama: 6000,
    Gambar: CetakSurat,
  },
];
