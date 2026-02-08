/**
 * Summary Controller
 * Endpoints for AI-generated asteroid summaries
 */

const SummaryService = require('../services/summaryService');
const Asteroid = require('../models/Asteroid');

/**
 * Get cached summary for an asteroid
 * GET /api/summaries/asteroids/:asteroidId
 */
exports.getAsteroidSummary = async (req, res) => {
  try {
    const { asteroidId } = req.params;
    const { forceRefresh } = req.query;

    const asteroid = await Asteroid.findById(asteroidId);
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    const summary = await SummaryService.getCachedSummary(
      asteroid,
      forceRefresh === 'true'
    );

    res.json({
      asteroidId,
      asteroidName: asteroid.name,
      summary,
      cachedAt: asteroid.cachedSummary?.generatedAt,
      expiresAt: asteroid.cachedSummary?.expiresAt,
      isFresh: asteroid.cachedSummary?.expiresAt > new Date(),
    });
  } catch (error) {
    console.error('❌ Error getting asteroid summary:', error.message);
    res.status(500).json({ error: 'Failed to retrieve summary' });
  }
};

/**
 * Regenerate summary for an asteroid (force refresh)
 * POST /api/summaries/asteroids/:asteroidId/regenerate
 */
exports.regenerateSummary = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    const asteroid = await Asteroid.findById(asteroidId);
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    const summary = await SummaryService.getCachedSummary(asteroid, true);

    res.json({
      success: true,
      asteroidId,
      asteroidName: asteroid.name,
      summary,
      regeneratedAt: new Date(),
      expiresAt: asteroid.cachedSummary?.expiresAt,
    });
  } catch (error) {
    console.error('❌ Error regenerating summary:', error.message);
    res.status(500).json({ error: 'Failed to regenerate summary' });
  }
};

/**
 * Get summaries for multiple asteroids
 * POST /api/summaries/batch
 * Body: { asteroidIds: [id1, id2, ...] }
 */
exports.getBatchSummaries = async (req, res) => {
  try {
    const { asteroidIds } = req.body;

    if (!Array.isArray(asteroidIds) || asteroidIds.length === 0) {
      return res.status(400).json({ error: 'Invalid asteroidIds array' });
    }

    // Limit to 50 summaries per request
    const ids = asteroidIds.slice(0, 50);

    const asteroids = await Asteroid.find({ _id: { $in: ids } });

    const summaries = await SummaryService.batchGetSummaries(asteroids);

    const results = asteroids.map(asteroid => ({
      asteroidId: asteroid._id,
      asteroidName: asteroid.name,
      summary: summaries[asteroid._id],
      cachedAt: asteroid.cachedSummary?.generatedAt,
      expiresAt: asteroid.cachedSummary?.expiresAt,
    }));

    res.json({
      count: results.length,
      summaries: results,
    });
  } catch (error) {
    console.error('❌ Error getting batch summaries:', error.message);
    res.status(500).json({ error: 'Failed to retrieve summaries' });
  }
};

/**
 * Clear expired caches
 * POST /api/summaries/clear-expired-caches
 * Requires admin authentication
 */
exports.clearExpiredCaches = async (req, res) => {
  try {
    const result = await SummaryService.clearExpiredCaches(Asteroid);

    res.json({
      success: true,
      clearedCount: result.modifiedCount,
      message: `Cleared ${result.modifiedCount} expired summary caches`,
    });
  } catch (error) {
    console.error('❌ Error clearing expired caches:', error.message);
    res.status(500).json({ error: 'Failed to clear caches' });
  }
};

/**
 * Get summary statistics
 * GET /api/summaries/statistics
 */
exports.getSummaryStatistics = async (req, res) => {
  try {
    const stats = await Asteroid.aggregate([
      {
        $group: {
          _id: null,
          totalAsteroids: { $sum: 1 },
          withCachedSummary: {
            $sum: { $cond: ['$cachedSummary.content', 1, 0] },
          },
          withExpiredCache: {
            $sum: {
              $cond: [
                { $lt: ['$cachedSummary.expiresAt', new Date()] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const stat = stats[0] || {
      totalAsteroids: 0,
      withCachedSummary: 0,
      withExpiredCache: 0,
    };

    res.json({
      totalAsteroids: stat.totalAsteroids,
      cacheStatistics: {
        cached: stat.withCachedSummary,
        expired: stat.withExpiredCache,
        pending: stat.totalAsteroids - stat.withCachedSummary,
        cacheHitRate:
          stat.totalAsteroids > 0
            ? ((stat.withCachedSummary / stat.totalAsteroids) * 100).toFixed(2)
            : 0,
      },
    });
  } catch (error) {
    console.error('❌ Error getting summary statistics:', error.message);
    res.status(500).json({ error: 'Failed to retrieve statistics' });
  }
};

/**
 * Generate summaries for all asteroids (batch operation)
 * POST /api/summaries/batch-generate
 * Requires admin authentication
 */
exports.batchGenerateSummaries = async (req, res) => {
  try {
    const asteroids = await Asteroid.find({});

    if (asteroids.length === 0) {
      return res.status(404).json({ error: 'No asteroids found' });
    }

    await SummaryService.batchGetSummaries(asteroids, true);

    res.json({
      success: true,
      asteroidCount: asteroids.length,
      message: `Summaries generated/refreshed for ${asteroids.length} asteroids`,
    });
  } catch (error) {
    console.error('❌ Error batch generating summaries:', error.message);
    res.status(500).json({ error: 'Failed to batch generate summaries' });
  }
};
