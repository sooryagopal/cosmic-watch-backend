const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');

// All dashboard routes require authentication
router.use(authMiddleware);

// @route GET /api/dashboard/summary
// @desc Get global dashboard summary
router.get('/summary', dashboardController.getGlobalSummary);

// @route GET /api/dashboard/user
// @desc Get personalized user dashboard
router.get('/user', dashboardController.getUserDashboard);

// @route GET /api/dashboard/risk-distribution
// @desc Get risk distribution across asteroids
router.get('/risk-distribution', dashboardController.getRiskDistribution);

// @route GET /api/dashboard/top-risky
// @desc Get top riskiest asteroids
router.get('/top-risky', dashboardController.getTopRisky);

// @route GET /api/dashboard/upcoming-approaches
// @desc Get upcoming close approaches
router.get('/upcoming-approaches', dashboardController.getUpcomingApproaches);

// @route GET /api/dashboard/stats
// @desc Get detailed dashboard statistics
router.get('/stats', dashboardController.getStats);

module.exports = router;
