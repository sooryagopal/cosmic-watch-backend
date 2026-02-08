const express = require('express');
const router = express.Router();
const simulationController = require('../controllers/simulationController');

// Get what-if impact scenario
router.get('/what-if/:asteroidId', simulationController.getImpactScenario);

// Calculate impact energy
router.post('/energy-calculation', simulationController.calculateImpactEnergy);

// Calculate crater size
router.post('/crater-size', simulationController.calculateCraterSize);

// Calculate affected area
router.post('/affected-area', simulationController.calculateAffectedArea);

// Get impact probability
router.get(
  '/asteroids/:asteroidId/impact-probability',
  simulationController.getImpactProbability
);

// Get regional effects
router.post('/regional-effects', simulationController.getRegionalEffects);

// Get global effects
router.post('/global-effects', simulationController.getGlobalEffects);

// Get historical comparisons
router.get(
  '/asteroids/:asteroidId/historical-comparisons',
  simulationController.getHistoricalComparisons
);

// Compare multiple scenarios
router.post('/compare', simulationController.compareScenarios);

module.exports = router;
