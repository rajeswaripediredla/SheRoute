const feedbackModel = require('../models/feedbackModel');

const ALLOWED_LIGHT_STATES = ['none', 'some', 'many'];

async function submitFeedback(req, res, next) {
  try {
    const routeId = String(req.body.route_id || '').trim();
    const routeName = String(req.body.route_name || '').trim();
    const routeRating = Number(req.body.route_rating);
    const experienceSummary = String(req.body.experience_summary || '').trim();
    const brokenStreetlights = ALLOWED_LIGHT_STATES.includes(req.body.broken_streetlights)
      ? req.body.broken_streetlights
      : 'none';
    const hasRouteProblem = Boolean(req.body.has_route_problem);
    const problemDetails = String(req.body.problem_details || '').trim().slice(0, 250);

    if (!routeId || !routeName) {
      return res.status(400).json({ success: false, message: 'Route ID and route name are required.' });
    }
    if (!Number.isInteger(routeRating) || routeRating < 1 || routeRating > 5) {
      return res.status(400).json({ success: false, message: 'Route rating must be between 1 and 5.' });
    }
    if (!experienceSummary || experienceSummary.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Please share a brief description of your experience on this route.',
      });
    }
    if (hasRouteProblem && !problemDetails) {
      return res.status(400).json({
        success: false,
        message: 'Please describe the problem you noticed on this route.',
      });
    }

    const created = await feedbackModel.createFeedback({
      userId: req.user.user_id,
      routeId,
      routeName,
      routeRating,
      experienceSummary: experienceSummary.slice(0, 250),
      brokenStreetlights,
      hasRouteProblem,
      problemDetails,
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your route feedback has been saved to help future travelers.',
      feedback: created,
    });
  } catch (err) {
    return next(err);
  }
}

async function getFeedbackSummary(req, res, next) {
  try {
    const summaryByRoute = await feedbackModel.getAggregatedFeedbackByRoutes();
    return res.json({
      success: true,
      feedback_by_route: summaryByRoute,
    });
  } catch (err) {
    return next(err);
  }
}

async function getRouteFeedback(req, res, next) {
  try {
    const routeId = String(req.params.routeId || '').trim();
    if (!routeId) {
      return res.status(400).json({ success: false, message: 'Route ID is required.' });
    }
    const reports = await feedbackModel.getFeedbackByRouteId(routeId);
    return res.json({
      success: true,
      route_id: routeId,
      reports,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  submitFeedback,
  getFeedbackSummary,
  getRouteFeedback,
};
