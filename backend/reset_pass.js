const mysql = require('mysql2/promise');

async function resetPassword() {
  const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'household_meal_planner'
  });
  
  try {
    const hash = '$2b$10$JVqvadPWekwqOBxbtiw.Uu8obAmcg7X1SNn6rtZFOm2fxuqLlWNa2';
    const [result] = await pool.query(
      'UPDATE users SET password = ? WHERE email = ?',
      [hash, 'azzikrra15@gmail.com']
    );
    console.log('Password reset berhasil. Rows updated:', result.affectedRows);
    
    const [rows] = await pool.query('SELECT id, name, email FROM users WHERE email = ?', ['azzikrra15@gmail.com']);
    if (rows.length > 0) {
      console.log('User confirmed:', rows[0]);
      console.log('Password baru: mealplanner123');
    }
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    await pool.end();
    process.exit(1);
  }
}

resetPassword();
