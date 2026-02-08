/**
 * ML Controller
 * Handles model training and predictions for risk analysis
 */

const Asteroid = require('../models/Asteroid');
const mlService = require('../services/mlService');

/**
 * POST /ml/train
 * Train the ML model on historical asteroid data
 */
exports.trainModel = async (req, res) => {
  try {
    // Fetch all asteroids from database
    const asteroids = await Asteroid.find({}).lean();

    if (asteroids.length === 0) {
      return res.status(400).json({
        error: 'No asteroid data available for training',
        message: 'Please import asteroids from NASA first'
      });
    }

    // Transform data for training
    const trainingData = asteroids.map(ast => ({
      estimatedDiameterMax: ast.estimatedDiameterMax || 0,
      missDistance: ast.missDistanceKm || Number.MAX_SAFE_INTEGER,
      relativeVelocity: ast.relativeVelocityKms || 0,
      isPotentiallyHazardous: ast.isPotentiallyHazardous || false,
      closeApproachDate: ast.closeApproachDate || new Date()
    }));

    // Train model
    const trainStats = mlService.train(trainingData);

    // Make predictions on same training data (for validation)
    const predictions = mlService.batchPredict(asteroids.slice(0, 10)); // Sample predictions

    res.json({
      message: '✅ Model trained successfully',
      training: {
        samplesUsed: trainStats.samplesCount,
        trainingDate: trainStats.trainingDate,
        featureNames: trainStats.featureNames,
        featureImportance: trainStats.featureImportance
      },
      samplePredictions: predictions,
      explanation: mlService.getModelExplanation()
    });
  } catch (error) {
    console.error('Training error:', error);
    res.status(500).json({
      error: 'Model training failed',
      message: error.message
    });
  }
};

/**
 * POST /ml/predict/:asteroidId
 * Make risk prediction for a specific asteroid
 */
exports.predictRisk = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    // Fetch asteroid
    const asteroid = await Asteroid.findById(asteroidId);
    if (!asteroid) {
      return res.status(404).json({
        error: 'Asteroid not found',
        asteroidId
      });
    }

    // Prepare data for prediction
    const asteroidData = {
      estimatedDiameterMax: asteroid.estimatedDiameterMax || 0,
      missDistance: asteroid.missDistanceKm || Number.MAX_SAFE_INTEGER,
      relativeVelocity: asteroid.relativeVelocityKms || 0,
      isPotentiallyHazardous: asteroid.isPotentiallyHazardous || false,
      closeApproachDate: asteroid.closeApproachDate || new Date()
    };

    // Make prediction
    const prediction = mlService.predict(asteroidData);

    res.json({
      asteroidId,
      asteroidName: asteroid.name,
      mlPrediction: prediction,
      interpretation: getInterpretation(prediction.riskLabel, prediction.riskScore)
    });
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({
      error: 'Prediction failed',
      message: error.message
    });
  }
};

/**
 * POST /ml/predict-batch
 * Make predictions for multiple asteroids
 */
exports.predictBatch = async (req, res) => {
  try {
    const { asteroidIds } = req.body;

    if (!Array.isArray(asteroidIds) || asteroidIds.length === 0) {
      return res.status(400).json({
        error: 'asteroidIds must be a non-empty array'
      });
    }

    // Fetch asteroids
    const asteroids = await Asteroid.find({ _id: { $in: asteroidIds } });

    const asteroidDataList = asteroids.map(ast => ({
      asteroidId: ast._id,
      asteroidName: ast.name,
      estimatedDiameterMax: ast.estimatedDiameterMax || 0,
      missDistance: ast.missDistanceKm || Number.MAX_SAFE_INTEGER,
      relativeVelocity: ast.relativeVelocityKms || 0,
      isPotentiallyHazardous: ast.isPotentiallyHazardous || false,
      closeApproachDate: ast.closeApproachDate || new Date()
    }));

    // Make predictions
    const predictions = mlService.batchPredict(asteroidDataList);

    res.json({
      total: predictions.length,
      predictions: predictions.map(pred => ({
        ...pred,
        interpretation: getInterpretation(pred.riskLabel, pred.riskScore)
      }))
    });
  } catch (error) {
    console.error('Batch prediction error:', error);
    res.status(500).json({
      error: 'Batch prediction failed',
      message: error.message
    });
  }
};

/**
 * GET /ml/model-info
 * Get information about the trained model
 */
exports.getModelInfo = (req, res) => {
  try {
    const modelInfo = mlService.getModelInfo();
    res.json(modelInfo);
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get model info',
      message: error.message
    });
  }
};

/**
 * GET /ml/explanation
 * Get ML model explanation
 */
exports.getExplanation = (req, res) => {
  try {
    const explanation = mlService.getModelExplanation();
    res.json({
      modelType: 'Decision Tree Ensemble',
      explanation
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get explanation',
      message: error.message
    });
  }
};

/**
 * Helper function to generate human-readable interpretation
 */
function getInterpretation(riskLabel, riskScore) {
  const interpretations = {
    LOW: `This asteroid poses a LOW risk (score: ${riskScore}/100). It is either far away, moving slowly, or too small to cause significant impact. Continue monitoring but no immediate action needed.`,
    MEDIUM: `This asteroid poses a MEDIUM risk (score: ${riskScore}/100). It warrants close monitoring and contingency planning. Track its orbital elements and reassess as new data arrives.`,
    HIGH: `⚠️ This asteroid poses a HIGH risk (score: ${riskScore}/100). It may be large, moving fast, or approaching closely. This requires immediate attention, detailed impact analysis, and mitigation planning.`
  };

  return interpretations[riskLabel] || 'Risk assessment unavailable';
}

module.exports = exports;
