const db = require('../database/connection');

/**
 * ============================================================================
 * [METODE] PERHITUNGAN TARGET GIZI HARIAN ANGGOTA KELUARGA
 * ============================================================================
 * Metode : Persamaan Mifflin-St Jeor (BMR) × Faktor Aktivitas (TDEE).
 *          (Catatan: dokumen SRS menyebut Harris-Benedict, tetapi rumus yang
 *          dipakai di kode ini adalah Mifflin-St Jeor.)
 * Dipakai: saat anggota keluarga ditambah atau diedit (fungsi create/update di bawah).
 * Hasilnya disimpan di family_members.daily_*_target, lalu dijumlahkan untuk
 * seluruh keluarga oleh recommendationService sebagai target nutrisi.
 *
 * Langkah:
 *   1. BMR (energi minimum saat istirahat, kkal):
 *        Pria   : 10×berat(kg) + 6.25×tinggi(cm) − 5×usia + 5
 *        Wanita : 10×berat(kg) + 6.25×tinggi(cm) − 5×usia − 161
 *   2. TDEE (kebutuhan kalori harian) = BMR × faktor aktivitas
 *        SEDENTARY 1.2 | LIGHTLY 1.375 | MODERATELY 1.55 | VERY 1.725 | EXTRA 1.9
 *   3. Makronutrien:
 *        Protein = 0.8 g × berat badan
 *        Lemak   = 25% kalori ÷ 9 kkal/g
 *        Karbo   = 55% kalori ÷ 4 kkal/g
 *
 * Contoh: pria 28 th, 70 kg, 172 cm, MODERATELY_ACTIVE
 *   BMR  = 700 + 1075 − 140 + 5 = 1640 kkal
 *   TDEE = 1640 × 1.55 ≈ 2542 kkal/hari
 * ============================================================================
 */
// Helper: calculate BMR + TDEE using Mifflin-St Jeor
function calculateDailyNeeds(member) {
    const { age, gender, weight, height, activity_level } = member;
    let bmr;
    // [LANGKAH 1] BMR menurut jenis kelamin
    if (gender === 'MALE') {
        bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
        bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }
    const activityFactors = {
        SEDENTARY: 1.2,
        LIGHTLY_ACTIVE: 1.375,
        MODERATELY_ACTIVE: 1.55,
        VERY_ACTIVE: 1.725,
        EXTRA_ACTIVE: 1.9
    };
    // [LANGKAH 2] TDEE = BMR × faktor aktivitas (default MODERATELY = 1.55)
    const calories = bmr * (activityFactors[activity_level] || 1.55);
    // [LANGKAH 3] Pembagian makronutrien
    const protein = weight * 0.8; // g
    const fat = (calories * 0.25) / 9; // g
    const carbs = (calories * 0.55) / 4; // g
    return {
        daily_calories_target: Math.round(calories),
        daily_protein_target: Math.round(protein * 10) / 10,
        daily_fat_target: Math.round(fat * 10) / 10,
        daily_carbs_target: Math.round(carbs * 10) / 10
    };
}

const getAll = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM family_members WHERE user_id = ? ORDER BY id', [req.user.id]);
        res.json({ success: true, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const create = async (req, res) => {
    const { name, age, gender, weight, height, activity_level } = req.body;
    if (!name || !age || !gender || !weight || !height)
        return res.status(400).json({ success: false, message: 'All fields required' });
    try {
        const needs = calculateDailyNeeds({ age, gender, weight, height, activity_level: activity_level || 'MODERATELY_ACTIVE' });
        const [result] = await db.query(
            `INSERT INTO family_members (user_id, name, age, gender, weight, height, activity_level,
             daily_calories_target, daily_protein_target, daily_fat_target, daily_carbs_target)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [req.user.id, name, age, gender, weight, height, activity_level || 'MODERATELY_ACTIVE',
             needs.daily_calories_target, needs.daily_protein_target, needs.daily_fat_target, needs.daily_carbs_target]
        );
        res.status(201).json({ success: true, data: { id: result.insertId, ...needs } });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const update = async (req, res) => {
    const { id } = req.params;
    const { name, age, gender, weight, height, activity_level } = req.body;
    try {
        const [check] = await db.query('SELECT id FROM family_members WHERE id = ? AND user_id = ?', [id, req.user.id]);
        if (check.length === 0) return res.status(404).json({ success: false, message: 'Not found' });
        const needs = calculateDailyNeeds({ age, gender, weight, height, activity_level: activity_level || 'MODERATELY_ACTIVE' });
        await db.query(
            `UPDATE family_members SET name=?, age=?, gender=?, weight=?, height=?, activity_level=?,
             daily_calories_target=?, daily_protein_target=?, daily_fat_target=?, daily_carbs_target=? WHERE id=?`,
            [name, age, gender, weight, height, activity_level || 'MODERATELY_ACTIVE',
             needs.daily_calories_target, needs.daily_protein_target, needs.daily_fat_target, needs.daily_carbs_target, id]
        );
        res.json({ success: true, message: 'Updated', data: needs });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const remove = async (req, res) => {
    const { id } = req.params;
    try {
        const [check] = await db.query('SELECT id FROM family_members WHERE id = ? AND user_id = ?', [id, req.user.id]);
        if (check.length === 0) return res.status(404).json({ success: false, message: 'Not found' });
        await db.query('DELETE FROM family_members WHERE id = ?', [id]);
        res.json({ success: true, message: 'Deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = { getAll, create, update, remove };
