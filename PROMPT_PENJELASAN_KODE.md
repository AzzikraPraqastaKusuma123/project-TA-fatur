# Penjelasan Kode & Prompt — Household Meal Planner

Dokumen ini berisi:

1. **Lokasi folder** dan file algoritma
2. **Alur program** yang bisa diklik berurutan
3. **Penjelasan kode per bagian** + link langsung ke baris kodenya
4. **Contoh perhitungan** dengan angka
5. **Prompt siap pakai** untuk AI (ChatGPT / Claude / Gemini)

> **Cara klik link:** buka file ini di VS Code → tekan `Ctrl+Shift+V` (Preview) → klik link mana saja, file akan terbuka di baris yang dituju.
> Link memakai alamat relatif, jadi tetap berfungsi selama file `.md` ini berada di folder utama project (sejajar dengan folder `backend` dan `frontend`).

---

## Daftar Isi

- [1. Lokasi Folder](#1-lokasi-folder)
- [2. Alur Program](#2-alur-program-klik-berurutan)
- [3. Ringkasan File dan Metode](#3-ringkasan-file-dan-metode)
- [4. Penjelasan Kode per File](#4-penjelasan-kode-per-file)
  - [4.1 Halaman Rancang Menu (Frontend)](#41-halaman-rancang-menu-frontend)
  - [4.2 Controller API](#42-controller-api)
  - [4.3 Orkestrator](#43-orkestrator--recommendationservicejs)
  - [4.4 Tahap 1: Rule-Based Filtering](#44-tahap-1-rule-based-filtering--filteringenginejs)
  - [4.5 Tahap 2: MILP](#45-tahap-2-milp--milpsolverjs-)
  - [4.6 Tahap 3: Validasi](#46-tahap-3-validasi--validationenginejs)
  - [4.7 Mifflin-St Jeor](#47-target-gizi-mifflin-st-jeor--familycontrollerjs)
  - [4.8 Nutrisi per Porsi](#48-nutrisi-resep-per-porsi--recipecontrollerjs)
  - [4.9 Jaccard Similarity](#49-jaccard-similarity--csvimporterjs)
- [5. Contoh Perhitungan Lengkap](#5-contoh-perhitungan-lengkap)
- [6. Prompt Siap Pakai](#6-prompt-siap-pakai)
- [7. Tips Penggunaan](#7-tips-penggunaan)

---

## 1. Lokasi Folder

Folder utama project:

```
C:\Users\Fathurrahman saleh\Desktop\project-TA-fatur\
```

Struktur file algoritma dan metode:

```
project-TA-fatur/
├── PROMPT_PENJELASAN_KODE.md            ← file ini
├── frontend/
│   └── src/pages/
│       └── Recommendation.jsx           ← Halaman "Rancang Menu" (tombol pemicu)
└── backend/
    ├── routes/
    │   └── recommendations.js           ← Rute API /api/recommendations/generate
    ├── controllers/
    │   ├── recommendationController.js  ← Endpoint API rekomendasi
    │   ├── familyController.js          ← Rumus Mifflin-St Jeor (target gizi)
    │   └── recipeController.js          ← Nutrisi resep per porsi
    ├── services/
    │   └── recommendationService.js     ← Orkestrator (pengatur alur 3 tahap)
    ├── optimization/                    ← ★ FOLDER ALGORITMA UTAMA
    │   ├── filteringEngine.js           ← Tahap 1: Rule-Based Filtering
    │   ├── milpSolver.js                ← Tahap 2: MILP (Simplex + Branch and Bound)
    │   └── validationEngine.js          ← Tahap 3: Validasi Hasil
    └── data_pipeline/
        ├── csvImporter.js               ← Jaccard Similarity (pencocokan nama bahan)
        └── test_solver.js               ← Skrip uji solver
```

---

## 2. Alur Program (Klik Berurutan)

```
[User klik "Rancang Menu"]
        │
        ▼
Recommendation.jsx ──POST /api/recommendations/generate──► recommendationController.js
                                                                   │
                                                                   ▼
                                                     recommendationService.js
                                                                   │
              ┌────────────────────────────────────────────────────┤
              ▼                          ▼                          ▼
   TAHAP 1: filteringEngine.js   TAHAP 2: milpSolver.js   TAHAP 3: validationEngine.js
   (saring resep)                (pilih menu optimal)     (cek ulang hasil)
                                                                   │
                                                                   ▼
                              Jadwal menu + nutrisi + biaya + daftar belanja + penjelasan
```

| Urutan | Langkah | Link Kode |
|:---:|---|---|
| 1 | User klik tombol **Rancang Menu** → kirim request ke backend | [Recommendation.jsx:254](frontend/src/pages/Recommendation.jsx#L254) |
| 2 | Rute API `POST /api/recommendations/generate` | [recommendations.js:8](backend/routes/recommendations.js#L8) |
| 3 | Controller memeriksa input lalu memanggil service | [recommendationController.js:4](backend/controllers/recommendationController.js#L4) |
| 4 | Orkestrator memuat data user & resep | [recommendationService.js:98](backend/services/recommendationService.js#L98) |
| 5 | ► Tahap 1 — Rule-Based Filtering | [recommendationService.js:111](backend/services/recommendationService.js#L111) |
| 6 | ► Tahap 2 — Optimasi MILP | [recommendationService.js:145](backend/services/recommendationService.js#L145) |
| 7 | ► Tahap 3 — Validasi | [recommendationService.js:180](backend/services/recommendationService.js#L180) |
| 8 | Hasil dikirim kembali ke halaman | [recommendationService.js:209](backend/services/recommendationService.js#L209) |

---

## 3. Ringkasan File dan Metode

| No | File | Metode | Fungsi |
|:---:|---|---|---|
| 1 | [recommendationService.js](backend/services/recommendationService.js) | Orkestrator | Mengatur alur Tahap 1 → 2 → 3 |
| 2 | [filteringEngine.js](backend/optimization/filteringEngine.js) | Rule-Based Filtering (IF–THEN) | Menyaring resep yang tidak layak |
| 3 | [milpSolver.js](backend/optimization/milpSolver.js) | MILP / Binary Integer Programming | Memilih menu optimal |
| 4 | [validationEngine.js](backend/optimization/validationEngine.js) | Validasi Batasan | Memeriksa ulang hasil optimasi |
| 5 | [familyController.js](backend/controllers/familyController.js) | Mifflin-St Jeor | Menghitung target kalori & gizi |
| 6 | [recipeController.js](backend/controllers/recipeController.js) | Perhitungan Nutrisi | Nutrisi per porsi resep |
| 7 | [csvImporter.js](backend/data_pipeline/csvImporter.js) | Jaccard Similarity | Mencocokkan nama bahan saat impor CSV |
| 8 | [test_solver.js](backend/data_pipeline/test_solver.js) | Pengujian | Menguji solver MILP tanpa frontend |

---

## 4. Penjelasan Kode per File

### 4.1 Halaman Rancang Menu (Frontend)

📄 [frontend/src/pages/Recommendation.jsx](frontend/src/pages/Recommendation.jsx)

| Bagian | Link | Penjelasan |
|---|---|---|
| Mode perencanaan | [baris 13](frontend/src/pages/Recommendation.jsx#L13) | User memilih mode **Hemat / Seimbang / Praktis**. Setiap mode punya bobot fungsi tujuan sendiri. |
| Kirim request | [baris 254](frontend/src/pages/Recommendation.jsx#L254) | Mengirim `days`, `slots`, `budget`, `maxRepeat`, `weights` ke backend. |
| Batas pengulangan | [baris 253](frontend/src/pages/Recommendation.jsx#L253) | `maxRepeat = max(3, ⌈hari ÷ 3⌉)` → 7 hari = 3 kali, 14 hari = 5 kali. |

**Bobot per mode** (inilah nilai `w_cost` dan `w_pref` yang dipakai MILP):

| Mode | Link | w_cost | w_nutrition | w_repetition | w_pref |
|---|---|:---:|:---:|:---:|:---:|
| Hemat | [baris 23](frontend/src/pages/Recommendation.jsx#L23) | **0.65** | 0.15 | 0.10 | **0.10** |
| Seimbang | [baris 34](frontend/src/pages/Recommendation.jsx#L34) | **0.30** | 0.45 | 0.15 | **0.10** |
| Praktis | [baris 45](frontend/src/pages/Recommendation.jsx#L45) | **0.35** | 0.25 | 0.25 | **0.15** |

> Catatan: yang benar-benar dipakai di fungsi tujuan MILP hanya **w_cost** dan **w_pref**. Bobot `nutrition` dan `repetition` ikut dikirim tetapi tidak dipakai di rumus.

---

### 4.2 Controller API

📄 [backend/controllers/recommendationController.js](backend/controllers/recommendationController.js)

| Bagian | Link | Penjelasan |
|---|---|---|
| `generate()` | [baris 4](backend/controllers/recommendationController.js#L4) | Pintu masuk API. Memastikan `days`, `slots`, `budget` ada dan `budget > 0`. |
| Panggil service | [baris 11](backend/controllers/recommendationController.js#L11) | Meneruskan ke `generateRecommendation()` dengan ID user dari token login (JWT). |
| Respons gagal | [baris 12](backend/controllers/recommendationController.js#L12) | Jika tidak ada solusi → HTTP **422** beserta saran perbaikan. |

---

### 4.3 Orkestrator — recommendationService.js

📄 [backend/services/recommendationService.js](backend/services/recommendationService.js)

**Fungsi file:** mengatur urutan kerja seluruh algoritma. File ini tidak menghitung sendiri, tetapi memanggil Tahap 1, 2, 3 secara berurutan.

**Input → Output:**
`userId + { days, slots, budget, maxRepeat, weights }` → `{ status, mealPlan, nutrition, totalCost, shoppingList, validationResults, explanation, performance }`

| Bagian | Link | Penjelasan |
|---|---|---|
| Header alur | [baris 3](backend/services/recommendationService.js#L3) | Diagram alur metode hybrid 3 tahap. |
| `loadUserContext()` | [baris 46](backend/services/recommendationService.js#L46) | Mengambil data user dari database (lihat tabel di bawah). |
| Target gizi keluarga | [baris 61](backend/services/recommendationService.js#L61) | Menjumlahkan target harian **semua** anggota keluarga. |
| `loadAllRecipes()` | [baris 73](backend/services/recommendationService.js#L73) | Mengambil semua resep + bahan (harga & nutrisi) + alat masak. Ini "ruang pencarian" awal. |
| `generateRecommendation()` | [baris 98](backend/services/recommendationService.js#L98) | **Fungsi utama.** Menjalankan semua langkah dan mencatat waktu tiap tahap. |
| ► Tahap 1 | [baris 111](backend/services/recommendationService.js#L111) | Memanggil `runFilteringPipeline()`. |
| Berhenti lebih awal | [baris 125](backend/services/recommendationService.js#L125) | Jika kandidat < jumlah slot → langsung **INFEASIBLE** + saran (tanpa menjalankan MILP). |
| ► Tahap 2 | [baris 145](backend/services/recommendationService.js#L145) | Menyusun `planConfig` lalu memanggil `runMILPOptimization()`. |
| Solver gagal | [baris 161](backend/services/recommendationService.js#L161) | Jika MILP tidak menemukan solusi → INFEASIBLE + saran (naikkan anggaran, dll). |
| ► Tahap 3 | [baris 180](backend/services/recommendationService.js#L180) | Memanggil `validateResult()`. |
| Simpan log | [baris 200](backend/services/recommendationService.js#L200) | Mencatat ke tabel `optimization_runs`. |
| Hasil akhir | [baris 209](backend/services/recommendationService.js#L209) | Status **OPTIMAL** jika validasi lulus semua, selain itu **FEASIBLE**. |
| `generateExplanation()` | [baris 236](backend/services/recommendationService.js#L236) | Membuat kalimat penjelasan untuk user (explainability). |
| `logOptimizationRun()` | [baris 244](backend/services/recommendationService.js#L244) | Fungsi penyimpan riwayat optimasi. |

**Data yang diambil `loadUserContext()` dan kegunaannya:**

| Data | Sumber tabel | Dipakai oleh |
|---|---|---|
| `userEquipmentIds` | `user_equipment` | Tahap 1, Aturan 1 (filter alat) |
| `forbiddenIngredientIds` | `user_preferences` (AVOID) | Tahap 1, Aturan 2 & Tahap 3, Cek 3 |
| `favoriteIngredientIds` | `user_preferences` (FAVORITE) | Tahap 2, skor preferensi di fungsi tujuan |
| `stockMap` | `user_inventory` | Tahap 2, daftar belanja |
| `nutritionTarget` | `family_members` | Tahap 3, Cek 2 (nutrisi) |

---

### 4.4 Tahap 1: Rule-Based Filtering — filteringEngine.js

📄 [backend/optimization/filteringEngine.js](backend/optimization/filteringEngine.js)

**Fungsi file:** membuang resep yang **pasti tidak boleh** dipilih sebelum masuk MILP (*hard constraint*). Akibatnya model MILP lebih kecil, solver lebih cepat, dan hasilnya aman untuk user.

**Input → Output:**
`semua resep + { alat user, bahan pantangan, slot }` → `{ candidates (resep lolos), filterLog (jumlah & alasan penolakan) }`

**Cara kerja:** seperti saringan bertingkat. Hasil aturan 1 menjadi masukan aturan 2, dan seterusnya.

| Aturan | Link | Logika IF–THEN | Penjelasan kode |
|---|---|---|---|
| Header | [baris 3](backend/optimization/filteringEngine.js#L3) | — | Penjelasan metode. |
| **Aturan 1** Peralatan | [baris 35](backend/optimization/filteringEngine.js#L35) | IF ada alat resep yang tidak dimiliki user THEN buang | `required.every(...)`: **semua** alat harus dimiliki. |
| **Aturan 2** Pantangan | [baris 53](backend/optimization/filteringEngine.js#L53) | IF resep memakai ≥ 1 bahan AVOID THEN buang | `usedIds.some(...)`: cukup **satu** bahan pantangan untuk ditolak. |
| **Aturan 3** Validitas | [baris 72](backend/optimization/filteringEngine.js#L72) | IF tanpa bahan / harga kosong / biaya = 0 THEN buang | Agar biaya resep bisa dihitung MILP. |
| **Aturan 4** Jenis makan | [baris 106](backend/optimization/filteringEngine.js#L106) | IF jenis makan tidak diminta dan bukan ANY THEN buang | Resep `ANY` boleh di slot mana saja. |
| `runFilteringPipeline()` | [baris 132](backend/optimization/filteringEngine.js#L132) | Jalankan 1 → 2 → 3 → 4 | Mencatat jumlah resep di setiap langkah ke `filterLog`. |

**Contoh:** 30 resep → Aturan 1 (alat) sisa 26 → Aturan 2 (pantangan) sisa 22 → Aturan 3 (data) sisa 18 → Aturan 4 (jenis makan) sisa 18 → **18 kandidat** masuk MILP.

---

### 4.5 Tahap 2: MILP — milpSolver.js ★

📄 [backend/optimization/milpSolver.js](backend/optimization/milpSolver.js)

**Fungsi file:** inti algoritma. Memilih **1 resep untuk setiap (hari, slot)** sehingga nilai fungsi tujuan paling kecil dan semua batasan terpenuhi.

**Input → Output:**
`kandidat resep + { days, slots, budget, stockMap, favoriteIds, maxRepeat, weights }` → `{ status, objectiveValue, mealPlan, nutrition, totalCost, shoppingList, processingTime }`

#### Model Matematis

**Variabel keputusan:**

```
x_r_d_s ∈ {0, 1}
  = 1 jika resep r dipilih untuk hari d, slot s
  = 0 jika tidak
```

**Fungsi tujuan (minimasi):**

```
Z = Σ_r Σ_d Σ_s  x_r_d_s × ( w_cost × biaya_r / biaya_maks  −  w_pref × preferensi_r )
```

- `biaya_r / biaya_maks` → biaya dinormalisasi ke 0..1 supaya bisa dijumlahkan dengan skor preferensi.
- `preferensi_r` = 1 jika resep memakai minimal satu bahan **favorit** user, selain itu 0.
- Tanda **+** pada biaya → resep murah lebih dipilih.
- Tanda **−** pada preferensi → resep favorit mengurangi Z sehingga lebih dipilih.

**Batasan:**

| Kode | Rumus | Arti |
|---|---|---|
| C1 | Σ_r x_r_d_s = 1 | Setiap slot terisi **tepat 1** resep |
| C2 | Σ biaya_r × x_r_d_s ≤ anggaran | Total biaya tidak melebihi anggaran |
| C3 | Σ_d Σ_s x_r_d_s ≤ maxRepeat | Satu resep tidak muncul lebih dari maxRepeat kali |
| C4 | x_r_d_s ≤ 0 jika jenis makan ≠ slot | Resep sarapan tidak boleh di slot makan malam, dst. |

#### Penjelasan per Langkah

| Langkah | Link | Penjelasan kode |
|---|---|---|
| Header | [baris 3](backend/optimization/milpSolver.js#L3) | Penjelasan model MILP lengkap. |
| `buildAndSolve()` | [baris 55](backend/optimization/milpSolver.js#L55) | Membangun model matematis lalu memanggil solver. |
| Cek kandidat kosong | [baris 69](backend/optimization/milpSolver.js#L69) | Tidak ada kandidat → INFEASIBLE. |
| **Langkah 1** Koefisien | [baris 74](backend/optimization/milpSolver.js#L74) | Hitung `biaya_r = Σ(harga × jumlah)` dan `preferensi_r` (0/1) tiap resep. |
| Normalisasi | [baris 100](backend/optimization/milpSolver.js#L100) | `maxCost` = biaya resep termahal (minimal 1 agar tidak dibagi 0). |
| **Langkah 2** Variabel | [baris 106](backend/optimization/milpSolver.js#L106) | 3 perulangan bersarang membuat `x_r_d_s`. `ints[varName] = 1` → wajib bilangan bulat. |
| **Langkah 3** Fungsi tujuan | [baris 128](backend/optimization/milpSolver.js#L128) | Menghitung koefisien Z untuk setiap variabel. |
| **Langkah 4** Batasan | [baris 144](backend/optimization/milpSolver.js#L144) | Awal pembuatan constraint. |
| ├ **C1** Satu resep per slot | [baris 147](backend/optimization/milpSolver.js#L147) | `{ equal: 1 }` untuk setiap pasangan (hari, slot). |
| ├ **C2** Anggaran | [baris 160](backend/optimization/milpSolver.js#L160) | `{ max: budget }` dengan koefisien biaya resep. |
| ├ **C3** Pengulangan | [baris 169](backend/optimization/milpSolver.js#L169) | `{ max: maxRepeat }` untuk setiap resep. |
| └ **C4** Jenis makan | [baris 182](backend/optimization/milpSolver.js#L182) | `{ max: 0 }` jika jenis makan resep ≠ slot (kecuali `ANY`). |
| **Langkah 5** Susun model | [baris 204](backend/optimization/milpSolver.js#L204) | Format javascript-lp-solver: `optimize`, `opType: 'min'`, `constraints`, `variables`, `ints`. |
| **Langkah 6** Solve | [baris 225](backend/optimization/milpSolver.js#L225) | `solver.Solve(model)`: Simplex menyelesaikan relaksasi LP, Branch and Bound memaksa hasil menjadi 0/1. `feasible = false` → INFEASIBLE. |
| **Langkah 7** Baca hasil | [baris 245](backend/optimization/milpSolver.js#L245) | Setiap `x_r_d_s = 1` diubah menjadi "hari d+1, slot s = resep r". |
| Total nutrisi | [baris 281](backend/optimization/milpSolver.js#L281) | Menjumlahkan kalori, protein, lemak, karbo semua menu. |
| Total biaya | [baris 300](backend/optimization/milpSolver.js#L300) | Menjumlahkan biaya semua menu. |
| **Langkah 8** Daftar belanja | [baris 312](backend/optimization/milpSolver.js#L312) | `beli = max(0, kebutuhan − stok)`, `estimasi = beli × harga`. Bahan dengan beli = 0 tidak dimasukkan. Diurutkan dari yang termahal. |
| `runMILPOptimization()` | [baris 388](backend/optimization/milpSolver.js#L388) | **Fungsi utama.** Menjalankan langkah 1–8 dan mengukur waktu proses. |

**Ukuran model:** 20 resep × 7 hari × 3 slot = **420 variabel biner**.

---

### 4.6 Tahap 3: Validasi — validationEngine.js

📄 [backend/optimization/validationEngine.js](backend/optimization/validationEngine.js)

**Fungsi file:** memeriksa ulang jadwal hasil MILP. Alasannya: (1) solver bekerja dengan angka desimal, dan (2) aturan **nutrisi tidak dimasukkan ke model MILP**, jadi hanya dicek di sini.

**Input → Output:**
`mealPlan + { totalCost, budget, nutrisi, pantangan, slots, maxRepeat }` → `{ isValid, validationResults[] }`

| Cek | Link | Rumus / Logika | Penjelasan |
|---|---|---|---|
| Header | [baris 3](backend/optimization/validationEngine.js#L3) | — | Penjelasan validasi & status. |
| **Cek 1** Anggaran | [baris 31](backend/optimization/validationEngine.js#L31) | totalCost ≤ budget × 1.01 | Toleransi 1% untuk pembulatan. |
| **Cek 2** Nutrisi | [baris 37](backend/optimization/validationEngine.js#L37) | target × 0.8 ≤ aktual ≤ target × 1.2 | Dicek untuk kalori, protein, lemak, karbo. |
| **Cek 3** Pantangan | [baris 58](backend/optimization/validationEngine.js#L58) | tidak ada bahan AVOID di jadwal | Lapisan pengaman kedua setelah Aturan 2. |
| **Cek 4** Pengulangan | [baris 79](backend/optimization/validationEngine.js#L79) | frekuensi resep ≤ maxRepeat | Menghitung berapa kali setiap resep muncul. |
| **Cek 5** Kelengkapan | [baris 93](backend/optimization/validationEngine.js#L93) | semua (hari, slot) terisi | Tidak boleh ada slot kosong. |
| `validateResult()` | [baris 108](backend/optimization/validationEngine.js#L108) | semua lulus? | Menjalankan 5 cek. |

**Status akhir:**

| Kondisi | Status |
|---|---|
| Semua 5 cek lulus | ✅ **OPTIMAL** |
| Ada cek yang gagal (jadwal tetap ditampilkan) | ⚠️ **FEASIBLE** |
| Kandidat kurang / solver tidak menemukan solusi | ❌ **INFEASIBLE** |

> ⚠️ **Catatan Cek 2:** target nutrisi adalah target **harian** keluarga, sedangkan nilai aktual adalah total nutrisi **per porsi seluruh hari**. Satuannya tidak sebanding, sehingga cek ini hampir selalu gagal dan status menjadi **FEASIBLE**.

---

### 4.7 Target Gizi (Mifflin-St Jeor) — familyController.js

📄 [backend/controllers/familyController.js](backend/controllers/familyController.js)

**Fungsi:** menghitung kebutuhan gizi harian setiap anggota keluarga saat ditambah/diedit. Hasilnya disimpan di tabel `family_members`, lalu dijumlahkan oleh orkestrator ([baris 61](backend/services/recommendationService.js#L61)).

| Bagian | Link | Rumus |
|---|---|---|
| Header metode | [baris 5](backend/controllers/familyController.js#L5) | Penjelasan + contoh. |
| `calculateDailyNeeds()` | [baris 31](backend/controllers/familyController.js#L31) | Fungsi perhitungan. |
| **Langkah 1** BMR | [baris 34](backend/controllers/familyController.js#L34) | Pria: `10×berat + 6.25×tinggi − 5×umur + 5`<br>Wanita: `10×berat + 6.25×tinggi − 5×umur − 161` |
| Faktor aktivitas | [baris 40](backend/controllers/familyController.js#L40) | SEDENTARY 1.2 · LIGHTLY 1.375 · MODERATELY 1.55 · VERY 1.725 · EXTRA 1.9 |
| **Langkah 2** TDEE | [baris 47](backend/controllers/familyController.js#L47) | `TDEE = BMR × faktor aktivitas` (default 1.55) |
| **Langkah 3** Makro | [baris 49](backend/controllers/familyController.js#L49) | Protein = `0.8 × berat` g<br>Lemak = `25% × kkal ÷ 9` g<br>Karbo = `55% × kkal ÷ 4` g |

**Contoh perhitungan:**

| | Ayah | Ibu |
|---|---|---|
| Data | Pria, 28 th, 70 kg, 172 cm, MODERATELY (1.55) | Wanita, 25 th, 55 kg, 160 cm, LIGHTLY (1.375) |
| BMR | 700 + 1075 − 140 + 5 = **1640** | 550 + 1000 − 125 − 161 = **1264** |
| TDEE (kkal) | 1640 × 1.55 = **2542** | 1264 × 1.375 = **1738** |
| Protein | 70 × 0.8 = **56 g** | 55 × 0.8 = **44 g** |
| Lemak | 2542 × 0.25 ÷ 9 = **70.6 g** | 1738 × 0.25 ÷ 9 = **48.3 g** |
| Karbohidrat | 2542 × 0.55 ÷ 4 = **349.5 g** | 1738 × 0.55 ÷ 4 = **239.0 g** |

Target keluarga (dijumlahkan) = **4280 kkal/hari**.

> Catatan: dokumen SRS menyebut Harris-Benedict, tetapi kode memakai **Mifflin-St Jeor**.

---

### 4.8 Nutrisi Resep per Porsi — recipeController.js

📄 [backend/controllers/recipeController.js](backend/controllers/recipeController.js)

| Bagian | Link | Penjelasan |
|---|---|---|
| `recalculateNutrition()` | [baris 44](backend/controllers/recipeController.js#L44) | Dipanggil setiap resep dibuat/diedit. Mengambil nutrisi tiap bahan. |
| Rumus | [baris 50](backend/controllers/recipeController.js#L50) | `Nutrisi/porsi = Σ(nutrisi per satuan bahan × jumlah bahan) ÷ jumlah porsi` |
| Simpan | [baris 63](backend/controllers/recipeController.js#L63) | Hasil disimpan ke `recipes.total_*`, lalu dipakai MILP & validasi. |

**Contoh:** Beras 3.6 kkal/g × 400 g = 1440 kkal → dibagi 4 porsi = **360 kkal/porsi**.

---

### 4.9 Jaccard Similarity — csvImporter.js

📄 [backend/data_pipeline/csvImporter.js](backend/data_pipeline/csvImporter.js)

**Fungsi:** saat admin mengimpor resep dari file CSV, nama bahan di CSV harus dicocokkan dengan nama bahan di database.

| Bagian | Link | Penjelasan |
|---|---|---|
| Penjelasan metode | [baris 18](backend/data_pipeline/csvImporter.js#L18) | Rumus + ambang keputusan. |
| `jaccardSimilarity()` | [baris 27](backend/data_pipeline/csvImporter.js#L27) | J(A,B) = jumlah kata yang sama (A ∩ B) ÷ jumlah semua kata unik (A ∪ B), dengan A dan B = himpunan **kata** dari kedua nama. |
| `findOrCreateIngredient()` | [baris 84](backend/data_pipeline/csvImporter.js#L84) | Pencocokan bertingkat (lihat urutan di bawah). |
| ├ 1. Nama persis | [baris 88](backend/data_pipeline/csvImporter.js#L88) | Sama persis (huruf besar/kecil diabaikan). |
| ├ 2. Alias | [baris 95](backend/data_pipeline/csvImporter.js#L95) | Cocok dengan nama lain bahan (kolom `aliases`). |
| ├ 3. Mapping disetujui | [baris 102](backend/data_pipeline/csvImporter.js#L102) | Pernah disetujui admin sebelumnya. |
| └ 4. Fuzzy (Jaccard) | [baris 110](backend/data_pipeline/csvImporter.js#L110) | Cari bahan dengan skor Jaccard tertinggi. |
| Keputusan skor | [baris 120](backend/data_pipeline/csvImporter.js#L120) | Lihat tabel ambang di bawah. |

**Ambang keputusan:**

| Skor J | Status | Tindakan |
|---|---|---|
| ≥ 0.9 | ✅ APPROVED | Langsung dipakai |
| 0.7 – < 0.9 | ⏳ PENDING | Menunggu review admin di Data Center |
| < 0.7 | ❌ UNMATCHED | Perlu dipetakan manual |

**Contoh:**

| Nama di CSV | Nama di database | Irisan | Gabungan | J | Status |
|---|---|:---:|:---:|:---:|---|
| kecap manis cap bango | kecap manis cap | 3 | 4 | 0.75 | PENDING |
| daging sapi | daging sapi has dalam | 2 | 4 | 0.50 | UNMATCHED |

---

## 5. Contoh Perhitungan Lengkap

**Kasus:** 1 hari, 3 slot (Sarapan, Siang, Malam), mode **Seimbang** (w_cost = 0.3, w_pref = 0.1), anggaran **Rp50.000**, bahan favorit user = ayam.

**Langkah 1 — Data kandidat (hasil Tahap 1):**

| Resep | Jenis makan | Biaya | Favorit? |
|---|---|---:|:---:|
| Nasi Goreng | BREAKFAST | Rp8.000 | – |
| Soto Ayam | LUNCH | Rp15.000 | ✔ |
| Ayam Goreng | DINNER | Rp20.000 | ✔ |
| Sayur Sop | ANY | Rp18.000 | – |

`biaya_maks` = Rp20.000

**Langkah 2 — Koefisien fungsi tujuan** `0.3 × biaya/20.000 − 0.1 × favorit`:

| Resep | Perhitungan | Koefisien |
|---|---|---:|
| Nasi Goreng | 0.3 × 0.40 − 0 | 0.120 |
| Soto Ayam | 0.3 × 0.75 − 0.1 | 0.125 |
| Ayam Goreng | 0.3 × 1.00 − 0.1 | 0.200 |
| Sayur Sop | 0.3 × 0.90 − 0 | 0.270 |

**Langkah 3 — Pilihan per slot** (C4: hanya resep yang cocok jenis makannya atau ANY):

| Slot | Pilihan yang boleh | Terpilih (koefisien terkecil) |
|---|---|---|
| Sarapan | Nasi Goreng (0.120), Sayur Sop (0.270) | **Nasi Goreng** |
| Siang | Soto Ayam (0.125), Sayur Sop (0.270) | **Soto Ayam** |
| Malam | Ayam Goreng (0.200), Sayur Sop (0.270) | **Ayam Goreng** |

**Hasil:** Z = 0.120 + 0.125 + 0.200 = **0.445**, total biaya = **Rp43.000 ≤ Rp50.000** ✅ (C2 terpenuhi).

> **Pengaruh preferensi (`w_pref`):** tanpa bonus favorit, koefisien Ayam Goreng = 0.300, lebih besar dari Sayur Sop (0.270), sehingga Sayur Sop yang terpilih untuk makan malam. Karena ayam adalah bahan favorit, koefisien Ayam Goreng turun menjadi 0.200 dan **Ayam Goreng yang terpilih**, walaupun harganya lebih mahal.

**Jika anggaran diturunkan menjadi Rp40.000:**
kombinasi termurah = Nasi Goreng + Soto Ayam + Sayur Sop = Rp41.000 > Rp40.000 → tidak ada kombinasi yang memenuhi C2 → **INFEASIBLE**, dan user diberi saran "Naikkan anggaran".

**Daftar belanja (Langkah 8):** misal total kebutuhan ayam = 500 g dan stok ayam = 200 g → beli = max(0, 500 − 200) = **300 g**.

---

## 6. Prompt Siap Pakai

> **Cara pakai:** Salin seluruh isi kotak di bawah, lalu ganti bagian `[TEMPEL ISI FILE DI SINI]` dengan isi file yang ingin dijelaskan (klik link file di atas → `Ctrl+A` → `Ctrl+C`).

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
  frontend/src/pages/Recommendation.jsx (tombol "Rancang Menu")
    -> POST /api/recommendations/generate
    -> backend/controllers/recommendationController.js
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
  4. Resep dengan jenis makan yang tidak diminta         -> dibuang
     (resep bertipe ANY boleh di slot mana saja)

---------------------------------------------------------------------
TAHAP 2 - MILP / Binary Integer Programming
File: backend/optimization/milpSolver.js
---------------------------------------------------------------------
Variabel keputusan:
  x_r_d_s ∈ {0,1}  -> resep r dipilih di hari d, slot s

Fungsi tujuan (minimasi):
  Z = Σ x_r_d_s × ( w_cost × biaya_r / biaya_maks − w_pref × skor_preferensi_r )
  skor_preferensi_r = 1 jika resep memakai bahan favorit user, selain itu 0

Bobot ditentukan mode yang dipilih user di frontend:
  Hemat    : w_cost = 0.65, w_pref = 0.10
  Seimbang : w_cost = 0.30, w_pref = 0.10
  Praktis  : w_cost = 0.35, w_pref = 0.15
  (nilai cadangan jika tidak dikirim: w_cost = 0.4, w_pref = 0.1;
   bobot nutrition & repetition ikut dikirim tetapi tidak dipakai di rumus)

Batasan:
  C1: Σ_r x_r_d_s = 1              -> setiap slot berisi tepat 1 resep
  C2: Σ biaya_r × x_r_d_s ≤ anggaran
  C3: Σ_(d,s) x_r_d_s ≤ maxRepeat  -> maxRepeat = max(3, ⌈hari/3⌉)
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
  Semua lolos    -> OPTIMAL
  Ada yang gagal -> FEASIBLE
  Solver gagal   -> INFEASIBLE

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
     Pria 28 th, 70 kg, 172 cm -> BMR = 1640 -> TDEE ≈ 2542 kkal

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
   (misalnya 4 resep, 1 hari).
4. Buat 5 pertanyaan yang kemungkinan diajukan penguji sidang
   beserta jawabannya.
5. Jangan mengubah kode, cukup jelaskan.

=====================================================================
KODE
=====================================================================
[TEMPEL ISI FILE DI SINI]
```

---

## 7. Tips Penggunaan

- Kirim **satu file per percakapan** ke AI supaya penjelasan tidak terpotong.
- Urutan file yang disarankan (klik untuk membuka):
  1. [milpSolver.js](backend/optimization/milpSolver.js) — inti algoritma
  2. [filteringEngine.js](backend/optimization/filteringEngine.js)
  3. [validationEngine.js](backend/optimization/validationEngine.js)
  4. [recommendationService.js](backend/services/recommendationService.js)
  5. [familyController.js](backend/controllers/familyController.js)
- Semua file di atas sudah diberi komentar penanda `[ALGORITMA]`, `[LANGKAH]`, `[ATURAN]`, `[CEK]`, dan `[C1]`–`[C4]`.
- Jika nomor baris bergeser (karena kode diedit), cari penanda komentar tersebut dengan `Ctrl+F`.
