const express = require('express');
const router = express.Router();
const preferencesController = require('../controllers/preferencesController');
const authMiddleware = require('../middleware/authMiddleware');

// All preferences routes require authentication
router.use(authMiddleware);

// @route GET /api/preferences
// @desc Get user preferences
router.get('/', preferencesController.getPreferences);

// @route PUT /api/preferences
// @desc Update user preferences
router.put('/', preferencesController.updatePreferences);

// @route PUT /api/preferences/thresholds
// @desc Update alert thresholds
router.put('/thresholds', preferencesController.updateThresholds);

// @route PUT /api/preferences/alerts
// @desc Update alert settings
router.put('/alerts', preferencesController.updateAlertSettings);

module.exports = router;
