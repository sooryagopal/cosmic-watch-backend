const express = require('express');
const router = express.Router();
const gamificationController = require('../controllers/gamificationController');

// Get labels for a specific asteroid
router.get('/asteroids/:asteroidId/labels', gamificationController.getAsteroidLabels);

// Regenerate labels for a specific asteroid
router.post(
  '/asteroids/:asteroidId/regenerate-labels',
  gamificationController.regenerateLabels
);

// Batch regenerate labels for all asteroids
router.post(
  '/batch-regenerate-labels',
  gamificationController.batchRegenerateLabels
);

// Get all unique labels
router.get('/labels', gamificationController.getAllLabels);

// Get asteroids with a specific label
router.get('/labels/:label', gamificationController.getAsteroidsByLabel);

// Get label statistics
router.get('/statistics', gamificationController.getLabelStatistics);

module.exports = router;
