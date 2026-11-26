const express = require('express');
const feedbackController = require('../controllers/feedbackController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateToken);
router.get('/', feedbackController.getFeedbackSummary);
router.get('/:routeId', feedbackController.getRouteFeedback);
router.post('/', feedbackController.submitFeedback);

module.exports = router;
