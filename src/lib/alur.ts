import type { KodeBerkas } from "./berkas";
import { PENJELASAN_VALIDASI, type KodeLembar } from "./lembar";
import { PEMERIKSA_NASKAH, type JenisPesan } from "./pesan";

export type Tugas = {
  /** Kunci penyimpanan centang. Jangan diubah setelah web dipakai, supaya centang lama tidak hilang. */
  id: string;
  judul: string;
  catatan?: string;
  langkah?: string[];
  berkas?: string[];
  /** Lembar di web ini yang bisa langsung diisi untuk tugas tersebut. */
  lembar?: KodeLembar[];
  /** Lembar yang dipakai di tugas ini, tetapi dibuatnya di tugas lain. Tampil sebagai tombol kecil. */
  isiLembar?: KodeLembar;
  /** Jenis pesan WhatsApp ke dosen yang cocok untuk tugas ini. */
  pesan?: JenisPesan;
  /** Berkas dari halaman /berkas yang dipakai di tugas ini. */
  unduh?: KodeBerkas;
  tautan?: { label: string; url: string };
  /** Animasi cara mengerjakannya, dibuka lewat tombol "Lihat caranya" atau "Lihat contohnya". */
  peragaan?: KodePeragaan;
  /** Animasi contoh isi berkas wajibnya, untuk tugas yang `peragaan`-nya sudah dipakai. */
  contohBerkas?: KodePeragaan;
  /** Animasi rute ke ruangannya di Jurusan JTIK, dibuka lewat tombol "Lihat denah". */
  denah?: KodeDenah;
  /** Tautan ke halaman Format untuk fase penulisan ini. */
  format?: "proposal" | "skripsi";
};

/** Situs kampus atau berkas yang cara mengerjakannya diperagakan. */
export type KodePeragaan =
  | "akun-simpel"
  | "siakad"
  | "bebas-lab"
  | "pustaka-jtik"
  | "pustaka-unm"
  | "sk-pembimbing"
  | "finalisasi-awal"
  | "daftar-proposal"
  | "berkas-proposal"
  | "daftar-hasil"
  | "undangan-proposal"
  | "undangan-hasil"
  | "kirim-undangan-proposal"
  | "kirim-undangan-hasil"
  | "ttd-berita-acara-proposal"
  | "ttd-berita-acara-hasil"
  | "berita-acara-proposal"
  | "berita-acara-hasil";

/** Rute yang ada di denah Jurusan JTIK. "admin" mengikuti prodinya, karena ketua prodi menandatangani di sana. */
export type KodeDenah = "semua" | "perpus" | "lab" | "admin" | "ttd-kaprodi" | "sekjur" | "dosen" | "kajur" | "pengesahan" | "tanda-tangan";

export type Tahap = { kode: string; nama: string; keterangan: string; tugas: Tugas[] };

const MY_SAMS = { label: "Buka MY SAMS", url: "https://my-sams.ftunm.com/login" };
const SIMPEL = { label: "Buka SIMPEL", url: "https://simpel.jtik.ft.unm.ac.id/" };
const PUSTAKA = { label: "Buka lib.unm.ac.id", url: "https://lib.unm.ac.id/" };
const TITIP_BERKAS = "Berkas boleh dititip di ruang admin prodi dan ruang ketua jurusan, tetapi tidak di ruang Sekjur.";
const SIAKAD = { label: "Buka SIAKAD", url: "https://siakad.unm.ac.id/" };

/** Bagian akhir tiap lembar pengesahan. Stempelnya di Admin PTIK untuk kedua prodi. */
const PENGESAHAN_JURUSAN = [
  "Minta tanda tangan ketua prodi di ruang admin prodimu, PTIK atau Tekom.",
  "Minta paraf Sekjur. Bawa naskah yang sesuai dengan panduan skripsi.",
  "Minta tanda tangan ketua jurusan.",
  "Minta stempel di ruang Admin PTIK, juga untuk mahasiswa Tekom.",
];

/** Lembar pengesahan sebelum seminar atau ujian. */
const ttdPengesahan = (acara: string): Omit<Tugas, "id" | "judul"> => ({
  catatan: `Harus lengkap sebelum mendaftar ${acara}: 4 tanda tangan, 1 paraf Sekjur, dan stempel. ${TITIP_BERKAS}`,
  langkah: ["Minta tanda tangan Pembimbing I dan II.", ...PENGESAHAN_JURUSAN],
  pesan: "tanda-tangan",
  denah: "pengesahan",
});

/** Lembar pengesahan revisi sesudah seminar, yang juga ditandatangani penguji. */
const ttdRevisi = (batas: string): Omit<Tugas, "id" | "judul"> => ({
  catatan: `Harus lengkap sebelum ${batas}: 6 tanda tangan, 1 paraf Sekjur, dan stempel. ${TITIP_BERKAS}`,
  langkah: ["Minta tanda tangan Penguji I dan II.", "Minta tanda tangan Pembimbing I dan II.", ...PENGESAHAN_JURUSAN],
  pesan: "tanda-tangan",
  denah: "pengesahan",
});

/** Undangan seminar proposal dan seminar hasil. Aturannya dari pesan Admin JTIK. */
const UNDANGAN: Omit<Tugas, "id" | "judul"> = {
  catatan: "Terbit setelah pendaftaranmu Selesai di MY SAMS. Admin JTIK juga mengirim teks undangan dan tautan Zoom lewat WhatsApp.",
  langkah: [
    "Di Daftar Layanan, tekan LINK di kolom Status.",
    "Cocokkan nama, judul, jadwal, dan tautan Zoom-nya. Kalau ada yang keliru, segera lapor ke admin.",
    "Simpan halaman 1 jadi PDF untuk dikirim ke dosen.",
    "Cetak halaman 2 (berita acara). Setelah seminar, kumpulkan lewat MY SAMS.",
    "Cetak halaman 3 (lembar terima naskah), lalu simpan. Lembar ini baru dikumpulkan setelah ujian tutup.",
  ],
  tautan: MY_SAMS,
};

const TUNGGU_ADMIN = "Tunggu pesan WhatsApp dari Admin JTIK. Begitu ada pesannya, langsung cek statusnya di MY SAMS.";

/** Dari undangan terkirim sampai seminarnya dimulai. */
const SAMPAI_DIMULAI = [
  "Ingatkan pembimbing dan penguji 3 kali: H-2, H-1, dan hari H. Ingatkan lagi setelah seminar dibuka.",
  "Seminar bisa dimulai kalau minimal 1 pembimbing dan 1 penguji sudah hadir.",
];

const KABARI_DOSEN: Omit<Tugas, "id"> = {
  judul: "Kabari pembimbing dan penguji",
  catatan: "Paling lambat 2 hari sebelum seminar. Kalau naskahnya tidak dikirim, jadwalmu bisa dibatalkan atau ditunda.",
  langkah: [
    "Beri salam dan perkenalkan dirimu.",
    "Kirim undangan halaman 1 (PDF) bersama teks dan tautan Zoom dari admin. Isinya jangan diubah.",
    "Kirim naskah lengkap (PDF), dari sampul sampai lampiran.",
    "Tanyakan apakah dosennya juga ingin naskah cetak.",
    ...SAMPAI_DIMULAI,
    "Ingatkan juga Sekjur sehari sebelum seminar.",
  ],
  pesan: "seminar",
};

const CETAK_BERITA_ACARA = "Ada di halaman 2 berkas undangan. Setelah tanda tangannya lengkap, kumpulkan lewat MY SAMS.";

