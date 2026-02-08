const express = require('express');
const asteroidController = require('../controllers/asteroidController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Import from NASA (instant fetch)
router.post('/import', asteroidController.importFromNASA.bind(asteroidController));

// Seed sample data (quick testing)
router.post('/seed', asteroidController.seedSampleData.bind(asteroidController));

// Check data source status
router.get('/status', asteroidController.getDataStatus.bind(asteroidController));

// Public routes
router.get('/feed', asteroidController.getFeed.bind(asteroidController));
router.get('/all', asteroidController.getAll.bind(asteroidController));
router.get('/risk/:level', asteroidController.getByRiskLevel.bind(asteroidController));
router.get('/:id', asteroidController.getById.bind(asteroidController));

module.exports = router;
