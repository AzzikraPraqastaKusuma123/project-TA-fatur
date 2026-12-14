/**
 * ============================================================================
 * [ALGORITMA] TAHAP 1 — RULE-BASED FILTERING (Penyaringan Berbasis Aturan)
 * ============================================================================
 * Metode : Rule-Based Filtering, yaitu aturan IF–THEN yang dijalankan berurutan
 *          seperti saringan bertingkat (pipeline).
 * Dipanggil dari: services/recommendationService.js -> runFilteringPipeline()
 *
 * Tujuan:
 *   Membuang resep yang PASTI tidak boleh atau tidak bisa dipilih SEBELUM masuk
 *   ke MILP. Ini disebut "hard constraint". Dengan begitu model MILP menjadi
 *   lebih kecil (variabel lebih sedikit), sehingga solver lebih cepat dan hasilnya
 *   dijamin aman untuk user.
 *
 * Urutan aturan:
 *   1. Peralatan  : IF resep butuh alat yang tidak dimiliki user  THEN buang
 *   2. Pantangan  : IF resep mengandung bahan berstatus AVOID     THEN buang
 *   3. Validitas  : IF resep tanpa bahan / harga kosong / biaya 0 THEN buang
 *   4. Jenis makan: IF meal_type resep tidak diminta (dan bukan ANY) THEN buang
 *
 * Setiap tahap mencatat jumlah resep yang lolos dan alasan penolakan ke
 * filterLog, sehingga user bisa melihat mengapa sebuah resep tidak direkomendasikan.
 * ============================================================================
 *
 * RULE-BASED FILTERING ENGINE
 * Filters candidate recipes before MILP optimization.
 * 
 * Filters applied (in order):
 * 1. Equipment filter (HARD constraint)
 * 2. Forbidden ingredient filter (HARD constraint)
 * 3. Data validity filter (must have ingredients with price/nutrition data)
 * 4. Meal type filter
 */

// [ATURAN 1] Lolos hanya jika SEMUA alat yang dibutuhkan resep
// (tabel recipe_equipment) ada di daftar alat milik user (tabel user_equipment).
function filterByEquipment(recipes, userEquipmentIds) {
    const filtered = [];
    const rejected = [];
    for (const recipe of recipes) {
        const required = recipe.equipment.map(e => e.id);
        const hasAll = required.every(eqId => userEquipmentIds.includes(eqId));
        if (hasAll) {
            filtered.push(recipe);
        } else {
            const missing = required.filter(eqId => !userEquipmentIds.includes(eqId));
            rejected.push({ recipe: recipe.name, reason: `Missing equipment IDs: ${missing.join(',')}` });
        }
    }
    return { filtered, rejected };
}

// [ATURAN 2] Buang resep yang memakai minimal SATU bahan pantangan
// (user_preferences dengan preference_type = 'AVOID'), misalnya karena alergi.
function filterByForbiddenIngredients(recipes, forbiddenIngredientIds) {
    if (!forbiddenIngredientIds.length) return { filtered: recipes, rejected: [] };
    const filtered = [];
    const rejected = [];
    for (const recipe of recipes) {
        const usedIds = recipe.ingredients.map(i => i.ingredient_id);
        const hasForbidden = usedIds.some(id => forbiddenIngredientIds.includes(id));
        if (hasForbidden) {
            const forbidden = usedIds.filter(id => forbiddenIngredientIds.includes(id));
            rejected.push({ recipe: recipe.name, reason: `Contains forbidden ingredient IDs: ${forbidden.join(',')}` });
        } else {
            filtered.push(recipe);
        }
    }
    return { filtered, rejected };
}

// [ATURAN 3] Pastikan data resep lengkap agar bisa dihitung oleh MILP:
//   - punya minimal 1 bahan,
//   - semua bahan punya harga,
//   - total biaya > 0 (kalau 0, batasan anggaran menjadi tidak bermakna).
function filterByDataValidity(recipes) {
    const filtered = [];
    const rejected = [];
    for (const recipe of recipes) {
        // Must have at least one ingredient
        if (!recipe.ingredients || recipe.ingredients.length === 0) {
            rejected.push({ recipe: recipe.name, reason: 'No ingredients defined' });
            continue;
        }

        // Every ingredient must have a price defined
        const hasValidPrice = recipe.ingredients.every(i => i.price !== null && i.price !== undefined);
        if (!hasValidPrice) {
            rejected.push({ recipe: recipe.name, reason: 'Missing price data for one or more ingredients' });
            continue;
        }

        // Total recipe cost must be > 0 (otherwise budget constraint is meaningless)
        const totalCost = recipe.ingredients.reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 0), 0);
        if (totalCost <= 0) {
            rejected.push({ recipe: recipe.name, reason: 'Total recipe cost is zero — ingredient prices likely not set' });
            continue;
        }

        filtered.push(recipe);
    }
    return { filtered, rejected };
}


// [ATURAN 4] Simpan resep yang jenis makannya ada di slot yang diminta
// (mis. BREAKFAST/LUNCH/DINNER) atau bertipe 'ANY' (cocok untuk slot mana saja).
function filterByMealType(recipes, allowedMealTypes) {
    if (!allowedMealTypes || allowedMealTypes.length === 0) return { filtered: recipes, rejected: [] };
    const filtered = [];
    const rejected = [];
    for (const recipe of recipes) {
        if (recipe.meal_type === 'ANY' || allowedMealTypes.includes(recipe.meal_type)) {
            filtered.push(recipe);
        } else {
            rejected.push({ recipe: recipe.name, reason: `Meal type ${recipe.meal_type} not in requested slots` });
        }
    }
    return { filtered, rejected };
}

/**
 * [FUNGSI UTAMA] Jalankan aturan 1→2→3→4 secara berurutan. Output setiap
 * aturan menjadi input aturan berikutnya. Hasil akhirnya adalah daftar
 * "kandidat" yang dikirim ke MILP.
 *
 * Main filtering pipeline
 * @param {Array} allRecipes 
 * @param {Object} context - { userEquipmentIds, forbiddenIngredientIds, mealTypes }
 * @returns {Object} { candidates, filterLog }
 */
function runFilteringPipeline(allRecipes, context) {
    const { userEquipmentIds = [], forbiddenIngredientIds = [], mealTypes = [] } = context;
    const filterLog = [];

    let current = allRecipes;
    filterLog.push({ step: 'ALL_RECIPES', count: current.length });

    const eqResult = filterByEquipment(current, userEquipmentIds);
    current = eqResult.filtered;
    filterLog.push({ step: 'EQUIPMENT_FILTER', count: current.length, rejected: eqResult.rejected });

    const forbiddenResult = filterByForbiddenIngredients(current, forbiddenIngredientIds);
    current = forbiddenResult.filtered;
    filterLog.push({ step: 'FORBIDDEN_INGREDIENT_FILTER', count: current.length, rejected: forbiddenResult.rejected });

    const validityResult = filterByDataValidity(current);
    current = validityResult.filtered;
    filterLog.push({ step: 'DATA_VALIDITY_FILTER', count: current.length, rejected: validityResult.rejected });

    const mealTypeResult = filterByMealType(current, mealTypes);
    current = mealTypeResult.filtered;
    filterLog.push({ step: 'MEAL_TYPE_FILTER', count: current.length, rejected: mealTypeResult.rejected });

    filterLog.push({ step: 'CANDIDATES', count: current.length });

    return { candidates: current, filterLog };
}

module.exports = { runFilteringPipeline };