/** Pejabat jurusan baru bisa tanda tangan setelah pembimbing dan penguji lengkap. */
const TTD_BERITA_ACARA: Omit<Tugas, "id"> = {
  judul: "Lengkapi nilai dan tanda tangan berita acara",
  catatan: `Pembimbing dan penguji tanda tangan lebih dulu. Setelah itu baru ketua prodi, Sekjur, dan ketua jurusan. ${TITIP_BERKAS}`,
  langkah: [
    "Temui Pembimbing I dan II serta Penguji I dan II untuk tanda tangan di nomor 4 sampai 7.",
    "Tanyakan nilainya: “Tabe Bapak/Ibu, untuk nilainya apakah ditulis di berita acara, ataukah Bapak/Ibu input melalui MY SAMS?”",
    "Kalau ditulis di berita acara, tempatnya di samping tanda tangan dosennya. Baris nilai akhir di bawahnya tetap kosong.",
    "Lanjut ke ketua prodi di ruang admin prodimu, untuk tanda tangan di nomor 3 dan di bagian Ketua Panitia.",
    "Temui Sekjur untuk tanda tangan. Bawa naskah yang sesuai dengan panduan skripsi.",
    "Temui ketua jurusan untuk tanda tangan.",
    "Terakhir, stempel di ruang Admin PTIK, juga untuk mahasiswa Tekom.",
  ],
  pesan: "berita-acara",
  denah: "tanda-tangan",
};

