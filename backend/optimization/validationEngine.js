/**
 * ============================================================================
 * [ALGORITMA] TAHAP 3 — VALIDASI HASIL OPTIMASI (Post-Optimization Validation)
 * ============================================================================
 * Metode : Constraint checking, yaitu memeriksa ulang jadwal hasil MILP terhadap
 *          setiap aturan. Hasilnya lulus/gagal per aturan.
 * Dipanggil dari: services/recommendationService.js -> validateResult()
 *
 * Mengapa perlu divalidasi lagi?
 *   - Solver bekerja dengan angka desimal, jadi perlu dipastikan hasil akhirnya
 *     benar-benar memenuhi batasan.
 *   - Ada aturan yang TIDAK dimasukkan ke model MILP, yaitu kecukupan nutrisi.
 *     Aturan ini hanya dicek di sini.
 *
 * Hasil:
 *   semua lulus  -> status 'OPTIMAL'
 *   ada yg gagal -> status 'FEASIBLE' (jadwal tetap ditampilkan, disertai catatan)
 *
 * Daftar pemeriksaan:
 *   1. BUDGET                : total biaya ≤ anggaran (toleransi 1%)
 *   2. NUTRITION             : nutrisi berada di rentang target ± 20%
 *   3. FORBIDDEN_INGREDIENTS : tidak ada bahan pantangan
 *   4. REPETITION            : tidak ada resep yang muncul > maxRepeat kali
 *   5. MEALS_FILLED          : semua slot di semua hari terisi
 * ============================================================================
 *
 * VALIDATION ENGINE
 * Validates optimization result against all constraints before accepting.
 */

// [CEK 1] Anggaran. Diberi toleransi 1% untuk pembulatan angka desimal.
function validateBudget(totalCost, budget) {
    const passed = totalCost <= budget * 1.01; // 1% tolerance
    return { constraint: 'BUDGET', passed, detail: `Cost ${totalCost.toFixed(0)} vs Budget ${budget}` };
}

// [CEK 2] Nutrisi. Lulus jika  target × 0.8 ≤ aktual ≤ target × 1.2
// untuk kalori, protein, lemak, dan karbohidrat.
//   target = jumlah target HARIAN semua anggota keluarga (family_members)
//   aktual = jumlah nutrisi per porsi dari SELURUH resep di jadwal (semua hari)
// Catatan: kedua angka ini tidak sebanding (harian vs total beberapa hari),
// sehingga cek ini hampir selalu gagal dan status menjadi 'FEASIBLE'.
function validateNutrition(actual, target, tolerance = 0.20) {
    if (!target || !target.calories) return { constraint: 'NUTRITION', passed: true, detail: 'No nutrition target set' };
    const checks = [];
    for (const key of ['calories', 'protein', 'fat', 'carbs']) {
        const t = target[key] || 0;
        const a = actual[`total_${key}`] || 0;
        if (t === 0) continue;
        const low = t * (1 - tolerance);
        const high = t * (1 + tolerance);
        checks.push({ nutrient: key, actual: a, target: t, min: low, max: high, passed: a >= low && a <= high });
    }
    const allPassed = checks.every(c => c.passed);
    return { constraint: 'NUTRITION', passed: allPassed, detail: checks };
}

// [CEK 3] Pastikan tidak ada bahan pantangan (AVOID) yang lolos ke jadwal.
// Ini lapisan pengaman kedua setelah Rule-Based Filtering.
function validateNoForbiddenIngredients(mealPlan, candidateMap, forbiddenIds, slots) {
    if (!forbiddenIds.length) return { constraint: 'FORBIDDEN_INGREDIENTS', passed: true, detail: 'No forbidden ingredients defined' };
    const violations = [];
    for (const day of mealPlan) {
        for (const slot of slots) {
            const meal = day.meals[slot];
            if (!meal) continue;
            const recipe = candidateMap[meal.recipe_id];
            if (!recipe) continue;
            for (const ing of recipe.ingredients) {
                if (forbiddenIds.includes(ing.ingredient_id)) {
                    violations.push({ recipe: recipe.name, ingredient: ing.ingredient_name });
                }
            }
        }
    }
    return { constraint: 'FORBIDDEN_INGREDIENTS', passed: violations.length === 0, detail: violations };
}

// [CEK 4] Hitung frekuensi tiap resep. Tidak boleh lebih dari maxRepeat.
function validateRepetition(mealPlan, slots, maxRepeat) {
    const counts = {};
    for (const day of mealPlan) {
        for (const slot of slots) {
            const meal = day.meals[slot];
            if (!meal) continue;
            counts[meal.recipe_id] = (counts[meal.recipe_id] || 0) + 1;
        }
    }
    const violations = Object.entries(counts).filter(([, count]) => count > maxRepeat).map(([id, count]) => ({ recipe_id: id, count, max: maxRepeat }));
    return { constraint: 'REPETITION', passed: violations.length === 0, detail: violations };
}

// [CEK 5] Semua (hari, slot) harus berisi satu resep.
function validateAllMealsFilled(mealPlan, slots) {
    const missing = [];
    for (const day of mealPlan) {
        for (const slot of slots) {
            if (!day.meals[slot]) missing.push({ day: day.day, slot });
        }
    }
    return { constraint: 'MEALS_FILLED', passed: missing.length === 0, detail: missing };
}

/**
 * Run all validations
 * @returns {{ isValid, validationResults }}
 */
function validateResult(mealPlan, { totalCost, budget, nutritionActual, nutritionTarget, candidateMap, forbiddenIds, slots, maxRepeat }) {
    const results = [
        validateBudget(totalCost, budget),
        validateNutrition(nutritionActual, nutritionTarget),
        validateNoForbiddenIngredients(mealPlan, candidateMap, forbiddenIds || [], slots),
        validateRepetition(mealPlan, slots, maxRepeat || 999),
        validateAllMealsFilled(mealPlan, slots)
    ];
    const isValid = results.every(r => r.passed);
    return { isValid, validationResults: results };
}

module.exports = { validateResult };
