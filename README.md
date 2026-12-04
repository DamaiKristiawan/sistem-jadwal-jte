# Sistem Jadwal Mata Kuliah — Jurusan Teknik Elektro Universitas Lampung

Website Sistem Informasi dan Pengelolaan Jadwal Perkuliahan untuk **Jurusan Teknik Elektro (JTE), Fakultas Teknik Universitas Lampung**. Sistem ini dirancang untuk membantu Ketua Jurusan (Kajur), Admin Akademik, Dosen, dan Mahasiswa dalam menyusun, memvalidasi, memantau, dan mengekspor jadwal perkuliahan secara terstruktur dan bebas bentrok.

---

## Fitur Utama

### Portal Publik (Tanpa Login)
- **Beranda (`/`)**: Ringkasan semester aktif, pencarian jadwal langsung, pintasan semester, pratinjau agenda kuliah hari ini, ketersediaan ruang kosong langsung saat ini, serta penelusuran jadwal berdasarkan program studi dan konsentrasi.
- **Jadwal Kuliah (`/jadwal`)**: Tampilan jadwal dikelompokkan per hari dengan pencarian real-time dan filter multi-parameter (Tahun Akademik, Hari, Ruangan, Mata Kuliah, Dosen, Semester, Prodi/Konsentrasi, dan Kelas).
- **Ekspor & Cetak Jadwal**: Unduh jadwal resmi format **PDF (A4 Landscape 12 kolom)**, **Excel (`.xlsx`)**, atau **Cetak langsung** dari browser.
- **Matriks Penggunaan Ruangan (`/matrix`)**: Tampilan grid ruangan vs slot jam per hari untuk melihat keterisian ruangan secara visual.
- **Pencari Ruang Kosong (`/ruang-kosong`)**: Menemukan ruangan yang 100% tersedia pada hari, rentang jam, dan kapasitas minimal tertentu (lengkap dengan info jenis dan lokasi ruangan).

### Panel Pengelola — Admin & Ketua Jurusan (`/admin`)
- **Autentikasi & Hak Akses (`/login`)**: Login berbasis JWT HTTP-only cookie (`ADMIN` dan `KAJUR`).
- **Dashboard Pengelola (`/admin`)**: Statistik akademik, jadwal hari ini, serta **Panel Audit & Penyesuaian Jadwal** yang otomatis mendeteksi ketidaksesuaian kapasitas ruangan, durasi SKS, maupun bentrok jadwal.
- **Kelola Jadwal (`/admin/jadwal`)**:
  - Buat, ubah, kunci/buka kunci, dan hapus jadwal kuliah.
  - **Deteksi Bentrok Real-Time**: Memeriksa bentrokan **Ruangan**, **Tim Dosen (PJ, PD1–PD3)**, **Mata Kuliah**, serta **Kelas + Prodi + Semester** secara langsung saat mengisi form.
  - **Validasi Kapasitas Ruangan**: Membandingkan total peserta kelas (atau estimasi peserta mata kuliah) terhadap kapasitas maksimum ruangan.
  - **Penyesuaian Opsi Jam Sesuai SKS**: Pilihan mode **Pilih Slot Tersedia** (dengan filter durasi `1–4 SKS`) atau **Sesuaikan Jam SKS** (atur jam mulai + preset `1 SKS = 50 mnt`, `2 SKS = 100 mnt`, `3 SKS = 150 mnt`, `4 SKS = 200 mnt`) yang otomatis menghitung jam selesai dan membuat slot bila belum ada.
  - **Prioritas Dosen Lansia**: Dosen yang ditandai sebagai **Prioritas Lansia** otomatis mendapat prioritas penempatan ruang lantai dasar / ramah akses (`aksesLansia`) pada rekomendasi ruangan dan diaudit bila ditempatkan di lantai tinggi.
  - **Rekomendasi & Prioritas Penempatan Ruangan**: Memberikan peringkat ruangan (`Prioritas Lansia`, `Prioritas Utama`, `Alternatif`, `Kapasitas Kurang`, `Terpakai`) berdasarkan ketersediaan, prioritas akses dosen lansia, kecukupan kursi, efisiensi kapasitas, dan kesesuaian jenis ruangan (Ruang Kuliah / Laboratorium).
