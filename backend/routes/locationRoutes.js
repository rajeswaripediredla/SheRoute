const express = require('express');
const locationController = require('../controllers/locationController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateToken);
router.get('/status', locationController.getLocationStatus);
router.post('/start', locationController.startSharing);
router.post('/update', locationController.updateLocation);
router.post('/stop', locationController.stopSharing);

module.exports = router;
