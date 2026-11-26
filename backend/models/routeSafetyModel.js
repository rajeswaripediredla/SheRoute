const { pool } = require('../config/db');

async function getAllRouteSafetyProfiles() {
  const [rows] = await pool.execute(
    'SELECT safety_id, route_id, route_name, lighting_information, lighting_score, reported_concerns, concern_summary, nearby_police_stations, nearby_hospitals, public_facilities, data_source_label, updated_at FROM route_safety_data ORDER BY safety_id ASC'
  );
  return rows;
}

async function getRouteSafetyByIds(routeIds) {
  if (!Array.isArray(routeIds) || routeIds.length === 0) {
    return getAllRouteSafetyProfiles();
  }
  const placeholders = routeIds.map(() => '?').join(', ');
  const [rows] = await pool.execute(
    `SELECT safety_id, route_id, route_name, lighting_information, lighting_score, reported_concerns, concern_summary, nearby_police_stations, nearby_hospitals, public_facilities, data_source_label, updated_at
     FROM route_safety_data
     WHERE route_id IN (${placeholders})`,
    routeIds
  );
  return rows;
}

module.exports = {
  getAllRouteSafetyProfiles,
  getRouteSafetyByIds,
};