/** Urutan di sini adalah urutan yang tampil di web. */
export const ALUR: Tahap[] = [
  {
    kode: "judul",
    nama: "Pengajuan Judul",
    keterangan: "Dari mencari judul sampai SK pembimbing terbit.",
    tugas: [
      { id: "judul-formulir", judul: "Isi formulir pengajuan judul", lembar: ["permohonan-judul"], unduh: "formulir-pengajuan-judul" },
      { id: "judul-konsultasi", judul: "Konsultasikan judul ke Penasihat Akademik" },
      { id: "judul-acc", judul: "Judul disetujui Penasihat Akademik" },
      {
        id: "judul-ttd-kaprodi",
        judul: "Minta tanda tangan ketua prodi, lalu stempel",
        catatan: "Setelah disetujui Penasihat Akademik, dan sebelum formulirnya diunggah ke SIMPEL. Berkas boleh dititip di ruang admin prodi.",
        langkah: [
          "Bawa formulir yang sudah ditandatangani Penasihat Akademik.",
          "Minta tanda tangan ketua prodi sesuai prodimu: PTIK di ruang Admin PTIK, Tekom di ruang Admin Tekom.",
          "Setelah itu minta stempel di ruang Admin PTIK, juga untuk mahasiswa Tekom.",
        ],
        denah: "ttd-kaprodi",
      },
      {
        id: "judul-akun-simpel",
        judul: "Minta akun SIMPEL JTIK",
        langkah: [
          "Di MY SAMS, pilih Layanan Lainnya.",
          "Tulis keperluan, nama, NIM, prodi, dan dosen PA.",
          "Gabungkan KTM dengan bukti bayar UKT atau KRS semester ini jadi satu PDF (maksimal 1 MB), lalu unggah.",
          "Setelah statusnya Selesai, baca cara masuk SIMPEL di kolom Status.",
        ],
        peragaan: "akun-simpel",
        tautan: MY_SAMS,
      },
      {
        id: "judul-unggah",
        judul: "Unggah formulir judul ke SIMPEL",
        catatan: "Pakai hasil scan yang sudah ditandatangani Penasihat Akademik dan ketua prodi, serta distempel. Hasilnya biasanya keluar sekitar sepekan.",
        tautan: SIMPEL,
      },
      {
        id: "judul-sk",
        judul: "Unduh SK Pembimbing",
        catatan: "Tersedia di MY SAMS, bagian layanan skripsi/TA.",
        peragaan: "sk-pembimbing",
        tautan: MY_SAMS,
      },
    ],
  },
  {
    kode: "proposal",
    nama: "Seminar Proposal",
    keterangan: "Menyusun Bab I–III, bimbingan, lalu seminar.",
    tugas: [
      { id: "proposal-naskah", judul: "Susun Bab I sampai Bab III", format: "proposal" },
      {
        id: "proposal-krs",
        judul: "Cetak KRS yang memuat skripsi",
        catatan: "Harus sudah ditandatangani Penasihat Akademik.",
      },
      { id: "proposal-cetak-sk", judul: "Cetak SK Pembimbing" },
      {
        id: "proposal-lembar-konsultasi",
        judul: "Siapkan lembar konsultasi proposal",
        catatan: "Satu lembar untuk tiap pembimbing.",
        lembar: ["konsultasi-proposal"],
      },
      {
        id: "proposal-bimbingan-2",
        judul: "Bimbingan dengan Pembimbing II",
        isiLembar: "konsultasi-proposal",
        pesan: "bimbingan",
        berkas: ["Naskah", "Lembar konsultasi", "SK Pembimbing"],
        denah: "dosen",
      },
      { id: "proposal-acc-2", judul: "Proposal disetujui Pembimbing II" },
      {
        id: "proposal-bimbingan-1",
        judul: "Bimbingan dengan Pembimbing I",
        isiLembar: "konsultasi-proposal",
        pesan: "bimbingan",
        berkas: ["Naskah", "Lembar konsultasi", "SK Pembimbing", "KRS"],
        denah: "dosen",
      },
      { id: "proposal-acc-1", judul: "Proposal disetujui Pembimbing I" },
      {
        id: "proposal-lembar-pengesahan",
        judul: "Buat lembar pengesahan proposal",
        catatan: "Wajib dibuat setelah proposalmu disetujui pembimbing.",
        lembar: ["pengesahan-proposal"],
      },
      { id: "proposal-ttd-pengesahan", judul: "Lengkapi tanda tangan lembar pengesahan proposal", ...ttdPengesahan("seminar proposal") },
      {
        id: "proposal-ikut-seminar",
        judul: "Ikuti 5 seminar proposal mahasiswa JTIK",
        catatan: "Ajukan pertanyaan dan simpan tangkapan layar saat angkat tangan sebagai bukti. Catat juga nama mahasiswa dan tanggalnya.",
      },
      { id: "proposal-ppt", judul: "Buat PPT seminar proposal" },
      {
        id: "proposal-daftar",
        judul: "Daftar seminar proposal",
        isiLembar: "pengesahan-proposal",
        langkah: [
          "Di MY SAMS, pilih Daftar Seminar Proposal.",
          "Tulis nama, NIM, judul, serta nama pembimbing dan penguji. Kalau judulnya berbeda dari SK Pembimbing, tulis judul yang baru.",
          "Gabungkan berkas wajib jadi satu PDF (maksimal 1 MB), lalu unggah. Beri judul di tiap halamannya.",
          TUNGGU_ADMIN,
          ...SAMPAI_DIMULAI,
        ],
        berkas: [
          "SK Pembimbing",
          "Lembar konsultasi Pembimbing I dan II",
          "Lembar pengesahan proposal",
          "Bukti mengikuti 5 seminar proposal: nama, tanggal, dan tangkapan layar saat angkat tangan",
        ],
        peragaan: "daftar-proposal",
        contohBerkas: "berkas-proposal",
        tautan: MY_SAMS,
      },
      { id: "proposal-undangan", judul: "Unduh undangan dan berita acara seminar", ...UNDANGAN, peragaan: "undangan-proposal" },
      { id: "proposal-hubungi-dosen", ...KABARI_DOSEN, peragaan: "kirim-undangan-proposal" },
      { id: "proposal-cetak-berita-acara", judul: "Cetak berita acara seminar proposal", catatan: CETAK_BERITA_ACARA },
      {
        id: "proposal-rekap",
        judul: "Siapkan lembar rekap saran untuk penguji",
        lembar: ["rekap-proposal"],
      },
      { id: "proposal-ttd-berita-acara", ...TTD_BERITA_ACARA, peragaan: "ttd-berita-acara-proposal" },
      {
        id: "proposal-unggah-berita-acara",
        judul: "Unggah berita acara seminar proposal",
        langkah: [
          "Di MY SAMS, pilih Layanan Lainnya.",
          "Tulis nama, NIM, dan nilai dari tiap dosen. Kalau dosennya input sendiri di MY SAMS, tulis begitu.",
          "Unggah scan berita acara (PDF, maksimal 1 MB).",
        ],
        peragaan: "berita-acara-proposal",
        tautan: MY_SAMS,
      },
    ],
  },
  {
    kode: "hasil",
    nama: "Seminar Hasil",
    keterangan: "Revisi proposal, penelitian, cek plagiarisme, berkas finalisasi, lalu seminar.",
    tugas: [
      {
        id: "hasil-lembar-revisi",
        judul: "Buat lembar pengesahan revisi proposal",
        catatan: "Wajib dibuat setelah berita acara seminar proposal dikumpulkan, supaya kamu bisa turun penelitian.",
        lembar: ["revisi-proposal"],
      },
      {
        id: "hasil-bimbingan-penguji",
        judul: "Bimbingan revisi dengan Penguji I dan II",
        isiLembar: "revisi-proposal",
        pesan: "bimbingan",
        berkas: ["Naskah", "Lembar pengesahan revisi proposal"],
        denah: "dosen",
      },
      { id: "hasil-acc-penguji", judul: "Revisi proposal disetujui kedua penguji" },
      { id: "hasil-ttd-revisi", judul: "Lengkapi tanda tangan lembar pengesahan revisi proposal", ...ttdRevisi("turun penelitian") },
      {
        id: "hasil-izin-validator",
        judul: "Minta kesediaan dosen jadi validator",
        catatan: "Hubungi dosennya dulu sebelum mengusulkan namanya.",
        pesan: "validator",
      },
      {
        id: "hasil-lembar-validator",
        judul: "Usulkan validator ke sekretaris jurusan",
        catatan:
          "Temui langsung dan sebutkan dosen yang sudah bersedia. Simpan berkas yang diberikan Sekjur, karena diunggah saat mengajukan permintaan validator.",
        denah: "sekjur",
      },
      {
        id: "hasil-minta-validator",
        judul: "Ajukan permintaan validator instrumen",
        langkah: [
          "Di MY SAMS, pilih Ajukan Layanan Baru.",
          "Cari Permintaan Validator, lalu tulis bahwa validator diperlukan untuk instrumen.",
          "Unggah berkas wajib dalam satu PDF.",
        ],
        berkas: ["Berkas dari sekretaris jurusan", "Lembar pengesahan revisi proposal"],
        tautan: MY_SAMS,
      },
      {
        id: "hasil-validasi",
        judul: "Validasi instrumen ke 2 dosen validator",
        catatan: PENJELASAN_VALIDASI,
        lembar: ["validasi-sistem", "penilaian-sistem"],
        denah: "dosen",
      },
      {
        id: "hasil-izin",
        judul: "Urus surat izin penelitian",
        langkah: [
          "Di MY SAMS, pilih Ajukan Layanan Baru.",
          "Cari Surat Izin Penelitian, lalu tulis nama, NIM, serta tempat dan alamat penelitian.",
          "Unggah lembar pengesahan revisi proposal yang sudah ditandatangani.",
        ],
        tautan: MY_SAMS,
      },
      {
        id: "hasil-izin-balasan",
        judul: "Unduh berkas balasan dari MY SAMS",
        catatan: "Tunggu sampai pengajuanmu dibalas. Berkas balasannya diunggah saat mengurus izin penelitian provinsi.",
        tautan: MY_SAMS,
      },
      {
        id: "hasil-izin-provinsi",
        judul: "Urus izin penelitian provinsi (bila perlu)",
        catatan:
          "Untuk penelitian di luar kampus. Tautan ini berlaku di Sulawesi Selatan; provinsi lain punya situs sendiri. Centang saja bila tidak diperlukan.",
        langkah: [
          "Daftar atau masuk, lalu lengkapi data diri.",
          "Buat permohonan izin dan isi data penelitian.",
          "Unggah berkas balasan dari MY SAMS dan proposal, lalu kirim.",
        ],
        tautan: { label: "Buka situs izin penelitian", url: "https://izin-penelitian.sulselprov.go.id/" },
      },
      { id: "hasil-naskah", judul: "Lakukan penelitian dan susun Bab IV–V", format: "skripsi" },
      {
        id: "hasil-selesai-meneliti",
        judul: "Urus surat keterangan selesai meneliti",
        catatan:
          "MY SAMS hanya untuk penelitian di dalam kampus. Kalau kamu meneliti di luar kampus, minta tempat penelitianmu menerbitkan surat keterangannya.",
        langkah: [
          "Di MY SAMS, pilih Surat Keterangan Selesai Meneliti.",
          "Tulis judul penelitian dan keterangan bahwa penelitian selesai.",
          "Unggah surat izin penelitian.",
        ],
        tautan: MY_SAMS,
      },
      {
        id: "hasil-lembar-konsultasi",
        judul: "Siapkan lembar konsultasi hasil penelitian",
        catatan: "Satu lembar untuk tiap pembimbing.",
        lembar: ["konsultasi-hasil"],
      },
      {
        id: "hasil-bimbingan-pembimbing",
        judul: "Bimbingan hasil dengan Pembimbing I dan II",
        isiLembar: "konsultasi-hasil",
        pesan: "bimbingan",
        berkas: [
          "Naskah",
          "Lembar konsultasi",
          "Lembar pengesahan revisi proposal",
        ],
        denah: "dosen",
      },
      { id: "hasil-acc-pembimbing", judul: "Hasil penelitian disetujui kedua pembimbing" },
      {
        id: "hasil-lembar-pengesahan",
        judul: "Buat lembar pengesahan hasil penelitian",
        catatan: "Wajib dibuat setelah hasil penelitianmu disetujui pembimbing.",
        lembar: ["pengesahan-hasil"],
      },
      { id: "hasil-ttd-pengesahan", judul: "Lengkapi tanda tangan lembar pengesahan hasil penelitian", ...ttdPengesahan("seminar hasil") },
      {
        id: "hasil-cek-hubungi",
        judul: "Chat Pak Miftach untuk cek plagiarisme",
        catatan: `Nomor WhatsApp-nya ${PEMERIKSA_NASKAH.tampil}. Pesannya sudah disiapkan, tinggal kamu kirim.`,
        pesan: "plagiarisme",
      },
      {
        id: "hasil-cek-bayar",
        judul: "Bayar cek plagiarisme Rp20.000",
        catatan: "Pak Miftach akan mengirimkan nomor rekeningnya. Simpan bukti pembayarannya.",
      },
      {
        id: "hasil-cek-formulir",
        judul: "Lengkapi Google Form dari Pak Miftach",
        catatan: "Tautannya dikirim Pak Miftach. Simpan bukti pengisiannya.",
      },
      {
        id: "hasil-cek-kirim",
        judul: "Kirim naskah dan buktinya ke Pak Miftach",
        berkas: ["Bukti pembayaran", "Naskah skripsi (PDF)", "Bukti pengisian Google Form"],
      },
      {
        id: "hasil-cek-tunggu",
        judul: "Tunggu hasil pengecekan",
        catatan:
          "Biasanya 1–2 hari. Kalau setelah itu belum ada kabar, ingatkan Pak Miftach dengan sopan, cukup sekali sehari.",
      },
      {
        id: "hasil-cek-batas",
        judul: "Pastikan plagiarisme maksimal 25%",
        catatan: "Kalau lebih dari itu, naskahmu belum lulus pengecekan.",
      },
      {
        id: "hasil-plagiarisme",
        judul: "Minta SKL ke Pak Miftach",
        catatan: "Setelah naskahmu lulus. SKL (Surat Keterangan Lulus) dipakai untuk mendaftar seminar hasil.",
      },
      {
        id: "hasil-ikut-seminar",
        judul: "Ikuti 5 seminar hasil mahasiswa JTIK",
        catatan: "Simpan tangkapan layar saat angkat tangan sebagai bukti.",
      },
      {
        id: "hasil-finalisasi-awal",
        judul: "Ajukan finalisasi nilai awal",
        catatan:
          "Pastikan jumlah SKS yang lulus sudah memenuhi syarat jurusan. File pendukung yang diperlukan adalah Lembar Pengesahan Seminar Hasil yang di-TTD 1 dosen pembimbing.",
        langkah: [
          "Di MY SAMS, pilih Finalisasi Nilai Awal.",
          "Tulis permohonan beserta nama, NIM, dan prodi.",
          "Unggah file pendukungnya.",
        ],
        peragaan: "finalisasi-awal",
        tautan: MY_SAMS,
      },
      { id: "hasil-transkrip", judul: "Cetak transkrip finalisasi awal (3 rangkap)", catatan: "Minta tanda tangan ketua prodi di ruang admin prodimu, lalu stempel.", denah: "ttd-kaprodi" },
      {
        id: "hasil-foto",
        judul: "Cetak pas foto 3x4 memakai jas",
        catatan:
          "1 lembar latar merah dan 4 lembar hitam putih. Dipakai juga untuk berkas wisuda dan ijazah.",
      },
      {
        id: "hasil-bebas-lab",
        judul: "Urus bebas laboratorium JTIK",
        catatan: "Kalau situsnya error, datang langsung ke lab dan minta stempel ke Kak Syuqron.",
        langkah: [
          "Daftar di SIM Lab JTIK memakai email yang aktif. Kalau sudah punya akun, langsung masuk.",
          "Masukkan kode 6 angka yang dikirim ke email. Kodenya berlaku 10 menit.",
          "Masuk memakai NIM dan password.",
          "Buka menu Bebas Lab dan tekan Cek. Kalau tidak ada pinjaman, tekan Generate.",
          "Isi alamat dan kontak, lalu tekan Finalisasi. Setelah itu kamu tidak bisa meminjam alat atau bahan lab lagi.",
          "Tekan Lihat Surat, lalu unduh atau cetak suratnya.",
        ],
        peragaan: "bebas-lab",
        tautan: { label: "Buka SIM Lab JTIK", url: "https://sim.lab-jtik.id/" },
        denah: "lab",
      },
      {
        id: "hasil-buku",
        judul: "Siapkan 2 buku untuk perpustakaan",
        catatan:
          "Satu buku TIK yang sesuai topik skripsi untuk perpustakaan JTIK, satu untuk perpustakaan fakultas. Tanyakan syarat terbitan dan judul yang tidak diterima.",
      },
      { id: "hasil-map", judul: "Beli 2 map merah di Menara Phinisi" },
      {
        id: "hasil-pustaka-jtik",
        judul: "Urus bebas pustaka JTIK",
        catatan: "Ajukan dulu di situs Pustaka JTIK. Setelah suratnya terbit, baru datang ke perpustakaan JTIK.",
        langkah: [
          "Daftar di Pustaka JTIK, atau langsung masuk kalau NIM-mu sudah terdaftar.",
          "Buka menu di kanan atas, lalu pilih Surat Bebas Perpustakaan.",
          "Isi judul buku yang akan diserahkan, alamat, dan nomor HP.",
          "Unggah foto cover buku itu sebagai bukti pendukung, lalu kirim. Harus JPG atau PNG, maksimal 5 MB.",
          "Tunggu persetujuannya. Statusnya Pending setelah diajukan, dan berubah menjadi Selesai kalau sudah disetujui.",
          "Unduh dan cetak suratnya, lalu bawa ke perpustakaan JTIK.",
        ],
        berkas: [
          "Foto cover buku yang akan diserahkan (JPG atau PNG)",
          "Surat dari situs Pustaka JTIK",
          "Lembar pengesahan hasil penelitian yang sudah ditandatangani minimal 1 pembimbing",
          "Buku TIK yang sudah disiapkan",
        ],
        peragaan: "pustaka-jtik",
        tautan: { label: "Buka Pustaka JTIK", url: "https://pustaka-jtik.lab-jtik.id/" },
        denah: "perpus",
      },
      {
        id: "hasil-pustaka-ft",
        judul: "Urus bebas pustaka Fakultas Teknik",
        berkas: ["Buku", "1 pas foto latar merah", "Berkas dari perpustakaan JTIK"],
      },
      {
        id: "hasil-pustaka-unm",
        judul: "Ajukan bebas pustaka UNM",
        catatan: "Masuk dengan akun SIA. Prosesnya sekitar 1–2 hari kerja, dan suratnya berlaku 3 bulan.",
        langkah: [
          "Tekan ikon orang di kanan atas, pilih Login, lalu masuk sebagai Mahasiswa.",
          "Buka menu Bebas Pustaka, lalu tekan Pengajuan Suket Bebas Pustaka.",
          "Isi alamat dan nomor HP, unggah Surat Pengantar (PDF), lalu tekan Ajukan.",
          "Tunggu persetujuannya. Statusnya Pending setelah diajukan, dan berubah menjadi Completed kalau sudah disetujui.",
          "Tekan Print untuk mencetak suratnya.",
        ],
        peragaan: "pustaka-unm",
        tautan: PUSTAKA,
      },
      { id: "hasil-cetak-pustaka", judul: "Cetak bebas pustaka UNM (3 rangkap)" },
      {
        id: "hasil-simawa",
        judul: "Ajukan permohonan tugas akhir di SIAKAD",
        catatan: "Siapkan semua berkasnya dalam bentuk JPG, PNG, GIF, atau PDF, maksimal 4 MB.",
        langkah: [
          "Masuk ke SIAKAD dengan akun Google yang terdaftar di SIA.",
          "Buka Layanan Saya, lalu Permohonan Surat Tugas Akhir.",
          "Isi formulir dan unggah semua berkas wajib.",
          "Tanda tangan di kotak yang tersedia.",
          "Periksa lagi, lalu ajukan. Permohonan hanya bisa diajukan satu kali; bila ada yang salah, hubungi operator kemahasiswaan.",
          "Tunggu sampai Surat Terbit, lalu tekan Buka Surat untuk mencetaknya.",
        ],
        berkas: [
          "KTP",
          "Ijazah SMA",
          "Transkrip nilai dari operator prodi (Sitrans)",
          "Bukti UKT atau surat keterangan penerima beasiswa",
          "Bebas perpustakaan fakultas",
          "Bebas perpustakaan universitas",
          "Akta kelahiran",
        ],
        peragaan: "siakad",
        tautan: SIAKAD,
      },
      { id: "hasil-cetak-simawa", judul: "Cetak permohonan ujian dari SIAKAD (3 rangkap)" },
      { id: "hasil-ijazah", judul: "Fotokopi ijazah terakhir, bolak-balik (3 rangkap)" },
      { id: "hasil-ktp", judul: "Fotokopi KTP ukuran A4 atau A5 (3 rangkap)" },
      {
        id: "hasil-ukt",
        judul: "Siapkan bukti pembayaran UKT terakhir (3 rangkap)",
        catatan: "Penerima KIP memakai bukti penerimaan KIP.",
      },
      {
        id: "hasil-susun-map",
        judul: "Susun isi kedua map merah",
        catatan: "Tiap map berisi satu rangkap. Simpan foto di plastik kecil.",
        berkas: [
          "Permohonan ujian dari SIAKAD",
          "Transkrip nilai",
          "Fotokopi ijazah terakhir",
          "Fotokopi KTP",
          "Keterangan bebas pustaka UNM",
          "Bukti pembayaran UKT",
          "2 pas foto hitam putih 3x4",
        ],
      },
      { id: "hasil-ppt", judul: "Buat PPT seminar hasil" },
      {
        id: "hasil-daftar",
        judul: "Daftar seminar hasil",
        isiLembar: "pengesahan-hasil",
        langkah: [
          "Di MY SAMS, pilih Daftar Seminar Hasil.",
          "Tulis nama, NIM, judul, serta nama pembimbing dan penguji. Kalau judulnya berbeda dari SK Pembimbing, tulis judul yang baru.",
          "Gabungkan berkas wajib jadi satu PDF, lalu unggah.",
          TUNGGU_ADMIN,
          ...SAMPAI_DIMULAI,
        ],
        berkas: [
          "Surat izin penelitian",
          "Surat keterangan selesai meneliti",
          "Lembar pengesahan revisi proposal",
          "Lembar pengesahan hasil penelitian",
          "Lembar konsultasi Pembimbing I dan II",
          "Bukti mengikuti 5 seminar hasil",
          "Berkas finalisasi awal",
          "SKL cek plagiarisme dari Pak Miftach",
        ],
        peragaan: "daftar-hasil",
        tautan: MY_SAMS,
      },
      { id: "hasil-undangan", judul: "Unduh undangan dan berita acara seminar hasil", ...UNDANGAN, peragaan: "undangan-hasil" },
      { id: "hasil-hubungi-dosen", ...KABARI_DOSEN, peragaan: "kirim-undangan-hasil" },
      { id: "hasil-cetak-berita-acara", judul: "Cetak berita acara seminar hasil", catatan: CETAK_BERITA_ACARA },
      { id: "hasil-rekap", judul: "Siapkan lembar rekap saran untuk penguji", lembar: ["rekap-hasil"] },
      { id: "hasil-ttd-berita-acara", ...TTD_BERITA_ACARA, peragaan: "ttd-berita-acara-hasil" },
      {
        id: "hasil-unggah-berita-acara",
        judul: "Unggah berita acara seminar hasil",
        catatan: "Lewat Layanan Lainnya di MY SAMS. Tulis juga nilai dari tiap dosen, atau tulis bahwa dosennya input sendiri.",
        peragaan: "berita-acara-hasil",
        tautan: MY_SAMS,
      },
    ],
  },
  {
    kode: "tutup",
    nama: "Ujian Tutup",
    keterangan: "Revisi hasil, ujian skripsi, lalu yudisium.",
    tugas: [
      { id: "tutup-revisi", judul: "Revisi skripsi dari seminar hasil" },
      {
        id: "tutup-lembar-revisi",
        judul: "Buat lembar pengesahan revisi hasil",
        catatan: "Wajib dibuat setelah berita acara seminar hasil dikumpulkan, supaya kamu bisa ujian tutup.",
        lembar: ["revisi-hasil"],
      },
      {
        id: "tutup-lembar-skripsi",
        judul: "Siapkan lembar konsultasi skripsi",
        lembar: ["konsultasi-skripsi"],
      },
      {
        id: "tutup-bimbingan-penguji",
        judul: "Bimbingan revisi dengan Penguji I dan II",
        isiLembar: "revisi-hasil",
        pesan: "bimbingan",
        berkas: ["Naskah", "Lembar pengesahan revisi hasil"],
        denah: "dosen",
      },
      { id: "tutup-acc-penguji", judul: "Revisi hasil disetujui kedua penguji" },
      { id: "tutup-ttd-revisi", judul: "Lengkapi tanda tangan lembar pengesahan revisi hasil", ...ttdRevisi("mendaftar ujian tutup") },
      {
        id: "tutup-bimbingan-pembimbing",
        judul: "Bimbingan akhir dengan Pembimbing I dan II",
        isiLembar: "konsultasi-skripsi",
        pesan: "bimbingan",
        berkas: ["Naskah", "Lembar konsultasi", "Lembar pengesahan revisi hasil"],
        denah: "dosen",
      },
      { id: "tutup-acc-pembimbing", judul: "Skripsi disetujui kedua pembimbing" },
      {
        id: "tutup-lembar-pengesahan",
        judul: "Buat lembar pengesahan skripsi",
        catatan: "Wajib dibuat setelah skripsimu disetujui pembimbing.",
        lembar: ["pengesahan-skripsi"],
      },
      { id: "tutup-ttd-pengesahan", judul: "Lengkapi tanda tangan lembar pengesahan skripsi", ...ttdPengesahan("ujian tutup") },
      { id: "tutup-riwayat", judul: "Cetak riwayat hidup", catatan: "Dimasukkan ke salah satu map merah sebelum ujian." },
      {
        id: "tutup-daftar",
        judul: "Daftar ujian tutup",
        isiLembar: "pengesahan-skripsi",
        catatan:
          "Ada 8 berkas wajib, digabung jadi satu PDF maksimal 2 MB. Kalau lembar persetujuan jadwal ujian baru dikirim admin setelah kamu mendaftar, tambahkan ke PDF itu, lalu daftar lagi.",
        langkah: [
          "Di MY SAMS, pilih Daftar Ujian Tutup.",
          "Tulis nama, NIM, dan judul. Kalau judulnya berbeda dari SK Pembimbing, tulis judul yang baru di kolom Detail Layanan.",
          "Scan semua berkas wajib, lalu gabungkan jadi satu PDF.",
          "Unggah PDF-nya di Lampiran File.",
        ],
        berkas: [
          "Permohonan ujian akhir yang ditandatangani Kabag Akademik UNM (dari SIAKAD)",
          "Transkrip nilai sebelum ujian (finalisasi awal)",
          "Bukti pembayaran UKT terakhir",
          "Ijazah terakhir",
          "Bebas pustaka UNM",
          "Lembar persetujuan ujian yang ditandatangani pembimbing dan penguji (lembar pengesahan revisi hasil dan lembar pengesahan skripsi)",
          "Lembar persetujuan jadwal ujian dari jurusan atau prodi",
          "KRS semester berjalan yang memuat skripsi, ditandatangani dosen PA",
        ],
        tautan: MY_SAMS,
      },
      { id: "tutup-cetak-skripsi", judul: "Cetak naskah skripsi (5 rangkap, jilid biasa)" },
      { id: "tutup-undangan", judul: "Unduh undangan ujian skripsi" },
      {
        id: "tutup-hubungi-dosen",
        judul: "Kabari pembimbing dan penguji",
        pesan: "seminar",
        catatan: "Paling lambat 3 hari sebelum ujian, lalu ingatkan lagi pada harinya.",
      },
      {
        id: "tutup-perlengkapan",
        judul: "Siapkan perlengkapan hari ujian",
        berkas: ["2 lembar meterai Rp10.000", "Konsumsi", "Selempang (bila ingin)"],
      },
      { id: "tutup-rekap", judul: "Siapkan lembar rekap saran untuk penguji", lembar: ["rekap-tutup"] },
      {
        id: "tutup-terima-naskah",
        judul: "Kumpulkan lembar terima naskah",
        catatan: "Yang kamu simpan sejak seminar proposal dan seminar hasil. Dikumpulkan ke Admin Jurusan setelah ujian tutup.",
      },
      {
        id: "tutup-yudisium",
        judul: "Urus berita acara yudisium",
        catatan: "Setelah ujian, di subbagian akademik Fakultas Teknik lantai 2. Bawa meterai.",
      },
      {
        id: "tutup-finalisasi-akhir",
        judul: "Ajukan finalisasi nilai akhir",
        catatan: "Sebaiknya sehari setelah ujian. Transkrip akhir diberikan setelah disetujui.",
        langkah: [
          "Di MY SAMS, pilih Finalisasi Nilai Akhir.",
          "Tulis nama dan NIM.",
          "Unggah scan halaman pertama dan rekap nilai dari berita acara yudisium.",
        ],
        tautan: MY_SAMS,
      },
      {
        id: "tutup-transkrip",
        judul: "Cetak transkrip nilai akhir (3 rangkap)",
        catatan: "Cocokkan judul skripsinya, lalu minta paraf admin sebelum tanda tangan Wakil Dekan I.",
      },
      {
        id: "tutup-antar-map",
        judul: "Antar map merah untuk finalisasi akhir",
        catatan: "Tambahkan berita acara yudisium dan transkrip akhir.",
        langkah: [
          "Di Menara Phinisi, minta stempel NIM di lantai 1.",
          "Lanjut ke bagian akademik (ruangan 115) untuk finalisasi akhir.",
          "Selesaikan di ruangan 114, tepat di depannya.",
        ],
      },
    ],
  },
  {
    kode: "wisuda",
    nama: "Wisuda",
    keterangan: "Registrasi, berkas wisuda, dan pengambilan toga.",
    tugas: [
      {
        id: "wisuda-registrasi",
        judul: "Registrasi wisuda daring",
        tautan: { label: "Buka registrasi wisuda", url: "https://registrasi.unm.ac.id/wisuda/" },
      },
      { id: "wisuda-cetak", judul: "Cetak bukti registrasi (2 rangkap)" },
      {
        id: "wisuda-berkas",
        judul: "Lengkapi berkas wisuda",
        catatan: "Bagi ke dua map merah. Cek jumlah rangkap tiap berkas ke bagian akademik.",
        berkas: [
          "Transkrip nilai sebelum dan setelah ujian",
          "Fotokopi KTP",
          "Bukti registrasi wisuda",
          "Permohonan ujian dari SIAKAD",
          "Fotokopi ijazah terakhir",
          "Keterangan bebas pustaka UNM",
          "Bukti pembayaran UKT terakhir",
          "Berita acara yudisium",
          "4 pas foto hitam putih 3x4",
        ],
      },
      { id: "wisuda-kumpul", judul: "Kumpulkan berkas ke bagian akademik fakultas" },
      { id: "wisuda-ukuran", judul: "Isi formulir ukuran baju wisuda" },
      {
        id: "wisuda-permohonan-ijazah",
        judul: "Simpan lembar permohonan penerbitan ijazah",
        catatan: "Diberikan fakultas setelah mendaftar wisuda dan dipakai lagi pada tahap berikutnya.",
      },
      { id: "wisuda-bayar", judul: "Bayar biaya wisuda", catatan: "Tanyakan jumlah dan cara bayarnya ke bagian akademik." },
      { id: "wisuda-baju", judul: "Ambil baju wisuda" },
    ],
  },
  {
    kode: "penyebaran",
    nama: "Penyebaran Skripsi",
    keterangan: "Menjilid, menyetor skripsi, dan mengambil ijazah.",
    tugas: [
      { id: "sebar-revisi", judul: "Revisi skripsi dari ujian tutup" },
      {
        id: "sebar-format",
        judul: "Periksakan format skripsi ke admin JTIK",
        catatan: "Bawa naskah. Lembar bukti penyetoran diberikan pada tahap ini.",
        denah: "admin",
      },
      {
        id: "sebar-pengesahan",
        judul: "Cetak lembar pengesahan skripsi akhir (7 lembar)",
        catatan: "Diunduh dari menu Skripsi di sistem akademik. Semua tanda tangannya harus basah.",
      },
      {
        id: "sebar-ttd-dosen",
        judul: "Minta tanda tangan pembimbing dan penguji",
        pesan: "tanda-tangan",
        catatan: "Sekalian tanyakan apakah skripsinya diminta dalam bentuk cetak atau file.",
      },
      {
        id: "sebar-jilid",
        judul: "Cetak dan jilid skripsi hardcover",
        isiLembar: "persetujuan-publikasi",
        catatan:
          "Lembar pengesahan di semua rangkap harus asli. Lembar pernyataan keaslian yang asli dipakai untuk perpustakaan fakultas.",
      },
      { id: "sebar-ttd-ketua", judul: "Minta tanda tangan ketua penguji" },
      {
        id: "sebar-ttd-dekan",
        judul: "Minta tanda tangan dan stempel dekan",
        catatan: "Titipkan skripsi di meja khusus dekanat lantai 2, lalu cek secara berkala.",
      },
      { id: "sebar-scan", judul: "Scan lembar pengesahan ke file skripsi" },
      { id: "sebar-dosen", judul: "Serahkan skripsi ke pembimbing dan penguji" },
      { id: "sebar-sekjur", judul: "Perlihatkan skripsi ke sekretaris jurusan", berkas: ["Lembar bukti penyetoran"], denah: "sekjur" },
      { id: "sebar-pustaka-jtik", judul: "Setor skripsi ke perpustakaan jurusan", berkas: ["Lembar bukti penyetoran"], denah: "perpus" },
      {
        id: "sebar-eskripsi",
        judul: "Unggah file ke E-Skripsi JTIK",
        isiLembar: "persetujuan-publikasi",
        catatan: "Nama berkas: NIM_NamaLengkap.pdf",
        tautan: { label: "Buka E-Skripsi", url: "https://e-skripsi.jtik.ft.unm.ac.id/" },
      },
      {
        id: "sebar-pustaka-unm",
        judul: "Unggah file ke perpustakaan UNM",
        isiLembar: "persetujuan-publikasi",
        langkah: ["Masuk dengan akun SIA.", "Buka menu Karya Ilmiah, lalu unggah.", "Lengkapi formulir dan kirim."],
        tautan: PUSTAKA,
      },
      {
        id: "sebar-surat-penyerahan",
        judul: "Cetak surat penyerahan karya ilmiah (2 rangkap)",
        catatan: "Tersedia setelah unggahan disetujui perpustakaan UNM.",
      },
      {
        id: "sebar-ttd-kajur",
        judul: "Minta tanda tangan ketua jurusan",
        catatan: "Pada lembar penyetoran skripsi dan lembar tanda bukti pengambilan ijazah, lalu minta stempel di ruang Admin PTIK.",
        denah: "kajur",
      },
      { id: "sebar-cd", judul: "Buat CD skripsi" },
      {
        id: "sebar-pustaka-ft",
        judul: "Setor skripsi ke perpustakaan fakultas",
        berkas: [
          "Tanda bukti pengambilan ijazah",
          "Lembar bukti penyetoran",
          "Surat penyerahan karya ilmiah",
          "CD skripsi",
          "Skripsi dengan lembar keaslian asli",
        ],
      },
      {
        id: "sebar-ijazah",
        judul: "Ambil ijazah dan transkrip nilai",
        catatan: "Di subbagian akademik Fakultas Teknik lantai 2.",
        berkas: ["Tanda bukti pengambilan ijazah", "Lembar bukti penyetoran", "Surat penyerahan karya ilmiah"],
      },
    ],
  },
];

