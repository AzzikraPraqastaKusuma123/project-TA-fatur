# DOKUMEN SPESIFIKASI KEBUTUHAN PERANGKAT LUNAK (SRS)
## Aplikasi MealPlanner — Perencana Makan Keluarga Berbasis Web

---

| Atribut        | Keterangan                                    |
|----------------|-----------------------------------------------|
| **Judul**      | Software Requirements Specification (SRS)     |
| **Proyek**     | MealPlanner — Sistem Perencanaan Makan Keluarga |
| **Versi**      | 1.0                                           |
| **Tanggal**    | 24 November 2026                              |
| **Status**     | Final                                         |

---

## DAFTAR ISI

1. [Pendahuluan](#1-pendahuluan)
2. [Deskripsi Umum Sistem](#2-deskripsi-umum-sistem)
3. [Kebutuhan Fungsional](#3-kebutuhan-fungsional)
4. [Kebutuhan Non-Fungsional](#4-kebutuhan-non-fungsional)
5. [Arsitektur Sistem](#5-arsitektur-sistem)
6. [Desain Basis Data](#6-desain-basis-data)
7. [Antarmuka Sistem](#7-antarmuka-sistem)
8. [Kendala Desain](#8-kendala-desain)
9. [Lampiran — Daftar Endpoint API](#9-lampiran--daftar-endpoint-api)

---

## 1. Pendahuluan

### 1.1 Tujuan Dokumen

Dokumen Spesifikasi Kebutuhan Perangkat Lunak (SRS) ini bertujuan untuk mendefinisikan secara lengkap dan terstruktur semua kebutuhan fungsional dan non-fungsional dari aplikasi **MealPlanner**. Dokumen ini menjadi acuan resmi bagi tim pengembang, desainer, penguji, dan pemangku kepentingan lainnya dalam proses pengembangan, implementasi, dan pengujian sistem.

### 1.2 Lingkup Sistem

**MealPlanner** adalah aplikasi web full-stack berbasis browser yang dirancang untuk membantu keluarga Indonesia dalam merencanakan menu makan mingguan secara cerdas dan efisien. Sistem menggunakan algoritma **Linear Programming (LP Solver)** untuk mengoptimalkan rencana makan berdasarkan:

- Target kebutuhan nutrisi harian setiap anggota keluarga
- Ketersediaan bahan makanan di dapur (inventori)
- Peralatan masak yang dimiliki
- Batasan anggaran belanja keluarga
- Preferensi dan pantangan makanan

Sistem ini mencakup modul-modul berikut:
- Manajemen akun pengguna dan anggota keluarga
- Manajemen inventori bahan dapur
- Koleksi resep dengan data nutrisi lengkap
- Perencanaan menu otomatis berbasis LP Solver
- Pembuatan daftar belanja otomatis
- Pelacakan status nutrisi harian
- Laporan dan analitik pengeluaran

### 1.3 Definisi, Akronim, dan Singkatan

| Istilah | Definisi |
|---------|----------|
| **SRS** | Software Requirements Specification |
| **LP Solver** | Linear Programming Solver — algoritma optimasi matematis |
| **JWT** | JSON Web Token — mekanisme autentikasi stateless |
| **API** | Application Programming Interface |
| **REST** | Representational State Transfer |
| **SPA** | Single Page Application |
| **ORM** | Object Relational Mapping |
| **CRUD** | Create, Read, Update, Delete |
| **AKG** | Angka Kecukupan Gizi |
| **BMR** | Basal Metabolic Rate |
| **Admin** | Administrator sistem |
| **User** | Pengguna biasa (kepala/anggota rumah tangga) |

### 1.4 Referensi

- IEEE 830-1998: Recommended Practice for Software Requirements Specifications
- React 19 Documentation: https://react.dev
- Express.js v5 Documentation: https://expressjs.com
- MySQL 8.0 Reference Manual
- javascript-lp-solver: https://github.com/JWally/jsLPSolver
- Angka Kecukupan Gizi 2019, Kementerian Kesehatan RI

### 1.5 Gambaran Umum Dokumen

Dokumen ini disusun mengikuti standar IEEE 830. Bagian 2 mendeskripsikan konteks dan gambaran umum sistem. Bagian 3 merinci semua kebutuhan fungsional per modul. Bagian 4 menjabarkan kebutuhan non-fungsional. Bagian 5–6 menjelaskan arsitektur sistem dan desain basis data. Bagian 7 mendokumentasikan antarmuka. Bagian 8 menyatakan kendala desain. Bagian 9 adalah lampiran endpoint API.

---

## 2. Deskripsi Umum Sistem

### 2.1 Perspektif Produk

MealPlanner merupakan sistem perangkat lunak baru (bukan pengganti sistem yang ada) yang dikembangkan sebagai aplikasi web responsif. Sistem ini berdiri sendiri (*standalone*) namun memiliki ketergantungan pada:

- **Server database MySQL** untuk penyimpanan data persisten
- **Browser modern** di sisi klien (Chrome, Firefox, Edge)
- **Node.js runtime** untuk menjalankan backend server

```mermaid
flowchart LR
    User["👤 Pengguna\n(Browser)"] -->|HTTP/HTTPS| FE["Frontend\nReact 19 + Vite"]
    FE -->|REST API / JSON| BE["Backend\nNode.js + Express v5"]
    BE -->|SQL Query| DB["Database\nMySQL 8"]
    BE -->|LP Solver| Algo["javascript-lp-solver\n(Optimasi Menu)"]
```

### 2.2 Fungsi Utama Produk

Sistem MealPlanner menyediakan fungsi-fungsi utama berikut:

| No | Fungsi | Deskripsi Singkat |
|----|--------|-------------------|
| F1 | Autentikasi Pengguna | Registrasi, login, logout dengan JWT |
| F2 | Manajemen Keluarga | CRUD profil anggota keluarga + kalkulasi target nutrisi |
| F3 | Pengaturan Anggaran | Penetapan batas anggaran makan (harian/mingguan/bulanan) |
| F4 | Preferensi Makanan | Pengaturan bahan favorit dan pantangan |
| F5 | Manajemen Inventori | CRUD stok bahan dapur + alert minimum stok |
| F6 | Manajemen Peralatan | Daftar peralatan masak yang dimiliki |
| F7 | Koleksi Resep | Browse dan kelola resep dengan data nutrisi + biaya |
| F8 | Rancang Menu Otomatis | Optimasi LP Solver untuk menghasilkan rencana makan |
| F9 | Jadwal Menu | Tampilan kalender rencana makan aktif dan riwayat |
| F10 | Daftar Belanja | Pembuatan otomatis shopping list dari meal plan |
| F11 | Tracker Nutrisi | Monitoring asupan kalori dan makro harian |
| F12 | Laporan & Analitik | Visualisasi tren pengeluaran, resep populer, budget |
| F13 | Data Center | Manajemen data master (admin) |

### 2.3 Karakteristik Pengguna

#### Pengguna Biasa (Role: USER)
- **Profil:** Orang dewasa (25–50 tahun), kepala rumah tangga atau ibu rumah tangga
- **Latar belakang teknis:** Dasar — mampu menggunakan smartphone/browser
- **Kebutuhan:** Kemudahan merencanakan menu, menghemat anggaran, menjaga nutrisi keluarga
- **Frekuensi penggunaan:** Harian hingga mingguan

#### Administrator (Role: ADMIN)
- **Profil:** Pengelola sistem
- **Latar belakang teknis:** Menengah-lanjut
- **Kebutuhan:** Manajemen data master (resep, bahan, peralatan), monitoring pengguna
- **Frekuensi penggunaan:** Berkala (sesuai kebutuhan maintenance)

### 2.4 Batasan Sistem

1. **Koneksi internet:** Sistem memerlukan koneksi jaringan antara klien dan server
2. **Browser:** Hanya mendukung browser modern (Chrome 90+, Firefox 88+, Edge 90+)
3. **Bahasa:** Antarmuka dalam Bahasa Indonesia
4. **Skala:** Dirancang untuk penggunaan rumah tangga (1–10 anggota keluarga per akun)
5. **Data resep:** Resep yang tersedia terbatas pada koleksi yang telah diinput ke database
6. **Nutrisi:** Kalkulasi nutrisi berdasarkan data nutrisi per bahan yang tersedia di database

### 2.5 Asumsi dan Ketergantungan

1. Server MySQL berjalan dan dapat diakses dari backend
2. Node.js versi LTS terinstal di server
3. Browser klien mendukung JavaScript ES2019+
4. Pengguna memiliki akun yang terdaftar di sistem
5. Data harga bahan makanan diinput secara manual dan dapat berubah
6. Kalkulasi target nutrisi menggunakan formula Harris-Benedict (BMR × activity factor)

---

## 3. Kebutuhan Fungsional

> [!NOTE] Setiap kebutuhan fungsional diberi kode FR (Functional Requirement) diikuti nomor urut dan kode modul.

### 3.1 Modul Autentikasi (AUTH)

#### FR-AUTH-01: Registrasi Pengguna
- **Deskripsi:** Sistem harus memungkinkan pengguna baru untuk mendaftar dengan mengisi nama lengkap, email, dan password
- **Input:** name, email, password
- **Validasi:** Email harus unik; password minimal 6 karakter; semua field wajib diisi
- **Output:** Akun baru terbuat; token JWT diberikan; pengguna diarahkan ke dashboard
- **Error handling:** Pesan error jika email sudah terdaftar

#### FR-AUTH-02: Login Pengguna
- **Deskripsi:** Sistem harus memungkinkan pengguna terdaftar untuk masuk menggunakan email dan password
- **Input:** email, password
- **Validasi:** Kombinasi email+password harus valid
- **Output:** Token JWT disimpan di localStorage; pengguna diarahkan ke dashboard
- **Error handling:** Pesan error jika kredensial salah

#### FR-AUTH-03: Logout
- **Deskripsi:** Sistem harus memungkinkan pengguna untuk keluar dari sistem
- **Proses:** Token JWT dihapus dari localStorage; pengguna diarahkan ke halaman login

#### FR-AUTH-04: Proteksi Route
- **Deskripsi:** Semua halaman (kecuali Landing, Login, Register) harus dilindungi; pengguna yang belum login diarahkan ke halaman login

---

### 3.2 Modul Anggota Keluarga (FAMILY)

#### FR-FAM-01: Tambah Anggota Keluarga
- **Deskripsi:** Pengguna dapat menambahkan profil anggota keluarga
- **Input:** Nama, usia, jenis kelamin, berat badan (kg), tinggi badan (cm), level aktivitas (Sedentary/Lightly Active/Moderately Active/Very Active/Extra Active)
- **Proses:** Sistem menghitung target nutrisi harian otomatis (kalori, protein, lemak, karbohidrat) menggunakan formula Harris-Benedict
- **Output:** Anggota keluarga baru tersimpan dengan target nutrisi

#### FR-FAM-02: Edit Anggota Keluarga
- **Deskripsi:** Pengguna dapat mengubah data profil anggota keluarga
- **Proses:** Target nutrisi dihitung ulang setelah data diubah

#### FR-FAM-03: Hapus Anggota Keluarga
- **Deskripsi:** Pengguna dapat menghapus profil anggota keluarga dari sistem

#### FR-FAM-04: Tampilan Profil Nutrisi
- **Deskripsi:** Sistem menampilkan kartu profil tiap anggota dengan target kalori, protein, lemak, dan karbohidrat harian

---

### 3.3 Modul Anggaran (BUDGET)

#### FR-BUD-01: Tetapkan Anggaran
- **Deskripsi:** Pengguna dapat menetapkan anggaran makan
- **Input:** Jumlah (Rp), periode (DAILY/WEEKLY/MONTHLY/CUSTOM), jumlah hari (jika CUSTOM)
- **Output:** Anggaran tersimpan dan digunakan sebagai batasan dalam optimasi LP Solver

#### FR-BUD-02: Edit Anggaran
- **Deskripsi:** Pengguna dapat mengubah anggaran yang sudah ditetapkan

#### FR-BUD-03: Tampilan Ringkasan Anggaran
- **Deskripsi:** Sistem menampilkan anggaran aktif dan nilai per hari yang diperbolehkan

---

### 3.4 Modul Preferensi (PREFERENCES)

#### FR-PREF-01: Tambah Bahan Favorit
- **Deskripsi:** Pengguna dapat menandai bahan makanan sebagai FAVORIT
- **Efek:** LP Solver akan memprioritaskan resep yang menggunakan bahan favorit

#### FR-PREF-02: Tambah Pantangan
- **Deskripsi:** Pengguna dapat menandai bahan makanan yang dihindari (alergi/tidak suka)
- **Efek:** LP Solver akan mengecualikan resep yang mengandung bahan pantangan

#### FR-PREF-03: Hapus Preferensi
- **Deskripsi:** Pengguna dapat menghapus preferensi/pantangan yang sudah ditambahkan

---

### 3.5 Modul Inventori (INVENTORY)

#### FR-INV-01: Tambah Stok Bahan
- **Deskripsi:** Pengguna dapat menambahkan bahan makanan ke inventori dapur
- **Input:** Bahan makanan, kuantitas, satuan, tanggal kedaluwarsa (opsional), minimum stok, catatan
- **Output:** Item inventori baru tersimpan

#### FR-INV-02: Edit Stok Bahan
- **Deskripsi:** Pengguna dapat memperbarui kuantitas atau detail bahan di inventori

#### FR-INV-03: Hapus Stok Bahan
- **Deskripsi:** Pengguna dapat menghapus bahan dari inventori

#### FR-INV-04: Alert Stok Minimum
- **Deskripsi:** Sistem menampilkan peringatan visual (badge merah) untuk bahan yang stoknya di bawah minimum stok

#### FR-INV-05: Alert Kedaluwarsa
- **Deskripsi:** Sistem menampilkan peringatan untuk bahan yang mendekati atau sudah melewati tanggal kedaluwarsa

#### FR-INV-06: Visualisasi Inventori
- **Deskripsi:** Sistem menampilkan grafik donat (distribusi kategori bahan) dan grafik batang (5 bahan dengan stok terbanyak)

---

### 3.6 Modul Peralatan Masak (EQUIPMENT)

#### FR-EQP-01: Tandai Peralatan Dimiliki
- **Deskripsi:** Pengguna dapat menandai peralatan masak yang mereka miliki dari daftar peralatan yang tersedia
- **Efek:** LP Solver hanya akan merekomendasikan resep yang dapat dibuat dengan peralatan yang dimiliki

#### FR-EQP-02: Batalkan Kepemilikan Peralatan
- **Deskripsi:** Pengguna dapat membatalkan tanda kepemilikan peralatan

#### FR-EQP-03: Tampilan Statistik Peralatan
- **Deskripsi:** Sistem menampilkan jumlah peralatan dimiliki, tidak dimiliki, dan persentase kelengkapan

---

### 3.7 Modul Koleksi Resep (RECIPES)

#### FR-RCP-01: Browse Resep
- **Deskripsi:** Pengguna dapat melihat semua resep yang tersedia dengan foto, nama, kategori, waktu masak, tingkat kesulitan, kalori, dan estimasi biaya

#### FR-RCP-02: Filter Resep
- **Deskripsi:** Pengguna dapat memfilter resep berdasarkan:
  - Kategori makanan (Sarapan, Makan Siang, Makan Malam, Camilan)
  - Tingkat kesulitan (Mudah, Sedang, Sulit)
  - Pencarian teks (nama resep)

#### FR-RCP-03: Detail Resep
- **Deskripsi:** Pengguna dapat melihat detail resep dalam modal yang mencakup: bahan-bahan, instruksi memasak, peralatan dibutuhkan, dan tabel nutrisi lengkap (kalori, protein, lemak, karbohidrat, serat)

#### FR-RCP-04: Tambah Resep (Admin)
- **Deskripsi:** Administrator dapat menambahkan resep baru ke koleksi

#### FR-RCP-05: Edit Resep (Admin)
- **Deskripsi:** Administrator dapat mengubah detail resep

#### FR-RCP-06: Hapus Resep (Admin)
- **Deskripsi:** Administrator dapat menghapus resep dari sistem

---

### 3.8 Modul Rancang Menu / Optimasi (RECOMMENDATION)

#### FR-REC-01: Input Parameter Optimasi
- **Deskripsi:** Pengguna dapat memasukkan parameter untuk optimasi menu:
  - Jumlah hari perencanaan (1–14 hari)
  - Anggaran total yang digunakan
  - Tanggal mulai

#### FR-REC-02: Eksekusi LP Solver
- **Deskripsi:** Sistem menjalankan algoritma Linear Programming untuk memilih kombinasi resep terbaik yang:
  - Memenuhi target nutrisi harian semua anggota keluarga
  - Tidak melebihi anggaran
  - Hanya menggunakan resep yang bisa dibuat dengan peralatan yang dimiliki
  - Menghindari resep dengan bahan pantangan
  - Memprioritaskan resep dengan bahan favorit
  - Mencakup semua slot makan (Sarapan, Makan Siang, Makan Malam, Camilan)

#### FR-REC-03: Tampilan Hasil Optimasi
- **Deskripsi:** Sistem menampilkan hasil optimasi berupa daftar resep per hari per slot makan, estimasi biaya total, dan ringkasan nutrisi

#### FR-REC-04: Konfirmasi dan Simpan Meal Plan
- **Deskripsi:** Pengguna dapat menyetujui rencana menu yang dihasilkan dan menyimpannya sebagai Meal Plan aktif

#### FR-REC-05: Pembuatan Daftar Belanja Otomatis
- **Deskripsi:** Setelah meal plan disimpan, sistem secara otomatis menghasilkan daftar belanja berdasarkan bahan-bahan yang dibutuhkan oleh semua resep dalam meal plan

---

### 3.9 Modul Jadwal Menu (MEAL PLANS)

#### FR-MPL-01: Tampilan Meal Plan Aktif
- **Deskripsi:** Sistem menampilkan meal plan aktif saat ini dengan tampilan kalender per hari dan per slot makan

#### FR-MPL-02: Riwayat Meal Plan
- **Deskripsi:** Sistem menampilkan daftar meal plan yang sudah selesai atau dibatalkan

#### FR-MPL-03: Batalkan Meal Plan
- **Deskripsi:** Pengguna dapat membatalkan meal plan aktif

---

### 3.10 Modul Daftar Belanja (SHOPPING)

#### FR-SHP-01: Tampilan Daftar Belanja
- **Deskripsi:** Sistem menampilkan semua item yang perlu dibeli, dikelompokkan berdasarkan kategori bahan, dengan kuantitas, satuan, dan estimasi biaya

#### FR-SHP-02: Tandai Item Sudah Dibeli
- **Deskripsi:** Pengguna dapat menandai item di daftar belanja sebagai PURCHASED (sudah dibeli)

#### FR-SHP-03: Ringkasan Total Belanja
- **Deskripsi:** Sistem menampilkan total estimasi biaya belanja dan persentase item yang sudah dibeli

---

### 3.11 Modul Tracker Nutrisi (NUTRITION)

#### FR-NUT-01: Tampilan Nutrisi Hari Ini
- **Deskripsi:** Sistem menampilkan total asupan kalori hari ini berdasarkan meal plan aktif, dalam bentuk ring chart

#### FR-NUT-02: Progress Bar Makro Nutrisi
- **Deskripsi:** Sistem menampilkan progress bar untuk protein, lemak, dan karbohidrat vs target harian

#### FR-NUT-03: Ringkasan Per Anggota Keluarga
- **Deskripsi:** Sistem menampilkan status nutrisi per anggota keluarga

#### FR-NUT-04: Data Nutrisi Mingguan
- **Deskripsi:** Sistem menampilkan grafik tren nutrisi selama 7 hari terakhir

---

### 3.12 Modul Laporan & Analitik (ANALYTICS)

#### FR-ANA-01: Statistik Ringkasan
- **Deskripsi:** Sistem menampilkan kartu statistik: total rencana dibuat, total pengeluaran, total dihemat, resep dipakai, rata-rata kalori

#### FR-ANA-02: Tren Pengeluaran
- **Deskripsi:** Sistem menampilkan grafik area tren pengeluaran 6 bulan terakhir

#### FR-ANA-03: Resep Populer
- **Deskripsi:** Sistem menampilkan grafik batang top 10 resep yang paling sering digunakan

#### FR-ANA-04: Kategori Makanan
- **Deskripsi:** Sistem menampilkan grafik pie distribusi kategori makanan dalam meal plan

#### FR-ANA-05: Budget vs Realisasi
- **Deskripsi:** Sistem menampilkan perbandingan anggaran yang ditetapkan vs realisasi pengeluaran aktual per periode

---

### 3.13 Modul Riwayat (HISTORY)

#### FR-HIS-01: Riwayat Meal Plan
- **Deskripsi:** Sistem menampilkan riwayat semua meal plan yang pernah dibuat pengguna dengan status (Aktif/Selesai/Dibatalkan)

#### FR-HIS-02: Detail Riwayat
- **Deskripsi:** Pengguna dapat melihat detail meal plan dari riwayat

---

### 3.14 Modul Pengaturan (SETTINGS)

#### FR-SET-01: Edit Profil
- **Deskripsi:** Pengguna dapat mengubah nama dan email akun

#### FR-SET-02: Ubah Password
- **Deskripsi:** Pengguna dapat mengubah password akun (input: password lama, password baru)

#### FR-SET-03: Hapus Akun
- **Deskripsi:** Pengguna dapat menghapus akun beserta semua data terkait (irreversible)

---

## 4. Kebutuhan Non-Fungsional

### 4.1 Kinerja (Performance)

| NFR | Kebutuhan |
|-----|-----------|
| NFR-PRF-01 | Halaman harus termuat dalam waktu < 3 detik pada koneksi broadband |
| NFR-PRF-02 | Waktu eksekusi LP Solver tidak boleh melebihi 30 detik untuk perencanaan 14 hari |
| NFR-PRF-03 | API response time untuk operasi CRUD standar < 500ms |
| NFR-PRF-04 | Sistem harus dapat menangani 100 pengguna concurrent tanpa degradasi signifikan |

### 4.2 Keamanan (Security)

| NFR | Kebutuhan |
|-----|-----------|
| NFR-SEC-01 | Semua password harus di-hash menggunakan bcrypt sebelum disimpan |
| NFR-SEC-02 | Autentikasi menggunakan JWT dengan masa berlaku terbatas |
| NFR-SEC-03 | Semua endpoint API (kecuali auth) harus memerlukan token JWT yang valid |
| NFR-SEC-04 | Validasi input menggunakan Joi di sisi server untuk mencegah injeksi |
| NFR-SEC-05 | CORS dikonfigurasi hanya mengizinkan origin yang diizinkan |

### 4.3 Ketersediaan (Availability)

| NFR | Kebutuhan |
|-----|-----------|
| NFR-AVL-01 | Sistem harus tersedia 99% uptime pada jam operasional (06:00–22:00 WIB) |
| NFR-AVL-02 | Sistem harus memberikan pesan error yang informatif saat layanan tidak tersedia |

### 4.4 Kegunaan (Usability)

| NFR | Kebutuhan |
|-----|-----------|
| NFR-USE-01 | Antarmuka harus dalam Bahasa Indonesia |
| NFR-USE-02 | Navigasi sidebar harus selalu terlihat dan konsisten di semua halaman |
| NFR-USE-03 | Sistem harus memberikan feedback visual (loading state, success/error notification) |
| NFR-USE-04 | Desain harus responsif untuk layar minimal 1024px lebar |
| NFR-USE-05 | Skema warna hijau gelap (#1a1a2e + green accent) konsisten di seluruh aplikasi |

### 4.5 Pemeliharaan (Maintainability)

| NFR | Kebutuhan |
|-----|-----------|
| NFR-MNT-01 | Kode frontend distrukturkan dalam komponen React yang modular |
| NFR-MNT-02 | Kode backend distrukturkan menggunakan pola MVC (Model-View-Controller) |
| NFR-MNT-03 | Semua endpoint API harus menggunakan prefix `/api/` yang konsisten |

---

## 5. Arsitektur Sistem

### 5.1 Gambaran Arsitektur

Sistem MealPlanner menggunakan arsitektur **Client-Server** dengan pola **SPA (Single Page Application)**:

```mermaid
flowchart TD
    subgraph Client["🖥️ CLIENT LAYER"]
        Browser["Browser\n(Chrome/Firefox/Edge)"]
        React["React 19 SPA\nVite 8 Build Tool"]
        ReactRouter["React Router DOM v7\nClient-side Routing"]
        Recharts["Recharts v3\nData Visualization"]
        Axios["Axios\nHTTP Client"]
    end

    subgraph Server["⚙️ SERVER LAYER"]
        Express["Express.js v5\nREST API Server\n:5000"]
        JWT_MW["JWT Middleware\nAuthentication Guard"]
        Joi["Joi Validation\nRequest Validation"]
        LP["javascript-lp-solver\nOptimasi LP"]
        Bcrypt["bcrypt\nPassword Hashing"]
        Multer["Multer\nFile Upload"]
    end

    subgraph DB["🗄️ DATABASE LAYER"]
        MySQL["MySQL 8\nhousehold_meal_planner\n18 Tables"]
    end

    Browser --> React
    React --> ReactRouter
    React --> Recharts
    React --> Axios
    Axios -->|REST API / JSON\nBearer JWT| Express
    Express --> JWT_MW
    Express --> Joi
    Express --> LP
    Express --> Bcrypt
    Express --> Multer
    Express -->|mysql2\nConnection Pool| MySQL
```

### 5.2 Struktur Direktori Proyek

```
fatrur/
├── backend/
│   ├── server.js              # Entry point Express server
│   ├── package.json
│   ├── .env                   # Environment variables (DB, JWT secret)
│   ├── config/
│   │   └── database.js        # MySQL connection pool
│   ├── middleware/
│   │   └── auth.js            # JWT verification middleware
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── familyRoutes.js
│   │   ├── budgetRoutes.js
│   │   ├── preferenceRoutes.js
│   │   ├── inventoryRoutes.js
│   │   ├── equipmentRoutes.js
│   │   ├── recipeRoutes.js
│   │   ├── recommendationRoutes.js
│   │   ├── nutritionRoutes.js
│   │   ├── analyticsRoutes.js
│   │   ├── shoppingRoutes.js
│   │   ├── mealPlanRoutes.js
│   │   └── ingredientRoutes.js
│   └── controllers/
│       ├── authController.js
│       ├── dashboardController.js
│       ├── familyController.js
│       ├── budgetController.js
│       ├── preferenceController.js
│       ├── inventoryController.js
│       ├── equipmentController.js
│       ├── recipeController.js
│       ├── recommendationController.js
│       ├── nutritionController.js
│       ├── analyticsController.js
│       ├── shoppingController.js
│       └── ingredientController.js
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    ├── public/
    │   └── images/
    │       ├── recipes/       # 20+ foto resep (.jpg)
    │       └── equipment/     # 10 foto peralatan masak (.jpg)
    └── src/
        ├── main.jsx           # Entry point React
        ├── App.jsx            # Router + Layout setup
        ├── api.js             # Axios instance + API calls
        ├── components/
        │   ├── Layout.jsx     # Sidebar + Topbar layout wrapper
        │   ├── Sidebar.jsx    # Navigasi sidebar
        │   └── ...
        └── pages/
            ├── LandingPage.jsx
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx
            ├── Family.jsx
            ├── Budget.jsx
            ├── Preferences.jsx
            ├── Inventory.jsx
            ├── Equipment.jsx
            ├── Recipes.jsx
            ├── Recommendation.jsx
            ├── MealPlans.jsx
            ├── Shopping.jsx
            ├── Nutrition.jsx
            ├── Analytics.jsx
            ├── History.jsx
            ├── Settings.jsx
            └── DataCenter.jsx
```

### 5.3 Pola Arsitektur Backend (MVC)

```mermaid
sequenceDiagram
    participant C as Client (React)
    participant MW as Middleware (JWT Auth)
    participant RT as Router
    participant CT as Controller
    participant DB as MySQL Database
    participant LP as LP Solver

    C->>RT: HTTP Request + Bearer Token
    RT->>MW: Verifikasi JWT
    MW-->>RT: User payload (jika valid)
    RT->>CT: Forward request
    CT->>DB: SQL Query (via mysql2)
    DB-->>CT: Result set
    opt Optimasi Menu
        CT->>LP: Run LP optimization
        LP-->>CT: Optimal solution
    end
    CT-->>C: JSON Response
```

---

## 6. Desain Basis Data

### 6.1 Gambaran Skema Database

Database: `household_meal_planner` (MySQL 8)
Total tabel: **18 tabel utama** + 4 tabel data pipeline

### 6.2 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users {
        int id PK
        varchar name
        varchar email
        varchar password
        enum role
    }
    family_members {
        int id PK
        int user_id FK
        varchar name
        int age
        enum gender
        float weight
        float height
        enum activity_level
        float daily_calories_target
        float daily_protein_target
        float daily_fat_target
        float daily_carbs_target
    }
    user_budgets {
        int id PK
        int user_id FK
        decimal amount
        enum period
        int days
    }
    user_preferences {
        int id PK
        int user_id FK
        int ingredient_id FK
        enum preference_type
    }
    ingredients {
        int id PK
        varchar name
        varchar category
        varchar unit
    }
    ingredient_nutrition {
        int id PK
        int ingredient_id FK
        float calories
        float protein
        float fat
        float carbs
    }
    ingredient_prices {
        int id PK
        int ingredient_id FK
        decimal price
    }
    user_inventory {
        int id PK
        int user_id FK
        int ingredient_id FK
        float quantity
        varchar unit
        date expiration_date
        float minimum_stock
        text notes
    }
    equipment {
        int id PK
        varchar name
        text description
    }
    user_equipment {
        int id PK
        int user_id FK
        int equipment_id FK
    }
    recipes {
        int id PK
        varchar name
        text description
        varchar category
        enum meal_type
        int servings
        int cooking_time
        enum difficulty
        text instructions
        float total_calories
        float total_protein
        float total_fat
        float total_carbs
        float total_fiber
        decimal total_cost
        varchar image_url
    }
    recipe_ingredients {
        int id PK
        int recipe_id FK
        int ingredient_id FK
        float quantity
        varchar unit
    }
    recipe_equipment {
        int id PK
        int recipe_id FK
        int equipment_id FK
    }
    meal_plans {
        int id PK
        int user_id FK
        date start_date
        date end_date
        decimal total_budget
        decimal estimated_cost
        enum status
    }
    meal_plan_items {
        int id PK
        int meal_plan_id FK
        int recipe_id FK
        date day_date
        enum meal_slot
    }
    shopping_lists {
        int id PK
        int user_id FK
        int meal_plan_id FK
    }
    shopping_list_items {
        int id PK
        int shopping_list_id FK
        int ingredient_id FK
        float quantity
        varchar unit
        decimal estimated_cost
        enum status
    }
    optimization_runs {
        int id PK
        int user_id FK
        decimal budget
        int period_days
        int candidate_recipes_count
        varchar status
        float objective_value
        int processing_time_ms
    }

    users ||--o{ family_members : "has"
    users ||--o{ user_budgets : "has"
    users ||--o{ user_preferences : "sets"
    users ||--o{ user_inventory : "has"
    users ||--o{ user_equipment : "owns"
    users ||--o{ meal_plans : "creates"
    users ||--o{ shopping_lists : "has"
    users ||--o{ optimization_runs : "runs"
    ingredients ||--o{ ingredient_nutrition : "has"
    ingredients ||--o{ ingredient_prices : "has"
    ingredients ||--o{ user_preferences : "referenced_by"
    ingredients ||--o{ user_inventory : "tracked_in"
    ingredients ||--o{ recipe_ingredients : "used_in"
    ingredients ||--o{ shopping_list_items : "listed_in"
    equipment ||--o{ user_equipment : "owned_by"
    equipment ||--o{ recipe_equipment : "required_by"
    recipes ||--o{ recipe_ingredients : "has"
    recipes ||--o{ recipe_equipment : "needs"
    recipes ||--o{ meal_plan_items : "included_in"
    meal_plans ||--o{ meal_plan_items : "contains"
    meal_plans ||--o{ shopping_lists : "generates"
    shopping_lists ||--o{ shopping_list_items : "contains"
```

### 6.3 Deskripsi Tabel

| Tabel | Fungsi |
|-------|--------|
| `users` | Menyimpan akun pengguna dengan peran (USER/ADMIN) |
| `family_members` | Profil anggota keluarga per pengguna dengan target nutrisi |
| `user_budgets` | Anggaran makan pengguna per periode |
| `user_preferences` | Preferensi dan pantangan bahan makanan pengguna |
| `ingredients` | Master data bahan makanan |
| `ingredient_nutrition` | Data nutrisi per satuan bahan makanan |
| `ingredient_prices` | Harga per satuan bahan makanan |
| `user_inventory` | Stok bahan makanan yang dimiliki pengguna |
| `equipment` | Master data peralatan masak |
| `user_equipment` | Peralatan yang dimiliki pengguna |
| `recipes` | Koleksi resep dengan data nutrisi dan biaya total |
| `recipe_ingredients` | Bahan-bahan yang dibutuhkan per resep |
| `recipe_equipment` | Peralatan yang dibutuhkan per resep |
| `meal_plans` | Rencana makan pengguna (header) |
| `meal_plan_items` | Detail resep per hari per slot makan dalam meal plan |
| `shopping_lists` | Header daftar belanja (terkait meal plan) |
| `shopping_list_items` | Detail item yang perlu dibeli |
| `optimization_runs` | Log eksekusi LP Solver |

---

## 7. Antarmuka Sistem

### 7.1 Struktur Navigasi Aplikasi

```mermaid
flowchart LR
    Landing["🏠 Landing Page"] --> Login["🔐 Login"]
    Landing --> Register["📝 Register"]
    Login --> Dashboard["📊 Dashboard"]
    
    Dashboard --> FAM["👨‍👩‍👧 Anggota Keluarga"]
    Dashboard --> BUD["💰 Anggaran Makan"]
    Dashboard --> PREF["❤️ Preferensi & Pantangan"]
    Dashboard --> INV["🏪 Stok Dapur"]
    Dashboard --> EQP["🍳 Peralatan Masak"]
    Dashboard --> RCP["📖 Koleksi Resep"]
    Dashboard --> REC["🤖 Rancang Menu"]
    Dashboard --> MPL["📅 Jadwal Menu"]
    Dashboard --> SHP["🛒 Daftar Belanja"]
    Dashboard --> NUT["💊 Status Nutrisi"]
    Dashboard --> ANA["📈 Laporan & Analitik"]
    Dashboard --> HIS["📜 Riwayat"]
    Dashboard --> SET["⚙️ Pengaturan"]
```

### 7.2 Deskripsi Halaman

#### Halaman 1: Landing Page (`/`)
- **Tujuan:** Halaman publik untuk memperkenalkan aplikasi
- **Konten:** Hero section, deskripsi fitur, CTA button (Mulai Sekarang / Masuk)
- **Akses:** Publik (tanpa login)
- **Tangkapan Layar:** [01_landing.png](./screenshots/01_landing.png) (56 KB)

#### Halaman 2: Register (`/register`)
- **Tujuan:** Pendaftaran akun baru
- **Konten:** Form registrasi (nama, email, password, konfirmasi password)
- **Akses:** Publik
- **Tangkapan Layar:** [02_register.png](./screenshots/02_register.png) (23 KB)

#### Halaman 3: Login (`/login`)
- **Tujuan:** Autentikasi pengguna
- **Konten:** Form login (email, password)
- **Akses:** Publik
- **Tangkapan Layar:** [03_login.png](./screenshots/03_login.png) (279 KB)

#### Halaman 4: Dashboard (`/dashboard`)
- **Tujuan:** Halaman utama setelah login; ringkasan status sistem
- **Konten:**
  - Kartu statistik: total anggota keluarga, anggaran aktif, stok bahan, meal plan aktif
  - Meal plan hari ini (slot makan aktif)
  - Alert inventori (stok rendah / kedaluwarsa)
  - Quick actions
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [04_dashboard.png](./screenshots/04_dashboard.png) (178 KB)

#### Halaman 5: Anggota Keluarga (`/family`)
- **Tujuan:** Manajemen profil anggota keluarga
- **Konten:** Kartu per anggota dengan data nutrisi; form tambah/edit anggota
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [05_family.png](./screenshots/05_family.png) (41 KB)

#### Halaman 6: Anggaran Makan (`/budget`)
- **Tujuan:** Penetapan dan pengelolaan anggaran makan
- **Konten:** Form anggaran; tampilan anggaran aktif; ringkasan per hari
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [06_budget.png](./screenshots/06_budget.png) (35 KB)

#### Halaman 7: Preferensi & Pantangan (`/preferences`)
- **Tujuan:** Pengaturan preferensi bahan makanan
- **Konten:** Daftar bahan favorit; daftar pantangan; form tambah preferensi
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [07_preferences.png](./screenshots/07_preferences.png) (42 KB)

#### Halaman 8: Stok Dapur (`/inventory`)
- **Tujuan:** Manajemen inventori bahan makanan
- **Konten:** Grafik donat (distribusi kategori) + bar chart (top stok); tabel inventori; badge alert
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [08_inventory.png](./screenshots/08_inventory.png) (161 KB)

#### Halaman 9: Peralatan Masak (`/equipment`)
- **Tujuan:** Manajemen kepemilikan peralatan masak
- **Konten:** Grid kartu peralatan dengan foto; toggle dimiliki/tidak; statistik kelengkapan
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [09_equipment.png](./screenshots/09_equipment.png) (525 KB)

#### Halaman 10: Koleksi Resep (`/recipes`)
- **Tujuan:** Browse dan eksplorasi koleksi resep
- **Konten:** Grid kartu resep (30+ resep) dengan foto; filter kategori/tingkat kesulitan; modal detail resep
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [10_recipes.png](./screenshots/10_recipes.png) (3.2 MB)

#### Halaman 11: Rancang Menu (`/recommendation`)
- **Tujuan:** Generate rencana makan otomatis dengan LP Solver
- **Konten:** Form parameter (hari, anggaran, tanggal mulai); tombol Optimalkan; hasil rekomendasi per hari; tombol Simpan sebagai Meal Plan
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [11_recommendation.png](./screenshots/11_recommendation.png) (47 KB)

#### Halaman 12: Jadwal Menu (`/meal-plans`)
- **Tujuan:** Tampilan kalender meal plan aktif dan riwayat
- **Konten:** Meal plan aktif (tampilan per hari per slot); daftar meal plan selesai/dibatalkan
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [12_mealplans.png](./screenshots/12_mealplans.png) (70 KB)

#### Halaman 13: Daftar Belanja (`/shopping`)
- **Tujuan:** Manajemen daftar belanja yang dihasilkan dari meal plan
- **Konten:** Daftar item per kategori; checkbox status beli; total estimasi biaya; progress pembelian
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [13_shopping.png](./screenshots/13_shopping.png) (99 KB)

#### Halaman 14: Status Nutrisi (`/nutrition`)
- **Tujuan:** Monitoring asupan nutrisi harian dan mingguan
- **Konten:** Ring chart kalori harian; progress bar protein/lemak/karbohidrat; tabel per anggota keluarga
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [14_nutrition.png](./screenshots/14_nutrition.png) (61 KB)

#### Halaman 15: Laporan & Analitik (`/analytics`)
- **Tujuan:** Laporan dan analisis penggunaan sistem
- **Konten:** Kartu statistik ringkasan; tab: Tren Pengeluaran / Resep Populer / Kategori Makanan / Budget vs Realisasi
- **Visualisasi:** Area chart, bar chart, pie chart (Recharts)
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [15_analytics.png](./screenshots/15_analytics.png) (35 KB)

#### Halaman 16: Riwayat (`/history`)
- **Tujuan:** Riwayat semua meal plan
- **Konten:** Tabel/daftar meal plan dengan status dan tanggal
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [16_history.png](./screenshots/16_history.png) (66 KB)

#### Halaman 17: Pengaturan (`/settings`)
- **Tujuan:** Manajemen akun pengguna
- **Konten:** Form edit profil; form ubah password; opsi hapus akun
- **Akses:** Hanya pengguna terautentikasi
- **Tangkapan Layar:** [17_settings.png](./screenshots/17_settings.png) (33 KB)

### 7.3 Komponen UI yang Digunakan

| Komponen | Teknologi | Deskripsi |
|----------|-----------|-----------|
| Sidebar Navigasi | React + CSS | Navigasi tetap di sisi kiri, 5 grup menu |
| Topbar | React + CSS | Header halaman dengan nama halaman dan tombol fitur |
| Kartu Statistik | React + CSS | Kartu dengan ikon, angka, dan label |
| Data Charts | Recharts v3 | Area chart, Bar chart, Pie chart, Ring/Donut chart |
| Modal Detail | React + CSS | Overlay modal untuk detail resep/konfirmasi |
| Form Input | HTML + CSS | Input text, number, select, date |
| Alert/Badge | React + CSS | Badge merah untuk peringatan stok/kedaluwarsa |
| Grid Resep | React + CSS | Grid 4-kolom untuk kartu resep dengan foto |
| Grid Peralatan | React + CSS | Grid kartu peralatan dengan foto dan toggle |
| Progress Bar | React + CSS | Bar progress untuk nutrisi dan budget |

### 7.4 Identitas Visual & Desain Logo Aplikasi (Opsi 1 Terpilih)

Aplikasi MealPlanner secara resmi menggunakan desain **Opsi 1: Flat Minimalist Bowl & Leaf** dengan karakter sederhana, bersih, dan profesional:

| Elemen Logo | Filosofi & Makna Desain |
|-------------|-------------------------|
| **Flat Minimal Bowl (Mangkuk Saji Flat)** | Siluet mangkuk saji hijau daun (`#16a34a`) yang melambangkan kehangatan hidangan keluarga dan keteraturan rencana makan. |
| **Fresh Leaf Rising (Tunas Daun Segar)** | Sepasang tunas daun hijau cerah (`#22c55e` & `#4ade80`) yang melambangkan bahan pangan segar, gaya hidup sehat, dan standar AKG gizi seimbang. |
| **Clean Logotype (MealPlanner)** | Tipografi modern geometric sans-serif dengan kontras tinggi (`Meal` putih dan `Planner` hijau daun) yang ramah dan mudah dibaca. |
| **Dark Forest Squircle Badge** | Wadah bentuk squircle hijau hutan gelap (`#0d2818`) yang kokoh dan memberikan kontras tajam di berbagai resolusi layar. |

- **Logo Utama Terpasang:** [logo_opsi1_horizontal.png](./screenshots/logo_opsi1_horizontal.png) *(Full Horizontal)* & [logo_opsi1_icon.png](./screenshots/logo_opsi1_icon.png) *(Square Icon)*
- **Lembar Perbandingan Opsi:** [pilihan_logo_simpel.png](./screenshots/pilihan_logo_simpel.png)
- **Berkas Vektor Aktif:** `frontend/public/logo.svg`, `frontend/public/logo-horizontal.svg`, dan `frontend/public/favicon.svg`

---

## 8. Kendala Desain

### 8.1 Kendala Teknis

1. **JavaScript-only backend:** Tidak ada ORM yang digunakan; semua query ditulis secara raw SQL menggunakan `mysql2`
2. **LP Solver sinkron:** Eksekusi LP Solver berjalan secara sinkron di thread utama Node.js; untuk dataset besar bisa memblokir event loop
3. **Penyimpanan file:** File upload (gambar resep) disimpan sebagai file statis di `public/images/`; tidak menggunakan cloud storage
4. **Token JWT di localStorage:** Rentan terhadap serangan XSS; idealnya menggunakan httpOnly cookie
5. **Tidak ada real-time:** Sistem menggunakan polling/manual refresh; tidak ada WebSocket atau Server-Sent Events
6. **Single server:** Backend dan frontend berjalan pada server yang sama; tidak ada load balancing

### 8.2 Kendala Bisnis

1. **Data resep terbatas:** Efektivitas rekomendasi bergantung pada kelengkapan koleksi resep
2. **Harga bahan manual:** Harga bahan makanan tidak terintegrasi dengan data harga pasar real-time
3. **Nutrisi statis:** Data nutrisi bahan makanan tidak diperbarui otomatis; bergantung pada input manual
4. **Satu akun per keluarga:** Desain saat ini mengasumsikan satu akun mewakili satu rumah tangga

### 8.3 Kendala Kepatuhan

1. Data pengguna disimpan di server lokal; harus mempertimbangkan regulasi perlindungan data pribadi (UU PDP Indonesia)
2. Data nutrisi merujuk pada Angka Kecukupan Gizi (AKG) Kemenkes RI 2019

---

## 9. Lampiran — Daftar Endpoint API

> [!NOTE] Semua endpoint (kecuali `/api/auth/*`) memerlukan header: `Authorization: Bearer <JWT_TOKEN>`

### Auth Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/auth/register` | Daftar akun baru |
| POST | `/api/auth/login` | Login dan dapatkan JWT token |

### Dashboard Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/dashboard/stats` | Statistik ringkasan dashboard user |
| GET | `/api/dashboard/admin/stats` | Statistik admin |

### Family Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/family` | Daftar anggota keluarga |
| POST | `/api/family` | Tambah anggota keluarga |
| PUT | `/api/family/:id` | Edit anggota keluarga |
| DELETE | `/api/family/:id` | Hapus anggota keluarga |

### Budget Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/budget` | Anggaran aktif |
| POST | `/api/budget` | Tetapkan anggaran baru |
| PUT | `/api/budget/:id` | Edit anggaran |
| DELETE | `/api/budget/:id` | Hapus anggaran |

### Preference Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/preferences` | Daftar preferensi |
| POST | `/api/preferences` | Tambah preferensi |
| DELETE | `/api/preferences/:id` | Hapus preferensi |

### Inventory Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/inventory` | Daftar stok bahan |
| POST | `/api/inventory` | Tambah stok bahan |
| PUT | `/api/inventory/:id` | Edit stok bahan |
| DELETE | `/api/inventory/:id` | Hapus stok bahan |

### Equipment Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/equipment` | Daftar semua peralatan (dengan status kepemilikan) |
| POST | `/api/equipment/:id/toggle` | Toggle kepemilikan peralatan |

### Recipe Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/recipes` | Daftar semua resep |
| GET | `/api/recipes/:id` | Detail resep |
| POST | `/api/recipes` | Tambah resep (admin) |
| PUT | `/api/recipes/:id` | Edit resep (admin) |
| DELETE | `/api/recipes/:id` | Hapus resep (admin) |

### Recommendation Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/recommendations/generate` | Generate meal plan dengan LP Solver |
| POST | `/api/recommendations/save` | Simpan hasil optimasi sebagai meal plan |

### Meal Plan Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/meal-plans` | Daftar semua meal plan user |
| GET | `/api/meal-plans/active` | Meal plan aktif |
| GET | `/api/meal-plans/:id` | Detail meal plan |
| PUT | `/api/meal-plans/:id/cancel` | Batalkan meal plan |

### Shopping Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/shopping` | Daftar belanja aktif |
| PUT | `/api/shopping/items/:id` | Update status item (PENDING/PURCHASED) |

### Nutrition Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/nutrition/today` | Nutrisi hari ini |
| GET | `/api/nutrition/weekly` | Nutrisi 7 hari |
| GET | `/api/nutrition/summary` | Ringkasan nutrisi keluarga |

### Analytics Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/analytics/overview` | Statistik ringkasan |
| GET | `/api/analytics/spending-trend` | Tren pengeluaran 6 bulan |
| GET | `/api/analytics/top-recipes` | Top resep terpopuler |
| GET | `/api/analytics/categories` | Distribusi kategori makanan |
| GET | `/api/analytics/budget-analysis` | Budget vs realisasi |

### Ingredient Endpoints
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/ingredients` | Daftar semua bahan makanan |
| POST | `/api/ingredients` | Tambah bahan makanan |

---

*Dokumen ini dibuat berdasarkan analisis mendalam terhadap source code aplikasi MealPlanner versi 1.0. Seluruh kebutuhan diverifikasi langsung dari implementasi yang ada.*

---

**© 2026 MealPlanner — Perencana Makan Keluarga | SRS v1.0**

