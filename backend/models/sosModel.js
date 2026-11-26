const { pool } = require('../config/db');

async function createSosLog({ userId, latitude, longitude, note, notifiedContactsCount, status }) {
  const [result] = await pool.execute(
    'INSERT INTO sos_logs (user_id, latitude, longitude, note, notified_contacts_count, status) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, latitude ?? null, longitude ?? null, note || null, notifiedContactsCount || 0, status || 'simulated_alert']
  );
  const [rows] = await pool.execute(
    'SELECT sos_id, user_id, latitude, longitude, note, notified_contacts_count, status, created_at FROM sos_logs WHERE sos_id = ? LIMIT 1',
    [result.insertId]
  );
  return rows[0] || null;
}

async function getRecentSosLogs(userId, limit = 5) {
  const safeLimit = Math.max(1, Math.min(Number(limit) || 5, 20));
  const [rows] = await pool.execute(
    `SELECT sos_id, user_id, latitude, longitude, note, notified_contacts_count, status, created_at
     FROM sos_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ${safeLimit}`,
    [userId]
  );
  return rows;
}

module.exports = {
  createSosLog,
  getRecentSosLogs,
};
