/**
 * ============================================================================
 * [ALGORITMA UTAMA] TAHAP 2 — OPTIMASI MENU DENGAN MILP
 * ============================================================================
 * Metode : Mixed Integer Linear Programming (MILP), lebih tepatnya
 *          Binary Integer Programming karena semua variabel bernilai 0 atau 1.
 * Library: javascript-lp-solver (Simplex + Branch and Bound untuk bilangan bulat).
 * Dipanggil dari: services/recommendationService.js -> runMILPOptimization()
 *
 * Ide dasarnya:
 *   Menyusun jadwal makan = memilih 1 resep untuk setiap (hari, slot makan).
 *   Setiap kemungkinan "resep r di hari d slot s" dijadikan satu variabel
 *   keputusan x_r_d_s. Solver lalu mencari kombinasi 0/1 yang memenuhi semua
 *   batasan (constraint) dan membuat nilai fungsi tujuan paling kecil.
 *
 * Contoh ukuran model: 20 resep × 7 hari × 3 slot = 420 variabel biner.
 *
 * Alur di file ini:
 *   buildAndSolve()            -> bangun model matematis lalu panggil solver
 *   extractMealPlan()          -> ubah hasil x_r_d_s = 1 menjadi jadwal per hari
 *   calculateNutritionTotals() -> jumlahkan nutrisi seluruh jadwal
 *   calculateTotalCost()       -> jumlahkan biaya seluruh jadwal
 *   generateShoppingList()     -> daftar belanja = kebutuhan bahan − stok dapur
 *   runMILPOptimization()      -> fungsi utama yang menjalankan semua langkah di atas
 * ============================================================================
 *
 * MILP OPTIMIZATION ENGINE
 *
 * Implements Mixed Integer Linear Programming using 'javascript-lp-solver'.
 *
 * Decision Variables: x[recipe][day][slot] ∈ {0,1}
 *   - 1 if recipe r is selected for day d, meal slot m
 *   - 0 otherwise
 *
 * Constraints:
 *   1. Meal slot constraint: Σ_r x[r][d][m] = 1 (exactly 1 recipe per slot per day)
 *   2. Budget constraint:    Total cost ≤ budget
 *   3. Repetition constraint: Σ_{d,m} x[r][d][m] ≤ maxRepeat
 *   4. Meal type constraint: recipe can only be placed in compatible slot
 *
 * Objective (minimize):
 *   F = w_cost * (cost / maxPossibleCost) - w_pref * preferenceScore
 *   (cost is normalized to [0,1] so weights are meaningful)
 */

const solver = require('javascript-lp-solver');

/**
 * Build and solve the MILP model.
 *
 * @param {Array}  candidates  - Filtered candidate recipes (each has .ingredients, .meal_type, etc.)
 * @param {Object} planConfig  - { days, slots, budget, stockMap, favoriteIds, maxRepeat, weights }
 * @returns {Object} { status, result, recipeData, varNames } | { status, error }
 */
