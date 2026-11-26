const express = require('express');
const routeController = require('../controllers/routeController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateToken);
router.post('/search', routeController.searchRoutes);
router.post('/select', routeController.selectRoute);
router.get('/history', routeController.getRouteHistory);
router.post('/compare', routeController.compareRoutes);

module.exports = router;