export const SEMUA_TUGAS = ALUR.flatMap((t) => t.tugas);

export type IkonPos =
  | "pensil"
  | "unggah"
  | "folder"
  | "obrolan"
  | "daftar"
  | "panggung"
  | "telusur"
  | "periksa"
  | "nilai"
  | "buku"
  | "stempel"
  | "toga"
  | "kirim"
  | "ijazah";

type KelompokPos = {
  kode: string;
  nama: string;
  ikon: IkonPos;
  /** Diisi untuk pos seminar atau ujian, tampil sebagai label khusus di peta. */
  acara?: string;
  /** Berkas yang wajib dimiliki lebih dulu. Posnya diberi tanda di peta, dan isinya muncul saat tandanya ditekan. */
  wajib?: string;
  /** Berkas dari halaman /berkas untuk pos ini, bukan untuk satu tugas tertentu. */
  unduh?: KodeBerkas;
  /** Langkah singkat sebelum mulai, tampil di atas daftar tugas. Bukan tugas, jadi tidak dihitung. */
  panduan?: string[];
  /** Id tugas di `ALUR`. Tiap tugas harus masuk tepat satu pos. */
  tugas: string[];
};

const PENGESAHAN_WAJIB =
  "Ketika mengurus berkas ini, Anda diwajibkan memiliki Lembar Pengesahan Seminar Hasil yang di-TTD 1 dosen pembimbing.";

