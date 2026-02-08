/**
 * Gamification Controller
 * Endpoints for asteroid labels and gamification features
 */

const GamificationService = require('../services/gamificationService');
const Asteroid = require('../models/Asteroid');

/**
 * Get gamified labels for a specific asteroid
 * GET /api/gamification/asteroids/:asteroidId/labels
 */
exports.getAsteroidLabels = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    const asteroid = await Asteroid.findById(asteroidId).lean();
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    const labels = asteroid.gamifiedLabels || [];

    res.json({
      asteroidId,
      asteroidName: asteroid.name,
      labels,
      labelDetails: labels.map(label => ({
        label,
        color: GamificationService.getLabelColor(label),
        description: GamificationService.getLabelDescription(label),
      })),
    });
  } catch (error) {
    console.error('❌ Error getting asteroid labels:', error.message);
    res.status(500).json({ error: 'Failed to retrieve labels' });
  }
};

/**
 * Regenerate labels for a specific asteroid
 * POST /api/gamification/asteroids/:asteroidId/regenerate-labels
 */
exports.regenerateLabels = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    const asteroid = await Asteroid.findById(asteroidId);
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    // Update labels
    await GamificationService.updateLabels(asteroid);

    res.json({
      success: true,
      asteroidId,
      asteroidName: asteroid.name,
      labels: asteroid.gamifiedLabels,
      labelDetails: asteroid.gamifiedLabels.map(label => ({
        label,
        color: GamificationService.getLabelColor(label),
        description: GamificationService.getLabelDescription(label),
      })),
    });
  } catch (error) {
    console.error('❌ Error regenerating labels:', error.message);
    res.status(500).json({ error: 'Failed to regenerate labels' });
  }
};

/**
 * Batch update labels for all asteroids
 * POST /api/gamification/batch-regenerate-labels
 * Requires admin authentication
 */
exports.batchRegenerateLabels = async (req, res) => {
  try {
    const asteroids = await Asteroid.find({});

    if (asteroids.length === 0) {
      return res.status(404).json({ error: 'No asteroids found' });
    }

    await GamificationService.batchUpdateLabels(asteroids);

    res.json({
      success: true,
      asteroidCount: asteroids.length,
      message: `Labels regenerated for ${asteroids.length} asteroids`,
    });
  } catch (error) {
    console.error('❌ Error batch regenerating labels:', error.message);
    res.status(500).json({ error: 'Failed to batch regenerate labels' });
  }
};

/**
 * Get all unique labels used in system
 * GET /api/gamification/labels
 */
exports.getAllLabels = async (req, res) => {
  try {
    const labels = await GamificationService.getAllLabels(Asteroid);

    res.json({
      totalLabels: labels.length,
      labels,
    });
  } catch (error) {
    console.error('❌ Error getting all labels:', error.message);
    res.status(500).json({ error: 'Failed to retrieve labels' });
  }
};

/**
 * Get asteroids with a specific label
 * GET /api/gamification/labels/:label
 */
exports.getAsteroidsByLabel = async (req, res) => {
  try {
    const { label } = req.params;

    const asteroids = await Asteroid.find({
      gamifiedLabels: label,
    })
      .lean()
      .select(
        'name estimatedDiameterMax relativeVelocity missDistance mlRiskScore mlRiskLabel gamifiedLabels'
      )
      .sort({ mlRiskScore: -1 })
      .limit(50);

    res.json({
      label,
      count: asteroids.length,
      asteroids: asteroids.map(a => ({
        ...a,
        labelDetails: {
          color: GamificationService.getLabelColor(label),
          description: GamificationService.getLabelDescription(label),
        },
      })),
    });
  } catch (error) {
    console.error('❌ Error getting asteroids by label:', error.message);
    res.status(500).json({ error: 'Failed to retrieve asteroids' });
  }
};

/**
 * Get label statistics
 * GET /api/gamification/statistics
 */
exports.getLabelStatistics = async (req, res) => {
  try {
    const statistics = await Asteroid.aggregate([
      { $unwind: '$gamifiedLabels' },
      {
        $group: {
          _id: '$gamifiedLabels',
          count: { $sum: 1 },
          avgRiskScore: { $avg: '$mlRiskScore' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const stats = statistics.map(stat => ({
      label: stat._id,
      count: stat.count,
      avgRiskScore: (stat.avgRiskScore || 0).toFixed(2),
      color: GamificationService.getLabelColor(stat._id),
      description: GamificationService.getLabelDescription(stat._id),
    }));

    res.json({
      totalLabels: stats.length,
      statistics: stats,
    });
  } catch (error) {
    console.error('❌ Error getting label statistics:', error.message);
    res.status(500).json({ error: 'Failed to retrieve statistics' });
  }
};
