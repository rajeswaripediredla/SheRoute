const { pool } = require('../config/db');

async function createJourney({ userId, startLocation, destination, distance, estimatedTime, selectedRoute }) {
  const [result] = await pool.execute(
    'INSERT INTO journeys (user_id, start_location, destination, distance, estimated_time, selected_route) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, startLocation, destination, distance, estimatedTime, selectedRoute]
  );
  const [rows] = await pool.execute(
    'SELECT journey_id, user_id, start_location, destination, distance, estimated_time, selected_route, created_at FROM journeys WHERE journey_id = ? LIMIT 1',
    [result.insertId]
  );
  return rows[0] || null;
}

async function getRecentJourneysByUser(userId, limit = 15) {
  const safeLimit = Math.max(1, Math.min(Number(limit) || 15, 50));
  const [rows] = await pool.execute(
    `SELECT journey_id, user_id, start_location, destination, distance, estimated_time, selected_route, created_at
     FROM journeys
     WHERE user_id = ?
     ORDER BY created_at DESC, journey_id DESC
     LIMIT ${safeLimit}`,
    [userId]
  );
  return rows;
}

module.exports = {
  createJourney,
  getRecentJourneysByUser,
};
