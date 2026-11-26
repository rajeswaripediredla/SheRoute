const express = require('express');
const emergencyController = require('../controllers/emergencyController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateToken);
router.post('/activate', emergencyController.activateEmergency);
router.get('/history', emergencyController.getEmergencyHistory);

module.exports = router;