const wajibLengkap = (sebelum: string, lembar: string, penguji = false) =>
  `Sebelum ${sebelum}, ${lembar} harus sudah lengkap: tanda tangan ${penguji ? "Penguji I dan II, " : ""}Pembimbing I dan II, ketua prodi, dan ketua jurusan, paraf Sekjur, serta stempel dari ruang Admin PTIK.`;

/** Pengelompokan tugas tiap tahap menjadi pos di peta /alur. */
const KELOMPOK: Record<string, KelompokPos[]> = {
  judul: [
    {
      kode: "judul-ajukan",
      nama: "Ajukan Judul",
      ikon: "pensil",
      panduan: [
        "Tentukan topik yang kamu minati dan mau kamu tekuni berbulan-bulan.",
        "Cari masalah nyata di topik itu, misalnya di sekolah, kampus, atau tempat magang.",
        "Baca beberapa penelitian serupa. Catat apa yang belum mereka bahas.",
        "Cek apakah datanya bisa kamu dapat dan waktunya cukup.",
        "Siapkan 3 pilihan judul, lalu isi formulirnya.",
      ],
      tugas: [
        "judul-formulir",
        "judul-konsultasi",
        "judul-acc",
        "judul-ttd-kaprodi",
      ],
    },
    {
      kode: "judul-simpel",
      nama: "Akun SIMPEL",
      ikon: "unggah",
      tugas: [
        "judul-akun-simpel",
        "judul-unggah",
      ],
    },
    {
      kode: "judul-sk-pembimbing",
      nama: "SK Pembimbing",
      ikon: "ijazah",
      tugas: [
        "judul-sk",
      ],
    },
  ],
  proposal: [
    {
      kode: "proposal-siapkan",
      nama: "Naskah & Berkas",
      ikon: "folder",
      tugas: [
        "proposal-naskah",
        "proposal-krs",
        "proposal-cetak-sk",
        "proposal-lembar-konsultasi",
      ],
    },
    {
      kode: "proposal-bimbingan",
      nama: "Bimbingan",
      ikon: "obrolan",
      tugas: [
        "proposal-bimbingan-2",
        "proposal-acc-2",
        "proposal-bimbingan-1",
        "proposal-acc-1",
      ],
    },
    {
      kode: "proposal-pengesahan",
      nama: "Lembar Pengesahan",
      ikon: "stempel",
      tugas: [
        "proposal-lembar-pengesahan",
        "proposal-ttd-pengesahan",
      ],
    },
    {
      kode: "proposal-pendaftaran",
      nama: "Daftar Seminar",
      ikon: "daftar",
      wajib: wajibLengkap("mendaftar seminar proposal", "lembar pengesahan proposal"),
      tugas: [
        "proposal-ikut-seminar",
        "proposal-ppt",
        "proposal-daftar",
        "proposal-undangan",
      ],
    },
    {
      kode: "proposal-seminar",
      nama: "Hari Seminar",
      ikon: "panggung",
      acara: "Seminar Proposal",
      unduh: "background-seminar-proposal",
      tugas: [
        "proposal-hubungi-dosen",
        "proposal-cetak-berita-acara",
        "proposal-rekap",
        "proposal-ttd-berita-acara",
        "proposal-unggah-berita-acara",
      ],
    },
  ],
  hasil: [
    {
      kode: "hasil-revisi",
      nama: "Revisi Proposal",
      ikon: "pensil",
      tugas: [
        "hasil-lembar-revisi",
        "hasil-bimbingan-penguji",
        "hasil-acc-penguji",
        "hasil-ttd-revisi",
      ],
    },
    {
      kode: "hasil-instrumen",
      nama: "Validasi Instrumen",
      ikon: "stempel",
      tugas: [
        "hasil-izin-validator",
        "hasil-lembar-validator",
        "hasil-minta-validator",
        "hasil-validasi",
      ],
    },
    {
      kode: "hasil-izin-penelitian",
      nama: "Izin Penelitian",
      ikon: "unggah",
      wajib: wajibLengkap("turun penelitian", "lembar pengesahan revisi proposal", true),
      tugas: [
        "hasil-izin",
        "hasil-izin-balasan",
        "hasil-izin-provinsi",
      ],
    },
    {
      kode: "hasil-penelitian",
      nama: "Penelitian",
      ikon: "telusur",
      tugas: [
        "hasil-naskah",
        "hasil-selesai-meneliti",
      ],
    },
    {
      kode: "hasil-bimbingan",
      nama: "Bimbingan Hasil",
      ikon: "obrolan",
      tugas: [
        "hasil-lembar-konsultasi",
        "hasil-bimbingan-pembimbing",
        "hasil-acc-pembimbing",
      ],
    },
    {
      kode: "hasil-pengesahan",
      nama: "Lembar Pengesahan",
      ikon: "stempel",
      tugas: [
        "hasil-lembar-pengesahan",
        "hasil-ttd-pengesahan",
      ],
    },
    {
      kode: "hasil-cek-naskah",
      nama: "Pengecekan Naskah Skripsi",
      ikon: "periksa",
      wajib: PENGESAHAN_WAJIB,
      tugas: [
        "hasil-cek-hubungi",
        "hasil-cek-bayar",
        "hasil-cek-formulir",
        "hasil-cek-kirim",
        "hasil-cek-tunggu",
        "hasil-cek-batas",
        "hasil-plagiarisme",
      ],
    },
    {
      kode: "hasil-finalisasi",
      nama: "Finalisasi Nilai",
      ikon: "nilai",
      wajib: PENGESAHAN_WAJIB,
      tugas: [
        "hasil-finalisasi-awal",
        "hasil-transkrip",
        "hasil-foto",
      ],
    },
    {
      kode: "hasil-pustaka",
      nama: "Bebas Lab & Pustaka",
      ikon: "buku",
      wajib: PENGESAHAN_WAJIB,
      tugas: [
        "hasil-bebas-lab",
        "hasil-buku",
        "hasil-map",
        "hasil-pustaka-jtik",
        "hasil-pustaka-ft",
        "hasil-pustaka-unm",
        "hasil-cetak-pustaka",
      ],
    },
    {
      kode: "hasil-map-merah",
      nama: "Berkas Map Merah",
      ikon: "folder",
      wajib: PENGESAHAN_WAJIB,
      tugas: [
        "hasil-simawa",
        "hasil-cetak-simawa",
        "hasil-ijazah",
        "hasil-ktp",
        "hasil-ukt",
        "hasil-susun-map",
      ],
    },
    {
      kode: "hasil-pendaftaran",
      nama: "Daftar Seminar",
      ikon: "daftar",
      wajib: wajibLengkap("mendaftar seminar hasil", "lembar pengesahan hasil penelitian"),
      tugas: [
        "hasil-ikut-seminar",
        "hasil-ppt",
        "hasil-daftar",
        "hasil-undangan",
      ],
    },
    {
      kode: "hasil-seminar",
      nama: "Hari Seminar",
      ikon: "panggung",
      acara: "Seminar Hasil",
      unduh: "background-seminar-hasil",
      tugas: [
        "hasil-hubungi-dosen",
        "hasil-cetak-berita-acara",
        "hasil-rekap",
        "hasil-ttd-berita-acara",
        "hasil-unggah-berita-acara",
      ],
    },
  ],
  tutup: [
    {
      kode: "tutup-siapkan",
      nama: "Revisi & Siapkan Lembar",
      ikon: "pensil",
      tugas: [
        "tutup-revisi",
        "tutup-lembar-revisi",
        "tutup-lembar-skripsi",
      ],
    },
    {
      kode: "tutup-bimbingan",
      nama: "Bimbingan",
      ikon: "obrolan",
      tugas: [
        "tutup-bimbingan-penguji",
        "tutup-acc-penguji",
        "tutup-ttd-revisi",
        "tutup-bimbingan-pembimbing",
        "tutup-acc-pembimbing",
      ],
    },
    {
      kode: "tutup-pengesahan",
      nama: "Lembar Pengesahan",
      ikon: "stempel",
      tugas: [
        "tutup-lembar-pengesahan",
        "tutup-ttd-pengesahan",
      ],
    },
    {
      kode: "tutup-pendaftaran",
      nama: "Daftar Ujian",
      ikon: "daftar",
      wajib: `${wajibLengkap("mendaftar ujian tutup", "lembar pengesahan skripsi")} Lembar pengesahan revisi hasil juga harus lengkap, termasuk tanda tangan Penguji I dan II.`,
      tugas: [
        "tutup-riwayat",
        "tutup-daftar",
        "tutup-cetak-skripsi",
        "tutup-undangan",
      ],
    },
    {
      kode: "tutup-ujian",
      nama: "Hari Ujian",
      ikon: "panggung",
      acara: "Ujian Skripsi",
      tugas: [
        "tutup-hubungi-dosen",
        "tutup-perlengkapan",
        "tutup-rekap",
      ],
    },
    {
      kode: "tutup-nilai-akhir",
      nama: "Yudisium & Nilai Akhir",
      ikon: "nilai",
      tugas: [
        "tutup-terima-naskah",
        "tutup-yudisium",
        "tutup-finalisasi-akhir",
        "tutup-transkrip",
        "tutup-antar-map",
      ],
    },
  ],
  wisuda: [
    {
      kode: "wisuda-pendaftaran",
      nama: "Daftar Wisuda",
      ikon: "daftar",
      tugas: [
        "wisuda-registrasi",
        "wisuda-cetak",
        "wisuda-berkas",
        "wisuda-kumpul",
      ],
    },
    {
      kode: "wisuda-persiapan",
      nama: "Pembayaran & Baju",
      ikon: "toga",
      tugas: [
        "wisuda-ukuran",
        "wisuda-permohonan-ijazah",
        "wisuda-bayar",
        "wisuda-baju",
      ],
    },
  ],
  penyebaran: [
    {
      kode: "sebar-naskah",
      nama: "Naskah Akhir",
      ikon: "pensil",
      tugas: [
        "sebar-revisi",
        "sebar-format",
        "sebar-pengesahan",
      ],
    },
    {
      kode: "sebar-tanda-tangan",
      nama: "Tanda Tangan & Jilid",
      ikon: "stempel",
      tugas: [
        "sebar-ttd-dosen",
        "sebar-jilid",
        "sebar-ttd-ketua",
        "sebar-ttd-dekan",
        "sebar-scan",
      ],
    },
    {
      kode: "sebar-serahkan",
      nama: "Serahkan Skripsi",
      ikon: "kirim",
      tugas: [
        "sebar-dosen",
        "sebar-sekjur",
        "sebar-pustaka-jtik",
      ],
    },
    {
      kode: "sebar-unggah",
      nama: "Unggah Daring",
      ikon: "unggah",
      tugas: [
        "sebar-eskripsi",
        "sebar-pustaka-unm",
        "sebar-surat-penyerahan",
      ],
    },
    {
      kode: "sebar-ambil-ijazah",
      nama: "Ambil Ijazah",
      ikon: "ijazah",
      tugas: [
        "sebar-ttd-kajur",
        "sebar-cd",
        "sebar-pustaka-ft",
        "sebar-ijazah",
      ],
    },
  ],
};

