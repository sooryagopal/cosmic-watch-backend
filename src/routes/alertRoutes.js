const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');
const authMiddleware = require('../middleware/authMiddleware');

// All alert routes require authentication
router.use(authMiddleware);

// @route GET /api/alerts
// @desc Get user's alerts
router.get('/', alertController.getUserAlerts);

// @route POST /api/alerts/:id/read
// @desc Mark alert as read
router.post('/:id/read', alertController.markAsRead);

// @route POST /api/alerts/:id/dismiss
// @desc Dismiss an alert
router.post('/:id/dismiss', alertController.dismissAlert);

// @route GET /api/alerts/stats
// @desc Get alert statistics
router.get('/stats', alertController.getAlertStats);

// @route POST /api/alerts/clear-read
// @desc Clear all read alerts
router.post('/clear-read', alertController.clearReadAlerts);

module.exports = router;
