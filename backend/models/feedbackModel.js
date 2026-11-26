const { pool } = require('../config/db');

async function createFeedback({
  userId,
  routeId,
  routeName,
  routeRating,
  experienceSummary,
  brokenStreetlights,
  hasRouteProblem,
  problemDetails,
}) {
  const [result] = await pool.execute(
    `INSERT INTO route_feedback
      (user_id, route_id, route_name, route_rating, experience_summary, broken_streetlights, has_route_problem, problem_details)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      routeId,
      routeName,
      routeRating,
      experienceSummary,
      brokenStreetlights,
      hasRouteProblem ? 1 : 0,
      problemDetails || null,
    ]
  );

  const [rows] = await pool.execute(
    `SELECT rf.feedback_id, rf.route_id, rf.route_name, rf.route_rating, rf.experience_summary,
            rf.broken_streetlights, rf.has_route_problem, rf.problem_details, rf.created_at,
            u.full_name AS author_name
     FROM route_feedback rf
     JOIN users u ON rf.user_id = u.user_id
     WHERE rf.feedback_id = ? LIMIT 1`,
    [result.insertId]
  );
  return rows[0] || null;
}

async function getAggregatedFeedbackByRoutes() {
  const [summaryRows] = await pool.execute(
    `SELECT
       route_id,
       COUNT(*) AS report_count,
       ROUND(AVG(route_rating), 1) AS avg_rating,
       SUM(CASE WHEN broken_streetlights IN ('some', 'many') THEN 1 ELSE 0 END) AS broken_streetlight_reports,
       SUM(CASE WHEN has_route_problem = 1 THEN 1 ELSE 0 END) AS problem_reports
     FROM route_feedback
     GROUP BY route_id`
  );

  const [recentRows] = await pool.execute(
    `SELECT rf.feedback_id, rf.route_id, rf.route_name, rf.route_rating, rf.experience_summary,
            rf.broken_streetlights, rf.has_route_problem, rf.problem_details, rf.created_at
     FROM route_feedback rf
     ORDER BY rf.created_at DESC
     LIMIT 30`
  );

  const byRoute = {};
  summaryRows.forEach((row) => {
    byRoute[row.route_id] = {
      report_count: Number(row.report_count) || 0,
      avg_rating: row.avg_rating !== null ? Number(row.avg_rating) : null,
      broken_streetlight_reports: Number(row.broken_streetlight_reports) || 0,
      problem_reports: Number(row.problem_reports) || 0,
      recent_reports: [],
    };
  });

  recentRows.forEach((row) => {
    if (!byRoute[row.route_id]) {
      byRoute[row.route_id] = {
        report_count: 0,
        avg_rating: null,
        broken_streetlight_reports: 0,
        problem_reports: 0,
        recent_reports: [],
      };
    }
    if (byRoute[row.route_id].recent_reports.length < 3) {
      byRoute[row.route_id].recent_reports.push(row);
    }
  });

  return byRoute;
}

async function getFeedbackByRouteId(routeId, limit = 15) {
  const safeLimit = Math.max(1, Math.min(Number(limit) || 15, 50));
  const [rows] = await pool.execute(
    `SELECT feedback_id, route_id, route_name, route_rating, experience_summary,
            broken_streetlights, has_route_problem, problem_details, created_at
     FROM route_feedback
     WHERE route_id = ?
     ORDER BY created_at DESC
     LIMIT ${safeLimit}`,
    [routeId]
  );
  return rows;
}

module.exports = {
  createFeedback,
  getAggregatedFeedbackByRoutes,
  getFeedbackByRouteId,
};
