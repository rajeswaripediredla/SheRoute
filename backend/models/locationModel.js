const { pool } = require('../config/db');

async function getLatestSessionByUser(userId) {
  const [rows] = await pool.execute(
    'SELECT sharing_id, user_id, latitude, longitude, sharing_status, shared_with_contacts, started_at, updated_at FROM location_sharing WHERE user_id = ? ORDER BY sharing_id DESC LIMIT 1',
    [userId]
  );
  return rows[0] || null;
}

async function startSharing({ userId, latitude, longitude, sharedWithContacts }) {
  // Stop any previously active sessions cleanly before creating a new active session
  await pool.execute(
    "UPDATE location_sharing SET sharing_status = 'stopped' WHERE user_id = ? AND sharing_status = 'active'",
    [userId]
  );

  const contactsJson = JSON.stringify(Array.isArray(sharedWithContacts) ? sharedWithContacts : []);
  const [result] = await pool.execute(
    "INSERT INTO location_sharing (user_id, latitude, longitude, sharing_status, shared_with_contacts) VALUES (?, ?, ?, 'active', ?)",
    [userId, latitude, longitude, contactsJson]
  );
  return getLatestSessionByUser(userId);
}

async function updateLocation({ userId, latitude, longitude }) {
  const [rows] = await pool.execute(
    "SELECT sharing_id FROM location_sharing WHERE user_id = ? AND sharing_status = 'active' ORDER BY sharing_id DESC LIMIT 1",
    [userId]
  );

  if (rows.length === 0) {
    return null;
  }

  await pool.execute(
    'UPDATE location_sharing SET latitude = ?, longitude = ? WHERE sharing_id = ?',
    [latitude, longitude, rows[0].sharing_id]
  );
  return getLatestSessionByUser(userId);
}

async function stopSharing(userId) {
  await pool.execute(
    "UPDATE location_sharing SET sharing_status = 'stopped' WHERE user_id = ? AND sharing_status = 'active'",
    [userId]
  );
  return getLatestSessionByUser(userId);
}

module.exports = {
  getLatestSessionByUser,
  startSharing,
  updateLocation,
  stopSharing,
};
