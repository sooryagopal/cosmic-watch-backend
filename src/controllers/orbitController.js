const orbitService = require('../services/orbitService');

/**
 * @route GET /api/orbits/:asteroidId
 * @desc Get orbital data and visualization info for an asteroid
 */
exports.getOrbitData = async (req, res) => {
  try {
    const { asteroidId } = req.params;
    const orbitData = await orbitService.getOrbitData(asteroidId);

    res.json({
      success: true,
      data: orbitData,
      timestamp: new Date()
    });
  } catch (error) {
    if (error.message === 'Asteroid not found') {
      return res.status(404).json({
        success: false,
        message: 'Asteroid not found'
      });
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @route GET /api/asteroids/:asteroidId/detail
 * @desc Get comprehensive asteroid detail information
 */
exports.getAsteroidDetail = async (req, res) => {
  try {
    const { asteroidId } = req.params;
    const detail = await orbitService.getAsteroidDetail(asteroidId);

    res.json({
      success: true,
      data: detail,
      timestamp: new Date()
    });
  } catch (error) {
    if (error.message === 'Asteroid not found') {
      return res.status(404).json({
        success: false,
        message: 'Asteroid not found'
      });
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @route GET /api/orbits/:asteroidId/visualization
 * @desc Get 3D visualization data for an asteroid
 */
exports.getVisualizationData = async (req, res) => {
  try {
    const { asteroidId } = req.params;
    const asteroid = await require('../models/Asteroid').findById(asteroidId);

    if (!asteroid) {
      return res.status(404).json({
        success: false,
        message: 'Asteroid not found'
      });
    }

    const visualization = orbitService.generateVisualizationData(asteroid);

    res.json({
      success: true,
      data: visualization,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @route GET /api/orbits/:asteroidId/risk-profile
 * @desc Get detailed risk profile for an asteroid
 */
exports.getRiskProfile = async (req, res) => {
  try {
    const { asteroidId } = req.params;
    const asteroid = await require('../models/Asteroid').findById(asteroidId);

    if (!asteroid) {
      return res.status(404).json({
        success: false,
        message: 'Asteroid not found'
      });
    }

    const riskProfile = orbitService.generateRiskProfile(asteroid);

    res.json({
      success: true,
      data: riskProfile,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
