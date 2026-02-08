/**
 * Historical Twin Matching Routes
 * API endpoints for comparing asteroids with historical NEO data
 */

const express = require('express');
const router = express.Router();
const historicalTwinController = require('../controllers/historicalTwinController');

/**
 * @route GET /api/asteroids/:asteroidId/historical-twin
 * @desc Get the best matching historical NEO for comparison with current asteroid
 * @param {string} asteroidId - The asteroid ID to match
 * @returns {Object} - Historical twin data with similarity metrics and reassurance message
 */
router.get('/:asteroidId/historical-twin', historicalTwinController.getHistoricalTwin);

/**
 * @route GET /api/asteroids/:asteroidId/twin-statistics
 * @desc Get statistical twins grouped by characteristic (size, velocity, proximity)
 * @param {string} asteroidId - The asteroid ID to match
 * @returns {Object} - Size twins, velocity twins, proximity twins with safe pass history
 */
router.get('/:asteroidId/twin-statistics', historicalTwinController.getTwinStatistics);

/**
 * @route POST /api/asteroids/compare-with-historical
 * @desc Compare multiple asteroids with historical NEO database
 * @body {Array} asteroids - Array of {name, diameter, velocity, missDistance}
 * @returns {Array} - Comparison results for each asteroid
 */
router.post('/compare-with-historical', historicalTwinController.compareWithHistorical);

/**
 * @route GET /api/asteroids/historical-database/summary
 * @desc Get summary statistics of the historical NEO database
 * @returns {Object} - Database statistics and metadata
 */
router.get('/historical-database/summary', historicalTwinController.getHistoricalDatabaseSummary);

module.exports = router;