function buildAndSolve(candidates, planConfig) {
    const {
        days,
        slots,          // e.g. ['BREAKFAST', 'LUNCH', 'DINNER']
        budget,
        stockMap = {},  // { ingredient_id: quantity_in_stock }
        favoriteIds = [],
        maxRepeat = 3,
        weights = { cost: 0.4, nutrition: 0.4, repetition: 0.1, preference: 0.1 }
    } = planConfig;

    const numDays  = days;
    const numSlots = slots.length;

    if (candidates.length === 0) {
        return { status: 'INFEASIBLE', error: 'No candidate recipes available after filtering' };
    }

    // ── Pre-calculate per-recipe cost and preference score ──────────────────
    // [LANGKAH 1] Hitung parameter (koefisien) tiap resep sebelum model dibangun:
    //   cost_r       = Σ (harga bahan per satuan × jumlah bahan di resep)
    //   preference_r = 1 jika resep memakai minimal satu bahan FAVORIT user, selain itu 0
    // Nilai nutrisi diambil dari kolom total_* tabel recipes (nilai per porsi).
    const recipeData = candidates.map(r => {
        let cost = 0;
        for (const ing of (r.ingredients || [])) {
            cost += (ing.price || 0) * (ing.quantity || 0);
        }
        const usesFavorite = (r.ingredients || []).some(ing =>
            favoriteIds.includes(ing.ingredient_id)
        );
        return {
            id:              r.id,
            name:            r.name,
            meal_type:       r.meal_type,
            calories:        r.total_calories || 0,
            protein:         r.total_protein  || 0,
            fat:             r.total_fat      || 0,
            carbs:           r.total_carbs    || 0,
            cost,
            preferenceScore: usesFavorite ? 1 : 0
        };
    });

    // Normalize cost to [0,1] so the objective weights are meaningful
    // [NORMALISASI] Biaya dibagi biaya resep termahal sehingga nilainya 0..1.
    // Tujuannya agar biaya (rupiah) dan preferensi (0/1) bisa dijumlahkan
    // dengan bobot yang adil di fungsi tujuan.
    const maxCost = Math.max(...recipeData.map(r => r.cost), 1);

    // ── Build variable names: x_r_d_s ───────────────────────────────────────
    // [LANGKAH 2] Buat VARIABEL KEPUTUSAN x_r_d_s ∈ {0,1}
    //   r = indeks resep kandidat, d = indeks hari, s = indeks slot makan.
    //   ints[varName] = 1 artinya variabel wajib bilangan bulat; karena
    //   dibatasi oleh constraint slot (= 1), nilainya pasti 0 atau 1 (biner).
    const varNames   = [];
    const ints       = {};
    const vars       = {};
    const constraints = {};

    for (let r = 0; r < candidates.length; r++) {
        for (let d = 0; d < numDays; d++) {
            for (let s = 0; s < numSlots; s++) {
                const varName = `x_${r}_${d}_${s}`;
                varNames.push({ varName, r, d, s });
                ints[varName]  = 1;
                vars[varName]  = {};
            }
        }
    }

    // ── Objective coefficients ───────────────────────────────────────────────
    // Minimize: w_cost*(normalised_cost) - w_pref*(preferenceScore)
    // [LANGKAH 3] FUNGSI TUJUAN (diminimalkan):
    //   Z = Σ_r Σ_d Σ_s  x_r_d_s × ( w_cost × cost_r / maxCost − w_pref × preference_r )
    //   - Suku biaya (+) : resep murah membuat Z kecil -> lebih dipilih.
    //   - Suku preferensi (−): resep berbahan favorit mengurangi Z -> lebih dipilih.
    //   Bobot default: w_cost = 0.4, w_pref = 0.1 (diatur di recommendationService).
    //   Catatan: bobot 'nutrition' dan 'repetition' ikut dikirim tetapi TIDAK
    //   dipakai di fungsi tujuan; pengulangan dibatasi lewat constraint no. 3.
    const objective = {};
    for (const { varName, r } of varNames) {
        const rd = recipeData[r];
        objective[varName] =
            (weights.cost        || 0.4) * (rd.cost / maxCost) -
            (weights.preference  || 0.1) * rd.preferenceScore;
    }

    // ── CONSTRAINTS ─────────────────────────────────────────────────────────
    // [LANGKAH 4] BATASAN (CONSTRAINT) MODEL

    // 1. Exactly 1 recipe per day per slot
    // [C1] Untuk setiap hari d dan slot s:  Σ_r x_r_d_s = 1
    //      -> setiap slot makan terisi tepat SATU resep (tidak kosong, tidak dobel).
    for (let d = 0; d < numDays; d++) {
        for (let s = 0; s < numSlots; s++) {
            const cName = `slot_d${d}_s${s}`;
            constraints[cName] = { equal: 1 };
            for (let r = 0; r < candidates.length; r++) {
                vars[`x_${r}_${d}_${s}`][cName] = 1;
            }
        }
    }

    // 2. Budget: total cost ≤ budget
    // [C2] Σ_r Σ_d Σ_s  cost_r × x_r_d_s ≤ budget
    //      -> total biaya seluruh jadwal tidak boleh melebihi anggaran user.
    const budgetCName = 'budget_total';
    constraints[budgetCName] = { max: budget };
    for (const { varName, r } of varNames) {
        vars[varName][budgetCName] = recipeData[r].cost;
    }

    // 3. Repetition: each recipe appears at most maxRepeat times
    // [C3] Untuk setiap resep r:  Σ_d Σ_s x_r_d_s ≤ maxRepeat (default 3)
    //      -> menjaga variasi menu agar satu resep tidak muncul terus-menerus.
    for (let r = 0; r < candidates.length; r++) {
        const cName = `repeat_r${r}`;
        constraints[cName] = { max: maxRepeat };
        for (let d = 0; d < numDays; d++) {
            for (let s = 0; s < numSlots; s++) {
                vars[`x_${r}_${d}_${s}`][cName] = 1;
            }
        }
    }

    // 4. Meal-type: force incompatible slot assignments to 0
    // [C4] Jika jenis makan resep (mis. BREAKFAST) tidak sama dengan slot
    //      (mis. DINNER), maka x_r_d_s ≤ 0, artinya resep itu dilarang di slot tersebut.
    //      Resep bertipe 'ANY' boleh ditempatkan di slot mana saja.
    const slotTypeMap = {};
    slots.forEach((slot, idx) => { slotTypeMap[idx] = slot; });

    for (let r = 0; r < candidates.length; r++) {
        const mealType = candidates[r].meal_type;
        if (mealType && mealType !== 'ANY') {
            for (let d = 0; d < numDays; d++) {
                for (let s = 0; s < numSlots; s++) {
                    if (slotTypeMap[s] !== mealType) {
                        const cName = `mealtype_r${r}_d${d}_s${s}`;
                        constraints[cName] = { max: 0 };
                        vars[`x_${r}_${d}_${s}`][cName] = 1;
                    }
                }
            }
        }
    }

    // ── Build model ──────────────────────────────────────────────────────────
    // [LANGKAH 5] Susun model dalam format javascript-lp-solver:
    //   optimize/opType -> minimalkan atribut 'objective'
    //   constraints     -> daftar batasan C1–C4 di atas
    //   variables       -> tiap x_r_d_s beserta koefisiennya di setiap constraint
    //   ints            -> penanda variabel bilangan bulat (bagian "Integer" dari MILP)
    const model = {
        optimize:    'objective',
        opType:      'min',
        constraints,
        variables:   {},
        ints
    };

    for (const { varName } of varNames) {
        model.variables[varName] = {
            objective: objective[varName] || 0,
            ...vars[varName]
        };
    }

    // ── Solve ────────────────────────────────────────────────────────────────
    // [LANGKAH 6] Jalankan solver. Prosesnya: relaksasi LP diselesaikan dengan
    // metode Simplex, lalu Branch and Bound memaksa variabel menjadi bilangan bulat.
    // result.feasible = false berarti tidak ada kombinasi yang memenuhi semua
    // batasan (misalnya anggaran terlalu kecil) -> status INFEASIBLE.
    try {
        const result = solver.Solve(model);
        return {
            status: result.feasible ? 'OPTIMAL' : 'INFEASIBLE',
            result,
            recipeData,
            varNames
        };
    } catch (err) {
        return { status: 'ERROR', error: err.message };
    }
}

