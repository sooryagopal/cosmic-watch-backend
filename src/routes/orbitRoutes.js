const express = require('express');
const router = express.Router();
const orbitController = require('../controllers/orbitController');
const authMiddleware = require('../middleware/authMiddleware');

// All orbit routes require authentication
router.use(authMiddleware);

// @route GET /api/orbits/:asteroidId
// @desc Get orbital data for visualization
router.get('/:asteroidId', orbitController.getOrbitData);

// @route GET /api/orbits/:asteroidId/visualization
// @desc Get 3D visualization data
router.get('/:asteroidId/visualization', orbitController.getVisualizationData);

// @route GET /api/orbits/:asteroidId/risk-profile
// @desc Get detailed risk profile
router.get('/:asteroidId/risk-profile', orbitController.getRiskProfile);

module.exports = router;
