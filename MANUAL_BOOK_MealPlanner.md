# BUKU PANDUAN PENGGUNA (MANUAL BOOK) & DOKUMENTASI FITUR
## Aplikasi MealPlanner — Perencana Makan Keluarga Berbasis Web

---

| Atribut Dokumen | Keterangan |
| :--- | :--- |
| **Nama Dokumen** | Manual Book & Feature Documentation |
| **Nama Aplikasi** | MealPlanner (Perencana Makan Keluarga) |
| **Versi Aplikasi** | 1.0 (Stabil) |
| **Penyusun** | Tim Pengembang MealPlanner |
| **Tanggal Terbit** | 25 November 2026 |

---

## DAFTAR ISI

1. [Letak & Penempatan Logo pada Tampilan Aplikasi](#1-letak--penempatan-logo-pada-tampilan-aplikasi)
2. [Gambaran Umum & Alur Kerja Sistem (User Journey)](#2-gambaran-umum--alur-kerja-sistem-user-journey)
3. [Penjelasan Lengkap 14 Fitur Aplikasi](#3-penjelasan-lengkap-14-fitur-aplikasi)
   - [3.1 Autentikasi Pengguna & Keamanan](#31-autentikasi-pengguna--keamanan)
   - [3.2 Dashboard Utama](#32-dashboard-utama)
   - [3.3 Anggota Keluarga & Kalkulator AKG](#33-anggota-keluarga--kalkulator-akg)
   - [3.4 Anggaran Makan (Budgeting Engine)](#34-anggaran-makan-budgeting-engine)
   - [3.5 Preferensi & Pantangan Makanan](#35-preferensi--pantangan-makanan)
   - [3.6 Stok Dapur (Inventori) & Sistem Peringatan](#36-stok-dapur-inventori--sistem-peringatan)
   - [3.7 Peralatan Masak](#37-peralatan-masak)
   - [3.8 Koleksi Resep Masakan](#38-koleksi-resep-masakan)
   - [3.9 Rancang Menu Cerdas (Linear Programming Solver)](#39-rancang-menu-cerdas-linear-programming-solver)
   - [3.10 Jadwal Menu Mingguan (Meal Plans)](#310-jadwal-menu-mingguan-meal-plans)
   - [3.11 Daftar Belanja Cerdas (Smart Shopping List)](#311-daftar-belanja-cerdas-smart-shopping-list)
   - [3.12 Pelacak Status Nutrisi (Nutrition Tracker)](#312-pelacak-status-nutrisi-nutrition-tracker)
   - [3.13 Laporan & Analitik Pengeluaran](#313-laporan--analitik-pengeluaran)
   - [3.14 Riwayat & Pengaturan Akun](#314-riwayat--pengaturan-akun)
4. [Tutorial Langkah-demi-Langkah (Step-by-Step Guide)](#4-tutorial-langkah-demi-langkah-step-by-step-guide)
   - [Tutorial 1: Setup Rumah Tangga Baru (Keluarga, Dapur, Anggaran)](#tutorial-1-setup-rumah-tangga-baru)
   - [Tutorial 2: Membuat Rencana Menu Mingguan Otomatis](#tutorial-2-membuat-rencana-menu-mingguan-otomatis)
   - [Tutorial 3: Belanja Bahan Makanan Menggunakan Daftar Belanja](#tutorial-3-belanja-bahan-makanan-menggunakan-daftar-belanja)
   - [Tutorial 4: Memantau Pemenuhan Gizi Harian & Laporan Finansial](#tutorial-4-memantau-pemenuhan-gizi-harian--laporan-finansial)
5. [Pertanyaan yang Sering Diajukan (FAQ) & Troubleshooting](#5-pertanyaan-yang-sering-diajukan-faq--troubleshooting)

---

## 1. Letak & Penempatan Logo pada Tampilan Aplikasi

Identitas logo **MealPlanner** ditempatkan secara konsisten di seluruh antarmuka aplikasi. Berikut adalah peta letak visual logo beserta berkas kode sumbernya:

```
┌────────────────────────────────────────────────────────────────────────┐
│ [LOGO] MealPlanner                      [Panduan Fitur] [Mode Terang] │  <-- Topbar / Sidebar Header
├──────────────┬─────────────────────────────────────────────────────────┤
│ 📊 Dashboard │  KONTEN UTAMA HALAMAN                                   │
│ 👨‍👩‍👧 Keluarga  │                                                         │
│ 🏪 Dapur     │                                                         │
│ 🤖 Rancang   │                                                         │
│ 📈 Analitik  │                                                         │
└──────────────┴─────────────────────────────────────────────────────────┘
```

### Rincian Titik Penempatan Logo di UI:

| No | Lokasi Tampilan pada Layar | Ukuran Logo | Komponen / Berkas Kode Sumber |
| :--- | :--- | :--- | :--- |
| **1** | **Sidebar Menu (Paling Utama)**<br>Terletak di pojok kiri atas aplikasi, selalu terlihat di semua halaman setelah pengguna login. Bersanding dengan teks "MealPlanner". | `32 × 32 px` | [`frontend/src/components/Sidebar.jsx`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/src/components/Sidebar.jsx#L83-L97) |
| **2** | **Navbar Landing Page**<br>Terletak di pojok kiri atas pada navigasi utama halaman landing publik sebelum login. | `28 × 28 px` | [`frontend/src/pages/LandingPage.jsx`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/src/pages/LandingPage.jsx#L44-L52) |
| **3** | **Header Form Login**<br>Terletak di tengah atas kartu form login (desktop) dan bagian atas layar pada tampilan ponsel. | `42 – 54 px` | [`frontend/src/pages/Login.jsx`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/src/pages/Login.jsx#L21-L36) |
| **4** | **Header Form Registrasi**<br>Terletak di bagian atas kartu pendaftaran akun baru. | `36 × 36 px` | [`frontend/src/pages/Register.jsx`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/src/pages/Register.jsx#L54-L64) |
| **5** | **Tab Browser (Favicon)**<br>Ikon kecil yang tampil pada tab peramban web di samping judul halaman. | `64 × 64 px` (vektor) | [`frontend/public/favicon.svg`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/public/favicon.svg) dipanggil di [`index.html`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/index.html) |

### Berkas Aset Logo di Proyek:
- **Logo Utama Aktif:** [`frontend/public/logo.svg`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/public/logo.svg) *(Format vektor SVG tajam)*
- **Logo Format PNG:** [`frontend/public/logo.png`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/public/logo.png) *(Raster resolusi tinggi)*
- **Favicon Browser:** [`frontend/public/favicon.svg`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/public/favicon.svg)
- **Tangkapan Layar & Pilihan Desain:** [`screenshots/pilihan_logo_simpel.png`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/screenshots/pilihan_logo_simpel.png)

---

## 2. Gambaran Umum & Alur Kerja Sistem (User Journey)

Aplikasi **MealPlanner** bukan sekadar buku resep digital biasa, melainkan **sistem optimasi matematis** yang mengintegrasikan seluruh aspek dapur rumah tangga:

```mermaid
flowchart TD
    A["1. Profil Anggota Keluarga\n(Hitung Target AKG Kalori & Makro)"] --> D["4. Mesin Optimasi LP Solver\n(javascript-lp-solver)"]
    B["2. Batas Anggaran Makan\n(Budget Harian/Mingguan)"] --> D
    C["3. Dapur & Preferensi\n(Stok Bahan, Alat Masak, Alergi)"] --> D
    
    D --> E["5. Jadwal Menu Otomatis\n(Meal Plan Mingguan per Slot Makan)"]
    E --> F["6. Daftar Belanja Cerdas\n(Bahan Kurang + Estimasi Harga)"]
    E --> G["7. Pelacak Nutrisi Harian\n(Pemantauan Asupan vs Standar AKG)"]
    E --> H["8. Laporan & Analitik\n(Evaluasi Finansial & Penghematan)"]
```

---

## 3. Penjelasan Lengkap 14 Fitur Aplikasi

### 3.1 Autentikasi Pengguna & Keamanan
- **Fungsi:** Mengatur pendaftaran akun baru, proses masuk (login), keamanan sesi menggunakan JSON Web Token (JWT), serta proteksi halaman privat.
- **Fitur Utama:**
  - Registrasi akun instan dengan validasi nama, email unik, dan sandi aman (bcrypt hash).
  - Penyimpanan sesi aman di sisi klien melalui `localStorage` dan header `Bearer Token`.
  - Sistem pengalihan otomatis (*route guarding*) jika pengguna belum login.

### 3.2 Dashboard Utama (`/dashboard`)
- **Fungsi:** Pusat kendali harian terpadu yang merangkum semua metrik penting rumah tangga.
- **Elemen Tampilan:**
  - **Kartu Statistik Kunci:** Total anggota keluarga, status anggaran aktif, jumlah bahan dapur yang tercatat, dan status rencana makan mingguan.
  - **Menu Makan Hari Ini:** Kartu dinamis jadwal menu (Sarapan, Makan Siang, Makan Malam) dari meal plan yang sedang berjalan.
  - **Pusat Peringatan (Alert Center):** Notifikasi otomatis jika ada bahan dapur yang stoknya menipis (*di bawah batas minimum*) atau mendekati tanggal kedaluwarsa.
  - **Aksi Cepat (Quick Actions):** Tombol pintas untuk segera merancang menu atau mengecek daftar belanja.

### 3.3 Anggota Keluarga & Kalkulator AKG (`/family`)
- **Fungsi:** Mengelola profil seluruh individu di rumah dan menghitung target nutrisi otomatis.
- **Cara Kerja Teknis:**
  - Pengguna memasukkan data: Usia, Jenis Kelamin, Berat Badan (kg), Tinggi Badan (cm), dan Tingkat Aktivitas Fisik (Sedentari, Ringan, Sedang, Berat).
  - Sistem secara otomatis menghitung **BMR (Basal Metabolic Rate)** menggunakan formula saintifik **Harris-Benedict** yang disesuaikan dengan standar **Angka Kecukupan Gizi (AKG) Kementerian Kesehatan RI**.
  - Menghasilkan target spesifik: **Kalori (kkal), Protein (g), Lemak (g), dan Karbohidrat (g)** harian tiap anggota.

### 3.4 Anggaran Makan (Budgeting Engine) (`/budget`)
- **Fungsi:** Menetapkan plafon biaya makan keluarga agar tidak terjadi pemborosan finansial.
- **Fitur Utama:**
  - Pengaturan periode fleksibel: Harian (*Daily*), Mingguan (*Weekly*), Bulanan (*Monthly*), atau Kustom (*Custom Days*).
  - Sistem membaginya menjadi alokasi rata-rata per hari yang dijadikan batasan ketat (*hard constraint*) oleh algoritma optimasi menu.
  - Indikator persentase realisasi anggaran vs estimasi biaya aktual.

### 3.5 Preferensi & Pantangan Makanan (`/preferences`)
- **Fungsi:** Menjamin keamanan dan kenyamanan makan seluruh keluarga dari alergi atau makanan yang tidak disukai.
- **Tipe Preferensi:**
  - **FAVORIT (Suka):** Bahan makanan yang diprioritaskan oleh algoritma untuk lebih sering dipilih dalam kombinasi menu.
  - **AVOID (Pantangan/Alergi):** Bahan makanan yang **100% diblokir** oleh algoritma. Resep yang mengandung bahan ini tidak akan pernah direkomendasikan.

### 3.6 Stok Dapur (Inventori) & Sistem Peringatan (`/inventory`)
- **Fungsi:** Manajemen stok bahan mentah yang ada di dapur secara *real-time*.
- **Fitur Utama:**
  - Pencatatan kuantitas, satuan ukur (gram, butir, ml), tanggal kedaluwarsa, dan batas minimum stok.
  - **Visualisasi Data (Recharts):** Grafik Donat untuk distribusi kategori bahan (Protein, Sayuran, Karbohidrat, Bumbu) dan Grafik Batang stok terbanyak.
  - **Badge Peringatan Merah:** Muncul otomatis saat kuantitas berada di bawah ambang batas minimum.

### 3.7 Peralatan Masak (`/equipment`)
- **Fungsi:** Inventarisasi perabot masak di dapur agar sistem tidak merekomendasikan resep yang alatnya tidak dimiliki.
- **Fitur Utama:**
  - Katalog peralatan dapur lengkap (Kompor Gas, Rice Cooker, Wajan, Panci, Oven, Blender, Kukusan, Talenan, Parutan, Pressure Cooker) disertai foto berkualitas tinggi.
  - Tombol sakelar (*toggle*) satu klik untuk menandai *"Dimiliki"* atau *"Belum Dimiliki"*.
  - Indikator persentase kelengkapan dapur secara visual.

### 3.8 Koleksi Resep Masakan (`/recipes`)
- **Fungsi:** Basis data resep nusantara terstruktur dengan kalkulasi nutrisi dan biaya transparan.
- **Fitur Utama:**
  - Menampilkan 30+ koleksi resep masakan nusantara dengan foto HD asli.
  - Setiap resep mencantumkan: Waktu memasak, tingkat kesulitan (Mudah, Sedang, Sulit), jumlah porsi, total kalori, protein, lemak, karbohidrat, serta estimasi biaya per porsi.
  - Fitur pencarian teks dan filter kategori makanan (Sarapan, Makan Siang, Makan Malam, Camilan).
  - Modal detail resep: Bahan baku, bumbu, alat yang dibutuhkan, dan instruksi memasak langkah demi langkah.

### 3.9 Rancang Menu Cerdas (Linear Programming Solver) (`/recommendation`)
- **Fungsi:** Mesin kecerdasan buatan utama yang menghasilkan rencana menu mingguan secara matematis.
- **Parameter Optimasi:**
  - Menghitung kecukupan kalori & nutrisi kumulatif seluruh anggota keluarga.
  - Memastikan total biaya belanja berada di bawah pagu anggaran.
  - Memaksimalkan penggunaan bahan yang sudah ada di inventori dapur (mengurangi limbah makanan).
  - Memastikan seluruh resep dapat dieksekusi dengan peralatan masak yang dimiliki.
  - Menghindari resep dengan bahan pantangan alergi.
- **Hasil:** Rekomendasi menu lengkap per hari untuk slot Sarapan, Makan Siang, dan Makan Malam yang siap disimpan dengan 1 klik menjadi *Meal Plan* aktif.

### 3.10 Jadwal Menu Mingguan (Meal Plans) (`/meal-plans`)
- **Fungsi:** Kalender visual rencana makan yang sedang aktif berjalan.
- **Fitur Utama:**
  - Tampilan grid kalender harian yang memuat hidangan per jam makan.
  - Status rencana: *Aktif, Selesai,* atau *Dibatalkan*.
  - Akses cepat ke detail instruksi masak setiap menu terjadwal.

### 3.11 Daftar Belanja Cerdas (Smart Shopping List) (`/shopping`)
- **Fungsi:** Daftar belanja yang dihasilkan secara otomatis dari rencana makan aktif.
- **Cara Kerja:**
  - Sistem menghitung kebutuhan total bahan dari semua resep di jadwal makan, lalu **menguranginya dengan stok bahan yang sudah ada di inventori dapur**.
  - Hanya bahan yang belum cukup yang dimasukkan ke daftar belanja.
  - Pengelompokan cerdas per kategori pasar (Sayuran, Protein, Bumbu, Karbohidrat).
  - Kotak centang interaktif (*checkbox*) untuk menandai barang yang sudah terbeli saat berada di pasar/supermarket.
  - Perhitungan estimasi total tagihan belanja secara langsung.

### 3.12 Pelacak Status Nutrisi (Nutrition Tracker) (`/nutrition`)
- **Fungsi:** Memantau asupan gizi harian dan mingguan keluarga secara saintifik.
- **Visualisasi:**
  - **Ring Chart Kalori:** Persentase kalori harian yang terpenuhi terhadap target AKG.
  - **Progress Bar Makronutrien:** Tingkat pemenuhan Protein, Lemak, dan Karbohidrat.
  - **Tabel Anggota:** Rincian kecukupan gizi per orang (Ayah, Ibu, Anak).

### 3.13 Laporan & Analitik Pengeluaran (`/analytics`)
- **Fungsi:** Pusat intelijen bisnis rumah tangga untuk mengevaluasi efisiensi anggaran makan.
- **Visualisasi Recharts:**
  - **Grafik Tren Pengeluaran:** Area chart pengeluaran 6 bulan terakhir.
  - **Top 10 Resep Terpopuler:** Grafik batang menu favorit yang paling sering dimasak.
  - **Distribusi Kategori:** Diagram lingkaran variasi makanan yang dikonsumsi.
  - **Budget vs Realisasi:** Perbandingan anggaran rencana vs realisasi aktual.

### 3.14 Riwayat & Pengaturan Akun (`/history` & `/settings`)
- **Riwayat:** Arsip seluruh rencana makan masa lalu lengkap dengan histori belanja dan status keterlaksanaannya.
- **Pengaturan:** Pembaruan nama profil, alamat email, ganti kata sandi akun, dan pengaturan preferensi sistem.

---

## 4. Tutorial Langkah-demi-Langkah (Step-by-Step Guide)

Ikuti alur panduan praktis berikut untuk memulai penggunaan MealPlanner dari awal:

```
[Langkah 1: Setup Keluarga] ➔ [Langkah 2: Isi Alat & Stok] ➔ [Langkah 3: Tentukan Anggaran] ➔ [Langkah 4: Generate Menu]
```

### Tutorial 1: Setup Rumah Tangga Baru

1. **Buka Aplikasi & Masuk:** Buka `http://localhost:5183/login` dan masuk menggunakan akun Anda.
2. **Daftarkan Anggota Keluarga:**
   - Klik menu **Keluarga > Anggota Keluarga** di bilah navigasi kiri.
   - Klik tombol **"Tambah Anggota"**.
   - Masukkan Nama, Usia, Jenis Kelamin, Berat Badan, Tinggi Badan, dan Tingkat Aktivitas.
   - Klik **Simpan**. Sistem akan langsung menghitungkan target kalori & protein hariannya.
   - Ulangi untuk seluruh anggota keluarga (pasangan, anak, orang tua).
3. **Pilih Peralatan Masak yang Dimiliki:**
   - Masuk ke menu **Dapur > Peralatan Masak**.
   - Klik kartu peralatan masak yang ada di dapur Anda (misal: Kompor Gas, Rice Cooker, Wajan, Panci, Blender) hingga muncul centang hijau **"Dimiliki"**.
4. **Catat Stok Bahan di Dapur:**
   - Masuk ke menu **Dapur > Stok Dapur**.
   - Klik **"Tambah Stok Bahan"**, pilih nama bahan (misal: Beras, Telur, Bawang Merah), masukkan jumlah dan satuan.
   - Tentukan *Minimum Stok* agar sistem dapat memberi peringatan saat bahan hampir habis.

---

### Tutorial 2: Membuat Rencana Menu Mingguan Otomatis

1. **Buka Menu Rancang Menu:**
   - Klik menu **Perencanaan > Rancang Menu** di bilah kiri.
2. **Atur Parameter:**
   - Masukkan durasi perencanaan (misalnya: **7 Hari**).
   - Masukkan anggaran maksimal belanja mingguan (misal: **Rp 350.000**).
   - Tentukan tanggal mulai menu aktif.
3. **Klik "Optimalkan Menu":**
   - Algoritma Linear Programming (LP Solver) akan menganalisis puluhan resep, stok dapur, dan target nutrisi dalam waktu kurang dari 3 detik.
4. **Tinjau & Simpan:**
   - Tinjau kombinasi menu Sarapan, Makan Siang, dan Makan Malam yang disarankan per hari.
   - Jika sudah sesuai, klik tombol **"Simpan Sebagai Meal Plan Aktif"**.
   - Menu akan otomatis masuk ke kalender di menu **Jadwal Menu** dan muncul di **Dashboard**.

---

### Tutorial 3: Belanja Bahan Makanan Menggunakan Daftar Belanja

1. **Buka Daftar Belanja:**
   - Masuk ke menu **Perencanaan > Daftar Belanja**.
2. **Daftar Otomatis:**
   - Sistem sudah otomatis menghitung selisih bahan yang dibutuhkan resep dikurangi stok di dapur Anda.
3. **Gunakan Saat Belanja:**
   - Bawa ponsel Anda saat berbelanja di pasar atau supermarket.
   - Setiap bahan yang sudah masuk ke keranjang belanja, klik kotak centang (*checkbox*) untuk menandainya sebagai **Selesai Dibeli**.
   - Bar progress belanja dan estimasi total biaya akan terhitung secara langsung.

---

### Tutorial 4: Memantau Pemenuhan Gizi Harian & Laporan Finansial

1. **Pantau Gizi Harian:**
   - Masuk ke menu **Analitik > Status Nutrisi**.
   - Lihat persentase kalori dan progress bar protein/karbohidrat hari ini untuk memastikan keluarga makan dengan gizi seimbang.
2. **Evaluasi Pengeluaran Bulanan:**
   - Masuk ke menu **Analitik > Laporan**.
   - Periksa grafik tren pengeluaran untuk melihat berapa rupiah anggaran yang berhasil dihemat keluarga Anda setiap bulannya.

---

## 5. Pertanyaan yang Sering Diajukan (FAQ) & Troubleshooting

### Q1: Mengapa menu harian di Dashboard saya tertulis "Belum Ada Data"?
> **Jawaban:** Dashboard hanya menampilkan menu jika ada **Meal Plan yang berstatus Aktif**. Masuk ke menu **Perencanaan > Rancang Menu**, lakukan optimasi, lalu klik tombol **"Simpan sebagai Meal Plan Aktif"**.

### Q2: Mengapa algoritma tidak merekomendasikan resep masakan kesukaan saya?
> **Jawaban:** Periksa dua hal:
> 1. Pastikan peralatan masak yang dibutuhkan oleh resep tersebut sudah Anda tandai sebagai *"Dimiliki"* di menu **Peralatan Masak**.
> 2. Pastikan resep tersebut tidak mengandung bahan yang Anda masukkan ke daftar *"Pantangan/Alergi"* di menu **Preferensi**.

### Q3: Bagaimana jika ada anggota keluarga yang alergi udang atau kacang?
> **Jawaban:** Masuk ke menu **Keluarga > Preferensi & Pantangan**, klik *"Tambah Preferensi"*, pilih bahan (misal: Udang), lalu pilih tipe **AVOID (Pantangan)**. Sistem akan secara otomatis mengecualikan semua resep yang mengandung bahan tersebut dari rencana makan.

### Q4: Apakah saya bisa mengganti logo aplikasi dengan logo lain?
> **Jawaban:** Tentu saja. Anda cukup mengganti berkas vektor di [`frontend/public/logo.svg`](file:///c:/Users/azzik/Documents/New%20Project%202026/fatrur/frontend/public/logo.svg). Seluruh komponen aplikasi (Sidebar, Login, Landing Page, dan Favicon) akan langsung memperbarui tampilan logonya secara otomatis.

---

**© 2026 MealPlanner — Sistem Perencanaan Makan Keluarga Berbasis Web**  
*Manual Book Versi 1.0 — Semua Hak Cipta Dilindungi.*