/**
 * Extract the structured meal plan from solver result.
 *
 * [LANGKAH 7] Membaca hasil solver: setiap variabel x_r_d_s yang bernilai 1
 * diterjemahkan menjadi "hari ke-(d+1), slot s = resep r".
 * Hasilnya array: [{ day: 1, meals: { BREAKFAST: {...}, LUNCH: {...}, ... } }, ...]
 */
function extractMealPlan(solverResult, candidates, days, slots) {
    const { result, recipeData, varNames } = solverResult;

    const plan = [];
    for (let d = 0; d < days; d++) {
        const dayPlan = { day: d + 1, meals: {} };
        for (const slot of slots) dayPlan.meals[slot] = null;
        plan.push(dayPlan);
    }

    for (const { varName, r, d, s } of varNames) {
        const val = result[varName];
        if (val && Math.round(val) === 1) {
            const slot = slots[s];
            plan[d].meals[slot] = {
                recipe_id:   candidates[r].id,
                recipe_name: candidates[r].name,
                calories:    recipeData[r].calories,
                protein:     recipeData[r].protein,
                fat:         recipeData[r].fat,
                carbs:       recipeData[r].carbs,
                cost:        recipeData[r].cost
            };
        }
    }

    return plan;
}

/**
 * Sum nutrition across all meals in the plan.
 */
function calculateNutritionTotals(mealPlan, slots) {
    let cal = 0, pro = 0, fat = 0, carbs = 0;
    for (const day of mealPlan) {
        for (const slot of slots) {
            const meal = day.meals[slot];
            if (meal) {
                cal   += meal.calories || 0;
                pro   += meal.protein  || 0;
                fat   += meal.fat      || 0;
                carbs += meal.carbs    || 0;
            }
        }
    }
    return { total_calories: cal, total_protein: pro, total_fat: fat, total_carbs: carbs };
}

/**
 * Sum cost across all meals in the plan.
 */
function calculateTotalCost(mealPlan, slots) {
    let total = 0;
    for (const day of mealPlan) {
        for (const slot of slots) {
            const meal = day.meals[slot];
            if (meal) total += meal.cost || 0;
        }
    }
    return total;
}