- **Matriks Pengelola (`/admin/matrix`)**: Klik slot kosong untuk langsung membuat jadwal atau klik jadwal terisi untuk mengubahnya.
- **Laporan & Utilisasi (`/admin/laporan`)**: Rekap beban mengajar dosen (jumlah jadwal, peran PJ/PD, total SKS) dan tingkat okupansi/utilisasi ruangan per minggu.
- **Manajemen Data Induk** (dilengkapi pencarian cepat):
  - **Ruangan (`/admin/ruangan`)**: Kode, nama, lokasi, jenis ruangan, lantai, akses ramah lansia, dan kapasitas maksimum.
  - **Dosen (`/admin/dosen`)**: Nama, NIP, status keaktifan, dan penanda Prioritas Dosen Lansia.
  - **Mata Kuliah (`/admin/mata-kuliah`)**: Kode, nama, SKS, semester, sifat/prodi, dan estimasi jumlah peserta.
  - **Slot Jam (`/admin/slot-jam`)**: Pengaturan hari dan jam dengan preset durasi otomatis berdasarkan SKS (`1–4 SKS`).
  - **Tahun Akademik (`/admin/tahun-akademik`)**: Kelola semester, aktifkan periode berjalan, serta salin jadwal antar semester.
  - **Pengguna (`/admin/pengguna`)** & **Profil Saya (`/admin/profil`)**: Kelola akun pengelola dan perbarui profil/kata sandi pribadi.
- **Backup & Pemulihan Data (`/admin/backup`)**: Unduh snapshot basis data dalam format JSON dan pulihkan data (mode **Gabung** atau **Timpa Penuh**).

---

## Prasyarat Sistem

- **Node.js** `>= 20.9.0` (pada perangkat ini sudah disiapkan **Node.js v22 LTS** di `C:\laragon\bin\nodejs\node-v22`)
- **Database**: MySQL 8 (Laragon) atau PostgreSQL (sesuaikan `provider` pada `prisma/schema.prisma` dan `DATABASE_URL` di `.env`)

---

## Cara Membuka & Menjalankan di Perangkat Ini

Saat server sudah berjalan, langsung buka browser dan akses:
- **Portal Publik**: `http://localhost:3000`
- **Halaman Login Admin / Kajur**: `http://localhost:3000/login`

### Akun Uji Coba (Hasil Seed)
| Peran | Email | Kata Sandi |
| :--- | :--- | :--- |
| **Administrator** | `admin@jte.ac.id` | `admin123` |
| **Ketua Jurusan** | `kajur@jte.ac.id` | `kajur123` |

### Jika Baru Menyalakan Laptop / Membuka Ulang Proyek
1. **Nyalakan Database MySQL**:
   - Buka aplikasi **Laragon**, lalu klik **Start All** (atau pastikan MySQL berjalan di port `3306`).
2. **Buka Terminal di Folder Proyek** (`c:\laragon\www\sistem-jadwal-jte`) dan jalankan:
   ```bash
   npm run dev
   ```
   *(Catatan: Jika PowerShell memblokir `npm.ps1`, gunakan Command Prompt / Git Bash, atau jalankan `npm.cmd run dev`.)*
3. **Buka Browser** ke `http://localhost:3000`.

### Setup Awal (Jika Pindah ke Perangkat Baru)
1. Salin `.env.example` menjadi `.env` dan sesuaikan `DATABASE_URL` serta `AUTH_SECRET`.
2. Jalankan perintah berikut secara berurutan:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run dev
   ```

---

## Struktur Direktori Utama

- `prisma/` — Skema database (`schema.prisma`) dan data awal (`seed.ts`).
- `src/app/(publik)/` — Halaman publik (`/`, `/jadwal`, `/matrix`, `/ruang-kosong`).
- `src/app/admin/` — Halaman panel admin & Kajur (`/admin`, `/admin/jadwal`, `/admin/backup`, data induk).
- `src/app/api/` — REST API endpoints (auth, master data, conflict-check, recommend-rooms, export PDF/Excel, backup, health).
- `src/actions/` — Next.js Server Actions untuk mutasi data dan autentikasi.
- `src/services/` — Logika bisnis inti (query jadwal, anti-bentrok, rekomendasi ruangan, audit jadwal, ekspor, backup).
- `src/components/` — Komponen UI modular menggunakan Tailwind CSS.
- `src/lib/` — Utilitas autentikasi, sesi JWT, cache, waktu/durasi SKS, dan validasi input.

---

## Daftar Perintah NPM

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan Next.js (`http://localhost:3000`) |
| `npm run build` | Membangun aplikasi untuk mode produksi |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Menjalankan pemeriksaan ESLint |
| `npm run db:generate` | Menghasilkan Prisma Client |
| `npm run db:push` | Sinkronisasi skema Prisma ke database |
| `npm run db:seed` | Mengisi database dengan data awal JTE UNILA |
