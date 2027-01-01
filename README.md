# Skripsi Dakusaido

Formulir untuk mengisi permohonan judul, lembar konsultasi, pengesahan, rekap saran, validasi, dan persetujuan publikasi skripsi JTIK UNM. Hasilnya PDF A4 siap cetak; permohonan judul dan lembar validasi bisa juga disimpan sebagai Word.

Proyek ini dikembangkan dari [Sistem Administrasi Skripsi JTIK](https://github.com/SyeimamSayyid/Sistem-Adminsitarsi-Skripsi-Jtik) karya SyeimamSayyid. Fitur yang ditambahkan di sini:

- **Alur**: daftar tugas skripsi dari pengajuan judul sampai pengambilan ijazah, bisa dicentang.
- **Progres**: persentase kemajuan dan tugas berikutnya. Login Google opsional supaya centang tersimpan di akun.
- **Pesan**: penyusun pesan WhatsApp untuk dosen.
- **Berkas**: unduhan formulir, panduan, dan gambar latar seminar.
- Menu utama di semua halaman.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3107. Untuk pemakaian sehari-hari, jalankan `npm run build` sekali lalu `npm start`.

## Hosting

Proyek ini berjalan di hosting yang mendukung Next.js, misalnya Vercel. Perintah build `npm run build`, Node.js minimal 22. Pakai alamat HTTPS supaya PDF bisa langsung dilampirkan ke WhatsApp dari HP.

## Login dan simpan progres

Tanpa pengaturan ini web tetap berjalan, hanya tombol loginnya tidak tampil.

1. Buat proyek Supabase, lalu jalankan SQL di `supabase/migrations`.
2. Isi `.env.local` (di hosting: variabel lingkungan, sebelum build):

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

   Jangan pakai secret key atau service role key.
3. Aktifkan provider Google di Supabase beserta Client ID dan Client Secret-nya. Di Google Cloud, isi redirect URI `https://<ref>.supabase.co/auth/v1/callback`.
4. Di Supabase, **Authentication > URL Configuration**, daftarkan alamat web di Redirect URLs, misalnya `http://localhost:3107/**`.

Yang dikirim hanya id tugas, status selesai, dan waktu perubahannya. `id` tugas di `src/lib/alur.ts` jangan diganti karena centang yang tersimpan memakai id itu. Pengirimannya ada di `src/lib/sinkron.ts`.

## Halaman

- `/` beranda: perkenalan, cuplikan peta, semua fitur, dokumen rujukan, lalu cara memakai lembarnya. Yang sudah punya progres melihat langkah berikutnya di paling atas.
- Intro dakusaido tampil sekali di beranda pada kunjungan pertama, lalu ditandai di `localStorage` (`src/lib/intro.ts`). Tombol **Putar intro** memutarnya lagi.
- `/isi/<lembar>` formulir. Tiap lembar punya alamat sendiri, misalnya `/isi/pengesahan-skripsi`, sehingga tautannya bisa langsung dibagikan.
- `/alur` peta tugas. Isi tugas, dan pembagian posnya ada di `src/lib/alur.ts`. Kartu target lulus di atasnya memakai tanggal di `src/lib/kalender.ts`; tenggat tiap tahap dihitung mundur dari batas lulus di `src/lib/target.ts`. Isi pop-up "Lihat seluruh kalender akademik 2027" ada di `src/lib/kalender-akademik.ts`. Logo kegiatan dan hari liburnya ada di `src/lib/logo-kalender.ts`; hari libur dicocokkan dari namanya.
- Kalender bimbingan di `/alur` menampilkan hari yang bisa dipakai bimbingan dan liburnya. Saat libur, `/alur` dan `/pesan` menampilkan "Hari ini kampus libur" beserta hari bimbingan berikutnya. Hari liburnya dari kalender umum "Hari libur di Indonesia" milik Google, diambil server sekali sehari tanpa kunci API (`src/lib/libur.ts`), ditambah `LIBUR_KAMPUS` di `src/lib/kalender.ts`.
- `/kalender.ics` jadwal semester dan libur kampus untuk tombol "Sambungkan via Google Calendar?". Di komputer pengguna berlangganan semuanya; di HP tanggalnya ditambahkan satu per satu, karena Google tidak menerima langganan dari HP.
- `/progres` ringkasan kemajuan dari centang di `/alur`.
- `/privasi` data apa yang disimpan dan di mana.
- `/pesan` penyusun pesan WhatsApp. Kalimatnya ada di `src/lib/pesan.ts`. Nomor WhatsApp pemeriksa plagiarisme ada di `PEMERIKSA_NASKAH` pada berkas yang sama.
- `/berkas` unduhan. Daftarnya ada di `src/lib/berkas.ts`, berkasnya di `public/berkas`.

## Mengisi dosen

Tiap dosen bisa diisi dengan dua cara:

- **Cari di daftar**: gulir atau ketik sebagian nama, lalu pilih. NIP terisi otomatis.
- **Tulis manual**: untuk dosen yang belum ada di daftar. Tautan ke halaman dosen Fakultas Teknik UNM tersedia di bawah isian.

Setelah dosen dipilih, namanya bisa diperbaiki lewat **Ubah nama**, misalnya bila gelarnya bertambah. NIP tidak berubah.

Satu dosen hanya bisa memegang satu peran di antara pembimbing dan penguji. Dosen yang sudah menjadi Pembimbing I, misalnya, tidak bisa dipilih lagi sebagai Pembimbing II atau penguji. Dua validator di satu lembar validasi juga harus berbeda, tetapi validator sistem boleh sama dengan validator media atau angket. Aturannya ada di `src/lib/periksa.ts`.

Daftarnya ada di `src/lib/dosen.ts`, satu baris per dosen. Nama tercetak persis seperti tertulis di sana.

NIP wajib diisi untuk semua dosen, termasuk di rekap saran yang tidak mencetaknya.

## Menyimpan dan mengirim PDF

- **Simpan PDF** mengunduh berkas ke HP atau laptop.
- **Kirim ke WA** di HP membuka menu berbagi dengan PDF sudah terlampir. Di laptop, WhatsApp Web tidak menerima lampiran dari situs lain, jadi PDF disimpan dulu lalu muncul panduan melampirkannya.
- **Cetak** membuka PDF di tab baru.
- **Simpan Word** hanya ada di permohonan judul dan lembar validasi, supaya isi lembarnya bisa disesuaikan.

Menu berbagi di HP hanya tersedia bila situs dibuka lewat HTTPS. Lewat alamat `http://` biasa, HP memakai cara yang sama dengan laptop.

## Lembar yang tersedia

| Tahap | Konsultasi | Pengesahan | Rekap saran | Pengesahan revisi |
| --- | --- | --- | --- | --- |
| Proposal penelitian | 2 halaman | 1 halaman | 2 halaman (Seminar Proposal) | 1 halaman |
| Hasil penelitian | 2 halaman | 1 halaman | 2 halaman (Seminar Hasil) | 1 halaman |
| Skripsi | 2 halaman | 1 halaman | 2 halaman (Seminar Tutup) | – |

Lembar konsultasi berisi satu halaman untuk tiap pembimbing, rekap saran satu halaman untuk tiap penguji. Susunan bab di rekap saran diatur lewat `bagian` di `src/lib/lembar.ts`.

### Permohonan judul dan persetujuan publikasi

- `/isi/permohonan-judul`: 7 halaman, yaitu identitas beserta tiga judul, lalu halaman latar belakang dan halaman kerangka pikir untuk tiap judul. Susunannya di `src/lib/permohonan.ts`, templat Word-nya `public/templat/permohonan-judul.docx`. Ketiga judul, latar belakang singkat, dan gambar kerangka pikirnya wajib diisi. Gambar kerangka pikir diolah di browser dan disimpan di IndexedDB (`src/lib/gambar-kerangka.ts`).
- `/isi/persetujuan-publikasi`: 1 halaman tanpa kop. Kalimatnya disalin dari format resmi di `src/lib/publikasi.ts`.

### Lembar validasi

Ada di tahap **Validasi**, terpisah dari lembar lain. Ada dua lembar, masing-masing untuk **sistem**, **media**, dan **angket**. Tiap validasi butuh 2 dosen validator, dan tiap validator mendapat satu rangkap berisi 2 halaman (bisa 3 bila judulnya sangat panjang).

| Lembar | Alamat | Templat Word |
| --- | --- | --- |
| Lembar validasi | `/isi/validasi-sistem`, `-media`, `-angket` | `public/templat/lembar-validasi.docx` |
| Penilaian lembar validasi | `/isi/penilaian-sistem`, `-media`, `-angket` | `public/templat/penilaian-validasi.docx` |

Yang diisi otomatis hanya nama, NIM, judul, nama dan NIP validator, tanggal, nama instrumen di judul, dan program studi (lembar validasi). Bagian Tujuan dan Penilaian di lembar validasi sengaja dikosongkan supaya diisi mahasiswa lewat berkas Word. Isi penilaian lembar validasi sama dengan format aslinya. Kedua lembar memakai validator yang sama untuk instrumen yang sama. Sebutan instrumennya ada di `INSTRUMEN` di `src/lib/lembar.ts`.

Bila isi penilaiannya berubah, ubah di dua tempat: `src/lib/validasi.ts` untuk PDF dan pratinjau, serta templat Word-nya. Tulisan `{{JUDUL}}`, `{{NAMA}}`, dan sejenisnya di templat jangan dihapus karena di situlah isian dimasukkan (`src/lib/word.ts`).

## Yang mungkin perlu diubah

| Kebutuhan | Berkas |
| --- | --- |
| Ganti ketua jurusan atau pimpinan prodi | `src/lib/pejabat.ts` |
| Ganti sebutan jabatan pimpinan prodi di satu lembar | `jabatanProdi` di `src/lib/lembar.ts` |
| Tambah atau perbaiki dosen di daftar, ganti tautan data dosen | `src/lib/dosen.ts` |
| Tambah semester atau libur kampus, ubah tanggal bimbingan, batas lulus, dan jadwal UKT | `src/lib/kalender.ts` |
| Ubah perkiraan lama tiap tahap untuk target lulus dan rencana darurat | `LAMA_TAHAP` di `src/lib/target.ts` |
| Ubah teks beranda | `src/app/page.tsx` |
| Ubah contoh data dan urutan animasi pengisian | `src/lib/contoh.ts` |
| Ubah kartu fitur dan kalimat perkenalan di beranda (angkanya dihitung otomatis) | `FITUR` di `src/app/page.tsx` |
| Ubah kalimat, urutan, dan lama intro di kunjungan pertama | `src/components/isi-intro.tsx` dan `src/components/isi-intro.css` |
| Ubah gambar bergerak di kartu fitur | `src/components/gambar-fitur.tsx` dan `src/components/fitur.css` |
| Ubah gambar siang dan malam "Buka jam berapa pun" | `src/components/kapan-saja.tsx` |
| Tambah dokumen atau situs rujukan di beranda | `src/lib/rujukan.ts` |
| Ubah daftar "Siapkan dulu" dan letak sorotannya di lembar | `PERSIAPAN` di `src/app/page.tsx` |
| Ubah gambar Simpan PDF, Kirim ke WA, dan Cetak di beranda | `src/components/gambar-hasil.tsx` |
| Ubah urutan dan kecepatan peragaan tanda tangan di beranda | `src/lib/adegan-tinta.ts` |
| Ubah mesin lembar yang bergerak di beranda | `src/components/mesin-lembar.tsx` dan `src/components/mesin-lembar.css` |
| Ubah animasi cara mengajukan di SIAKAD | `src/components/adegan-siakad.tsx` |
| Ubah animasi cara membuat surat bebas lab | `src/components/adegan-bebas-lab.tsx` |
| Ubah animasi cara mengurus bebas pustaka JTIK | `src/components/adegan-pustaka-jtik.tsx` |
| Ubah animasi cara mengurus bebas pustaka UNM | `src/components/adegan-pustaka-unm.tsx` |
| Ubah animasi cara mengunduh SK Pembimbing | `src/components/adegan-sk-pembimbing.tsx` |
| Ubah animasi cara mengajukan finalisasi nilai awal | `src/components/adegan-finalisasi-awal.tsx` |
| Ubah animasi cara mengajukan akun SIMPEL | `src/components/adegan-akun-simpel.tsx` |
| Ubah animasi cara mendaftar seminar proposal dan hasil | `src/components/adegan-daftar-seminar.tsx` |
| Ubah contoh berkas pendukung seminar proposal | `src/components/adegan-berkas-proposal.tsx` |
| Ubah animasi cara mengunduh undangan seminar | `src/components/adegan-undangan.tsx` |
| Ubah animasi cara mengirim undangan dan naskah ke dosen | `src/components/adegan-kirim-undangan.tsx` |
| Ubah animasi pengingat dosen dan syarat mulai seminar | `src/components/adegan-pengingat.tsx` |
| Ubah animasi cara mengunggah berita acara seminar | `src/components/adegan-berita-acara.tsx` |
| Ubah contoh melengkapi nilai dan tanda tangan berita acara | `src/components/adegan-ttd-berita-acara.tsx` |
| Ubah denah, ruangan, dan rutenya di Jurusan JTIK | `src/components/adegan-denah.tsx` |
| Ubah pilihan tujuan, prodi, dan pintu masuk di denah | `src/components/denah-jurusan.tsx` |
| Ubah tiruan WhatsApp yang dipakai bersama oleh animasi-animasi itu | `src/components/adegan-whatsapp.tsx` |
| Ubah tiruan MY SAMS yang dipakai bersama oleh animasi-animasi itu | `src/components/adegan-my-sams.tsx` |
| Ubah tulisan hak cipta (tahunnya mengikuti jam perangkat) | `src/components/hak-cipta.tsx` |
| Ubah tombol simpan, WA, dan cetak | `src/components/aksi-berkas.tsx` |
| Ubah judul lembar, kalimat pernyataan, atau penjelasan tiap lembar | `src/lib/lembar.ts` |
| Ubah posisi teks atau tabel | `src/lib/tata-letak.ts` |
| Ubah kop | `src/lib/bagian-lembar.ts` |
| Ubah isi lembar validasi | `src/lib/validasi.ts` dan `public/templat` |
| Ubah gambar tanda tangan dan paraf contoh di beranda dan tombol "?" | `src/lib/tinta.ts` |
| Ubah gambar stempel contoh | `src/components/stempel.tsx` |
| Ubah warna tema terang dan gelap | `src/app/globals.css` dan `src/lib/tema.ts` |
| Ubah warna dan animasi halaman | `src/app/globals.css` |
| Ganti logo halaman (bukan logo di lembar cetak) | `src/gambar`, dipakai di `src/components/logo.tsx` |

## Catatan teknis

- PDF dibuat di browser. Isian lembar (nama, NIM, judul, dosen) tidak dikirim ke server dan disimpan di `localStorage`. Hanya centang progres yang dikirim, itu pun bila pengguna login.
- Pratinjau dan PDF memakai susunan yang sama dari `src/lib/tata-letak.ts` dan `src/lib/validasi.ts`.
- Logo di lembar cetak adalah `public/logo-unm.jpg` dari template Word, terpisah dari logo halaman.
- Animasi otomatis dimatikan bagi pengguna yang memilih "kurangi gerakan" di perangkatnya.
- Font lembar adalah Tinos (lisensi OFL), yang lebar hurufnya sama dengan Times New Roman. Berkas di `public/fonts` sudah diperkecil ke huruf Latin. Jangan aktifkan `subset` di `src/lib/pdf.ts` karena sebagian huruf akan hilang dari PDF.
