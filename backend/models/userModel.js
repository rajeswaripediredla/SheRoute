const { pool } = require('../config/db');

async function findByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT user_id, full_name, email, phone, password, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

async function findById(userId) {
  const [rows] = await pool.execute(
    'SELECT user_id, full_name, email, phone, created_at FROM users WHERE user_id = ? LIMIT 1',
    [userId]
  );
  return rows[0] || null;
}

async function createUser({ fullName, email, phone, passwordHash }) {
  const [result] = await pool.execute(
    'INSERT INTO users (full_name, email, phone, password) VALUES (?, ?, ?, ?)',
    [fullName, email, phone, passwordHash]
  );
  return findById(result.insertId);
}

module.exports = {
  findByEmail,
  findById,
  createUser,
};