export type Pos = Omit<KelompokPos, "tugas"> & { tugas: Tugas[] };
export type Dunia = Tahap & { nomor: number; pos: Pos[] };

/** Tahap skripsi beserta posnya, satu warna tiap tahap di peta. Build gagal bila ada tugas yang terlewat atau ganda. */
export const DUNIA: Dunia[] = ALUR.map((tahap, i) => {
  const kelompok = KELOMPOK[tahap.kode] ?? [];
  const id = kelompok.flatMap((p) => p.tugas);
  const salah = [
    ...tahap.tugas.filter((t) => !id.includes(t.id)).map((t) => t.id),
    ...id.filter((x, n) => id.indexOf(x) !== n || !tahap.tugas.some((t) => t.id === x)),
  ];
  if (salah.length) throw new Error(`Pengelompokan pos "${tahap.kode}" belum benar: ${salah.join(", ")}`);
  return {
    ...tahap,
    nomor: i + 1,
    pos: kelompok.map((p) => ({ ...p, tugas: tahap.tugas.filter((t) => p.tugas.includes(t.id)) })),
  };
});

/** Semua pos sesuai urutan peta. */
export const SEMUA_POS = DUNIA.flatMap((dunia) => dunia.pos.map((pos) => ({ dunia, pos })));

/** Kode pos tempat sebuah tugas berada. */
export const posMilik = (idTugas: string) =>
  SEMUA_POS.find(({ pos }) => pos.tugas.some((t) => t.id === idTugas))?.pos.kode ?? "";
