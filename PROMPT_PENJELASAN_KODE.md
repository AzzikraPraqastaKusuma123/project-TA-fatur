# Prompt Penjelasan Kode — Household Meal Planner

Dokumen ini berisi **lokasi file algoritma** dan **prompt siap pakai** untuk meminta AI (ChatGPT / Claude / Gemini) menjelaskan kode project ini.

---

## 1. Lokasi Folder

Folder utama project:

```
C:\Users\azzik\Documents\New Project 2026\fatrur\
```

Struktur file algoritma dan metode:

```
fatrur/
└── backend/
    ├── services/
    │   └── recommendationService.js    ← Orkestrator (pengatur alur 3 tahap)
    ├── optimization/                    ← ★ FOLDER ALGORITMA UTAMA
    │   ├── filteringEngine.js           ← Tahap 1: Rule-Based Filtering
    │   ├── milpSolver.js                ← Tahap 2: MILP (Simplex + Branch and Bound)
    │   └── validationEngine.js          ← Tahap 3: Validasi Hasil
    ├── controllers/
    │   ├── familyController.js          ← Rumus Mifflin-St Jeor (target gizi)
    │   ├── recipeController.js          ← Nutrisi resep per porsi
    │   └── recommendationController.js  ← Endpoint API rekomendasi
    └── data_pipeline/
        ├── csvImporter.js               ← Jaccard Similarity (pencocokan nama bahan)
        └── test_solver.js               ← Skrip uji solver
```

---

## 2. Ringkasan File dan Metode

| No | File | Metode | Fungsi |
|----|------|--------|--------|
| 1 | `backend/services/recommendationService.js` | Orkestrator | Mengatur alur Tahap 1 → 2 → 3 |
| 2 | `backend/optimization/filteringEngine.js` | Rule-Based Filtering (IF–THEN) | Menyaring resep yang tidak layak |
| 3 | `backend/optimization/milpSolver.js` | MILP / Binary Integer Programming | Memilih menu optimal |
| 4 | `backend/optimization/validationEngine.js` | Validasi Batasan | Memeriksa ulang hasil optimasi |
| 5 | `backend/controllers/familyController.js` | Mifflin-St Jeor | Menghitung target kalori & gizi |
| 6 | `backend/controllers/recipeController.js` | Perhitungan Nutrisi | Nutrisi per porsi resep |
| 7 | `backend/data_pipeline/csvImporter.js` | Jaccard Similarity | Mencocokkan nama bahan saat impor CSV |

---

## 3. Prompt Siap Pakai

> **Cara pakai:** Salin seluruh isi kotak di bawah, lalu ganti bagian `[TEMPEL ISI FILE DI SINI]` dengan isi file yang ingin dijelaskan.