/**
 * [LANGKAH 8] DAFTAR BELANJA OTOMATIS
 * Rumus per bahan:  beli = max(0, total_kebutuhan − stok_dapur)
 *                   estimasi_biaya = beli × harga_per_satuan
 * Bahan yang stoknya sudah cukup (beli = 0) tidak dimasukkan ke daftar.
 *
 * Generate a shopping list by comparing total ingredient requirements
 * against current inventory stock.
 *
 * Rules:
 *  - to_buy = max(0, total_needed - stock)   → never negative
 *  - Stock is not double-counted across days
 *  - Items with to_buy === 0 are excluded from the list
 *
 * @param {Array}  mealPlan      - Output of extractMealPlan
 * @param {Object} candidateMap  - { recipe_id: recipe }
 * @param {Array}  slots         - ['BREAKFAST',...]
 * @param {Object} stockMap      - { ingredient_id: quantity_in_stock }
 */
function generateShoppingList(mealPlan, candidateMap, slots, stockMap) {
    // Step 1: Aggregate total ingredient needs across all days/slots
    const ingredientNeeds = {}; // { ingredient_id: { total_needed, ...details } }

    for (const day of mealPlan) {
        for (const slot of slots) {
            const meal = day.meals[slot];
            if (!meal) continue;
            const recipe = candidateMap[meal.recipe_id];
            if (!recipe) continue;

            for (const ing of (recipe.ingredients || [])) {
                if (!ingredientNeeds[ing.ingredient_id]) {
                    ingredientNeeds[ing.ingredient_id] = {
                        ingredient_id:   ing.ingredient_id,
                        ingredient_name: ing.ingredient_name || 'Unknown',
                        unit:            ing.unit || '',
                        price:           ing.price || 0,
                        total_needed:    0,
                        stock:           Math.max(0, stockMap[ing.ingredient_id] || 0)
                    };
                }
                ingredientNeeds[ing.ingredient_id].total_needed += (ing.quantity || 0);
            }
        }
    }

    // Step 2: Calculate how much needs to be purchased
    const shoppingList = [];
    for (const data of Object.values(ingredientNeeds)) {
        const toBuy         = Math.max(0, data.total_needed - data.stock);
        const estimatedCost = toBuy * data.price;
        if (toBuy > 0) {
            shoppingList.push({
                ...data,
                to_buy:         toBuy,
                estimated_cost: estimatedCost,
                status:         'PENDING'
            });
        }
    }

    // Sort by estimated cost descending (most expensive items first)
    shoppingList.sort((a, b) => b.estimated_cost - a.estimated_cost);

    return shoppingList;
}

/**
 * [FUNGSI UTAMA FILE INI] Menjalankan langkah 1–8 secara berurutan dan
 * mengembalikan: status, jadwal menu, total nutrisi, total biaya, daftar belanja.
 *
 * Main entry point — run the full MILP optimization pipeline.
 *
 * @param {Array}  candidates  - Pre-filtered recipe candidates
 * @param {Object} planConfig  - Full plan configuration
 * @returns {Object} Structured result with status, mealPlan, nutrition, totalCost, shoppingList
 */
function runMILPOptimization(candidates, planConfig) {
    const startTime = Date.now();

    const solverResult = buildAndSolve(candidates, planConfig);

    if (solverResult.status === 'INFEASIBLE' || solverResult.status === 'ERROR') {
        return {
            status:         solverResult.status,
            error:          solverResult.error || 'No feasible solution found',
            processingTime: Date.now() - startTime
        };
    }

    const { days, slots, stockMap = {} } = planConfig;

    // Extract structured meal plan
    const mealPlan = extractMealPlan(solverResult, candidates, days, slots);

    // Aggregate nutrition and cost
    const nutrition  = calculateNutritionTotals(mealPlan, slots);
    const totalCost  = calculateTotalCost(mealPlan, slots);

    // Build a lookup map for shopping list generation
    const candidateMap = {};
    for (const r of candidates) candidateMap[r.id] = r;

    // Generate shopping list
    const shoppingList = generateShoppingList(mealPlan, candidateMap, slots, stockMap);

    return {
        status:         'OPTIMAL',
        objectiveValue: solverResult.result.result,
        mealPlan,
        nutrition,
        totalCost,
        shoppingList,
        processingTime: Date.now() - startTime
    };
}

module.exports = { runMILPOptimization, generateShoppingList };
