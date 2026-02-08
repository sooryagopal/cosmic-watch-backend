const express = require('express');
const router = express.Router();
const summaryController = require('../controllers/summaryController');

// Get summary for a specific asteroid
router.get('/asteroids/:asteroidId', summaryController.getAsteroidSummary);

// Regenerate summary for a specific asteroid
router.post(
  '/asteroids/:asteroidId/regenerate',
  summaryController.regenerateSummary
);

// Get summaries for multiple asteroids
router.post('/batch', summaryController.getBatchSummaries);

// Get summary statistics
router.get('/statistics', summaryController.getSummaryStatistics);

// Batch generate summaries for all asteroids
router.post('/batch-generate', summaryController.batchGenerateSummaries);

// Clear expired caches
router.post('/clear-expired-caches', summaryController.clearExpiredCaches);

module.exports = router;
