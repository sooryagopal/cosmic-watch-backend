/**
 * Historical Twin Matching Controller
 * Endpoints for comparing asteroids with historical NEO data
 */

const HistoricalTwinService = require('../services/historicalTwinService');

/**
 * GET /api/asteroids/:asteroidId/historical-twin
 * Get the best matching historical NEO for comparison
 */
exports.getHistoricalTwin = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    // In a real implementation, fetch actual asteroid data
    // For now, we'll create a sample response
    const sampleAsteroid = {
      name: asteroidId,
      estimated_diameter: {
        kilometers: {
          estimated_diameter_max: 0.85,
        },
      },
      close_approach_data: [
        {
          relative_velocity: {
            kilometers_per_second: 22.1,
          },
          miss_distance: {
            kilometers: 5200000,
          },
        },
      ],
      is_potentially_hazardous_asteroid: false,
    };

    const twinData = HistoricalTwinService.findHistoricalTwin(sampleAsteroid);
    const confidence = HistoricalTwinService.calculateMatchConfidence(sampleAsteroid);

    res.json({
      asteroidId,
      historicalMatch: {
        ...twinData,
        dataQualityConfidence: confidence,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('❌ Error getting historical twin:', error.message);
    res.status(500).json({ error: 'Failed to retrieve historical twin data' });
  }
};

/**
 * GET /api/asteroids/:asteroidId/twin-statistics
 * Get statistical twins by characteristic (size, velocity, proximity)
 */
exports.getTwinStatistics = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    // Sample asteroid for demonstration
    const sampleAsteroid = {
      estimated_diameter: {
        kilometers: {
          estimated_diameter_max: 0.85,
        },
      },
      close_approach_data: [
        {
          relative_velocity: {
            kilometers_per_second: 22.1,
          },
          miss_distance: {
            kilometers: 5200000,
          },
        },
      ],
    };

    const twins = HistoricalTwinService.getStatisticalTwins(sampleAsteroid);

    res.json({
      asteroidId,
      statisticalTwins: {
        sizeTwins: twins.sizeTwins,
        velocityTwins: twins.velocityTwins,
        proximityTwins: twins.proximityTwins,
      },
      methodology: {
        sizeTwins: 'Asteroids within 30% diameter similarity',
        velocityTwins: 'Asteroids within 30% velocity similarity',
        proximityTwins: 'Asteroids within 40% miss-distance similarity',
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('❌ Error getting twin statistics:', error.message);
    res.status(500).json({ error: 'Failed to retrieve twin statistics' });
  }
};

/**
 * POST /api/asteroids/compare-with-historical
 * Compare multiple asteroids with historical database
 * Body: { asteroids: [{name, diameter, velocity, missDistance}, ...] }
 */
exports.compareWithHistorical = async (req, res) => {
  try {
    const { asteroids } = req.body;

    if (!asteroids || !Array.isArray(asteroids)) {
      return res.status(400).json({ error: 'Missing or invalid asteroids array' });
    }

    const comparisons = asteroids.map((asteroid) => {
      const twinData = HistoricalTwinService.findHistoricalTwin({
        estimated_diameter: {
          kilometers: {
            estimated_diameter_max: asteroid.diameter,
          },
        },
        close_approach_data: [
          {
            relative_velocity: {
              kilometers_per_second: asteroid.velocity,
            },
            miss_distance: {
              kilometers: asteroid.missDistance,
            },
          },
        ],
      });

      return {
        asteroidName: asteroid.name,
        historicalMatch: twinData,
      };
    });

    res.json({
      comparisons,
      summary: {
        totalCompared: asteroids.length,
        averageConfidence: Math.round(
          comparisons.reduce((sum, c) => sum + c.historicalMatch.confidence, 0) / comparisons.length
        ),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('❌ Error comparing with historical:', error.message);
    res.status(500).json({ error: 'Failed to compare asteroids with historical data' });
  }
};

/**
 * GET /api/asteroids/historical-database/summary
 * Get summary statistics of the historical NEO database
 */
exports.getHistoricalDatabaseSummary = async (req, res) => {
  try {
    const historicalNEOs = HistoricalTwinService.HISTORICAL_NEOS;

    const summary = {
      totalAsteroids: historicalNEOs.length,
      diameterRange: {
        min: Math.min(...historicalNEOs.map((h) => h.diameter)).toFixed(2),
        max: Math.max(...historicalNEOs.map((h) => h.diameter)).toFixed(2),
        average: (historicalNEOs.reduce((sum, h) => sum + h.diameter, 0) / historicalNEOs.length).toFixed(2),
      },
      velocityRange: {
        min: Math.min(...historicalNEOs.map((h) => h.velocity)).toFixed(1),
        max: Math.max(...historicalNEOs.map((h) => h.velocity)).toFixed(1),
        average: (historicalNEOs.reduce((sum, h) => sum + h.velocity, 0) / historicalNEOs.length).toFixed(1),
      },
      missDistanceRange: {
        min: Math.min(...historicalNEOs.map((h) => h.missDistance)).toLocaleString(),
        max: Math.max(...historicalNEOs.map((h) => h.missDistance)).toLocaleString(),
      },
      safePassCount: historicalNEOs.filter((h) => !h.hasCollided).length,
      yearRange: {
        earliest: Math.min(...historicalNEOs.map((h) => parseInt(h.passDate.split('-')[0]))),
        latest: Math.max(...historicalNEOs.map((h) => parseInt(h.passDate.split('-')[0]))),
      },
      description:
        'Historical database contains verified near-Earth objects that have safely passed Earth in recent years. Used for similarity matching and risk assessment confidence.',
    };

    res.json({
      historicalDatabase: summary,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('❌ Error getting database summary:', error.message);
    res.status(500).json({ error: 'Failed to retrieve database summary' });
  }
};

module.exports = exports;
