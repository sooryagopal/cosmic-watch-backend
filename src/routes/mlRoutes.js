/**
 * ML Routes
 * Endpoints for model training and risk predictions
 */

const express = require('express');
const mlController = require('../controllers/mlController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * POST /ml/train
 * Train the ML model on historical asteroid data
 * Admin only
 */
router.post('/train', authMiddleware, mlController.trainModel);

/**
 * POST /ml/predict/:asteroidId
 * Predict risk for a specific asteroid
 */
router.post('/predict/:asteroidId', authMiddleware, mlController.predictRisk);

/**
 * POST /ml/predict-batch
 * Predict risks for multiple asteroids
 */
router.post('/predict-batch', authMiddleware, mlController.predictBatch);

/**
 * GET /ml/model-info
 * Get information about the trained model
 */
router.get('/model-info', authMiddleware, mlController.getModelInfo);

/**
 * GET /ml/explanation
 * Get ML model explanation
 */
router.get('/explanation', mlController.getExplanation);

module.exports = router;