```text
Kamu adalah dosen pembimbing skripsi bidang Informatika yang ahli di Riset Operasi
dan pemrograman Node.js. Tolong jelaskan kode project saya dalam Bahasa Indonesia
yang mudah dipahami mahasiswa, untuk persiapan sidang.

=====================================================================
KONTEKS PROJECT
=====================================================================
Nama          : Household Meal Planner (perencana menu makan keluarga)
Backend       : Node.js + Express 5 + MySQL 8
Frontend      : React 19 + Vite
Library       : javascript-lp-solver (Simplex + Branch and Bound)

Tujuan sistem : Membuat jadwal menu makan keluarga untuk N hari x 3 slot
                (sarapan, makan siang, makan malam) yang:
                - semurah mungkin,
                - sesuai selera,
                - tidak melebihi anggaran,
                - aman dari bahan pantangan/alergi,
                - bisa dimasak dengan peralatan yang dimiliki.

=====================================================================
METODE: HYBRID 3 TAHAP
=====================================================================
Alur:
  Recommendation.jsx (tombol "Rancang Menu")
    -> POST /api/recommendations/generate
    -> backend/services/recommendationService.js (orkestrator)
    -> Tahap 1 -> Tahap 2 -> Tahap 3
    -> simpan meal plan + daftar belanja

---------------------------------------------------------------------
TAHAP 1 - Rule-Based Filtering
File: backend/optimization/filteringEngine.js
---------------------------------------------------------------------
Aturan IF-THEN yang dijalankan berurutan:
  1. Resep butuh alat masak yang tidak dimiliki user     -> dibuang
  2. Resep mengandung bahan pantangan / AVOID            -> dibuang
  3. Resep dengan data tidak lengkap (tanpa bahan/harga) -> dibuang
  4. Resep dikelompokkan sesuai jenis makan (meal type) untuk tiap slot

---------------------------------------------------------------------
TAHAP 2 - MILP / Binary Integer Programming
File: backend/optimization/milpSolver.js
---------------------------------------------------------------------
Variabel keputusan:
  x_r_d_s ∈ {0,1}  -> resep r dipilih di hari d, slot s

Fungsi tujuan (minimasi):
  Z = Σ x_r_d_s × ( w_cost × biaya_r / biaya_maks − w_pref × skor_preferensi_r )

  Bobot default: w_cost = 0.4, w_pref = 0.1
  (bobot nutrition & repetition dikirim, tetapi tidak dipakai di fungsi tujuan)

Batasan:
  C1: Σ_r x_r_d_s = 1              -> setiap slot berisi tepat 1 resep
  C2: Σ biaya_r × x_r_d_s ≤ anggaran
  C3: Σ_(d,s) x_r_d_s ≤ 3          -> satu resep maksimal muncul 3 kali
  C4: x_r_d_s = 0 jika jenis makan resep tidak cocok dengan slot

Penyelesaian:
  Simplex (relaksasi LP) + Branch and Bound (agar hasil biner 0/1)

Ukuran model (contoh):
  20 resep × 7 hari × 3 slot = 420 variabel

Daftar belanja:
  beli = max(0, kebutuhan_bahan − stok_inventori)

---------------------------------------------------------------------
TAHAP 3 - Validasi Hasil
File: backend/optimization/validationEngine.js
---------------------------------------------------------------------
5 pengecekan:
  1. Anggaran          (toleransi 1%)
  2. Nutrisi           (toleransi ±20%)
  3. Bebas bahan pantangan
  4. Batas pengulangan resep
  5. Semua slot terisi

Status hasil:
  Semua lolos   -> OPTIMAL
  Ada yang gagal -> FEASIBLE
  Solver gagal  -> INFEASIBLE

=====================================================================
METODE PENDUKUNG
=====================================================================
A. Target Gizi Harian Keluarga
   File: backend/controllers/familyController.js
   Rumus Mifflin-St Jeor:
     BMR pria   = 10 × berat(kg) + 6.25 × tinggi(cm) − 5 × umur + 5
     BMR wanita = 10 × berat(kg) + 6.25 × tinggi(cm) − 5 × umur − 161
     TDEE       = BMR × faktor aktivitas (1.2 / 1.375 / 1.55 / 1.725 / 1.9)
   Makronutrien:
     Protein     = 0.8 g × berat badan (kg)
     Lemak       = 25% kkal ÷ 9
     Karbohidrat = 55% kkal ÷ 4
   Contoh:
     Pria 28 th, 70 kg, 172 cm -> BMR ≈ 1640 -> TDEE ≈ 2542 kkal

B. Nutrisi Resep per Porsi
   File: backend/controllers/recipeController.js
     Nutrisi/porsi = Σ(nutrisi per satuan bahan × jumlah bahan) ÷ jumlah porsi

C. Pencocokan Nama Bahan saat Impor CSV
   File: backend/data_pipeline/csvImporter.js
   Jaccard Similarity:
     J(A,B) = |A ∩ B| / |A ∪ B|
   Keputusan:
     ≥ 0.9     -> APPROVED  (otomatis disetujui)
     0.7 – 0.9 -> PENDING   (perlu dicek admin)
     < 0.7     -> UNMATCHED (tidak cocok)
   Urutan pencocokan:
     nama persis -> alias -> mapping yang sudah disetujui -> fuzzy (Jaccard)

=====================================================================
YANG SAYA MINTA
=====================================================================
1. Jelaskan kode yang saya tempel di bawah, bagian demi bagian (per fungsi),
   termasuk input dan output-nya.
2. Hubungkan setiap bagian kode dengan rumus/teori di atas
   (sebutkan baris mana yang mengimplementasikan rumus apa).
3. Beri satu contoh perhitungan sederhana dengan angka
   (misalnya 3 resep, 1 hari).
4. Buat 5 pertanyaan yang kemungkinan diajukan penguji sidang
   beserta jawabannya.
5. Jangan mengubah kode, cukup jelaskan.

=====================================================================
KODE
=====================================================================
[TEMPEL ISI FILE DI SINI]
```

---

## 4. Tips Penggunaan

- Kirim **satu file per percakapan** supaya penjelasan tidak terpotong.
- Urutan yang disarankan:
  1. `milpSolver.js` (inti algoritma)
  2. `filteringEngine.js`
  3. `validationEngine.js`
  4. `recommendationService.js`
  5. `familyController.js`
- Semua file di atas sudah diberi komentar penanda `[ALGORITMA]`, `[LANGKAH]`, `[ATURAN]`, dan `[CEK]` sehingga AI lebih mudah memahami kodenya.
