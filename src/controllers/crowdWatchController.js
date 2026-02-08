/**
 * CrowdWatch Controller
 * Community voting and trending endpoints
 */

const CrowdWatchService = require('../services/crowdWatchService');
const CrowdWatch = require('../models/CrowdWatch');
const Asteroid = require('../models/Asteroid');

/**
 * Add or update user vote for an asteroid
 * POST /api/crowd-watch/vote
 * Body: { asteroidId, voteType: "UPVOTE" | "DOWNVOTE" | "NEUTRAL" }
 */
exports.addVote = async (req, res) => {
  try {
    const userId = req.user?.id || req.body.userId; // From auth middleware or request body
    const { asteroidId, voteType } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'User authentication required' });
    }

    if (!asteroidId || !voteType) {
      return res
        .status(400)
        .json({ error: 'asteroidId and voteType are required' });
    }

    const asteroid = await Asteroid.findById(asteroidId);
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    const result = await CrowdWatchService.addVote(
      asteroidId,
      userId,
      voteType,
      CrowdWatch,
      Asteroid
    );

    res.json(result);
  } catch (error) {
    console.error('❌ Error adding vote:', error.message);
    res.status(500).json({ error: 'Failed to add vote' });
  }
};

/**
 * Get vote counts for an asteroid
 * GET /api/crowd-watch/asteroids/:asteroidId/votes
 */
exports.getVoteCounts = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    const asteroid = await Asteroid.findById(asteroidId).lean();
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    const counts = await CrowdWatchService.getVoteCounts(asteroidId, CrowdWatch);

    res.json({
      asteroidId,
      asteroidName: asteroid.name,
      ...counts,
    });
  } catch (error) {
    console.error('❌ Error getting vote counts:', error.message);
    res.status(500).json({ error: 'Failed to retrieve vote counts' });
  }
};

/**
 * Get trending asteroids
 * GET /api/crowd-watch/trending?limit=10&days=7
 */
exports.getTrendingAsteroids = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const days = Math.min(parseInt(req.query.days) || 7, 90);

    const trending = await CrowdWatchService.getTrendingAsteroids(
      CrowdWatch,
      Asteroid,
      limit,
      days
    );

    res.json({
      timeframe: `Last ${days} days`,
      count: trending.length,
      asteroids: trending,
    });
  } catch (error) {
    console.error('❌ Error getting trending asteroids:', error.message);
    res.status(500).json({ error: 'Failed to retrieve trending asteroids' });
  }
};

/**
 * Get user's vote history
 * GET /api/crowd-watch/user/votes
 */
exports.getUserVotes = async (req, res) => {
  try {
    const userId = req.user?.id || req.query.userId;

    if (!userId) {
      return res.status(401).json({ error: 'User authentication required' });
    }

    const votes = await CrowdWatchService.getUserVotes(userId, CrowdWatch);

    res.json({
      userId,
      voteCount: votes.length,
      votes,
    });
  } catch (error) {
    console.error('❌ Error getting user votes:', error.message);
    res.status(500).json({ error: 'Failed to retrieve user votes' });
  }
};

/**
 * Get vote statistics for an asteroid
 * GET /api/crowd-watch/asteroids/:asteroidId/statistics
 */
exports.getAsteroidVoteStats = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    const asteroid = await Asteroid.findById(asteroidId).lean();
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    const stats = await CrowdWatchService.getAsteroidVoteStats(
      asteroidId,
      CrowdWatch
    );

    res.json({
      asteroidId,
      asteroidName: asteroid.name,
      statistics: stats,
    });
  } catch (error) {
    console.error('❌ Error getting asteroid vote stats:', error.message);
    res.status(500).json({ error: 'Failed to retrieve statistics' });
  }
};

/**
 * Get current user's vote for an asteroid
 * GET /api/crowd-watch/asteroids/:asteroidId/my-vote
 */
exports.getUserVoteForAsteroid = async (req, res) => {
  try {
    const { asteroidId } = req.params;
    const userId = req.user?.id || req.query.userId;

    if (!userId) {
      return res.json({ asteroidId, voteType: null });
    }

    const vote = await CrowdWatch.findOne(
      { asteroidId, userId },
      'voteType votedAt'
    ).lean();

    res.json({
      asteroidId,
      voteType: vote?.voteType || null,
      votedAt: vote?.votedAt || null,
    });
  } catch (error) {
    console.error('❌ Error getting user vote:', error.message);
    res.status(500).json({ error: 'Failed to retrieve user vote' });
  }
};

/**
 * Get crowd watch statistics
 * GET /api/crowd-watch/statistics
 */
exports.getCrowdWatchStatistics = async (req, res) => {
  try {
    const totalVotes = await CrowdWatch.countDocuments({
      voteType: { $ne: 'NEUTRAL' },
    });

    const upvotes = await CrowdWatch.countDocuments({ voteType: 'UPVOTE' });
    const downvotes = await CrowdWatch.countDocuments({
      voteType: 'DOWNVOTE',
    });

    const uniqueVoters = await CrowdWatch.countDocuments({
      voteType: { $ne: 'NEUTRAL' },
    }).distinct('userId');

    const asteroidVotes = await CrowdWatch.aggregate([
      { $match: { voteType: { $ne: 'NEUTRAL' } } },
      { $group: { _id: '$asteroidId', count: { $sum: 1 } } },
    ]);

    res.json({
      totalVotes,
      upvotes,
      downvotes,
      uniqueVoters: uniqueVoters.length,
      asteroidsWithVotes: asteroidVotes.length,
      topVotedAsteroids: asteroidVotes
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
    });
  } catch (error) {
    console.error('❌ Error getting crowd watch statistics:', error.message);
    res.status(500).json({ error: 'Failed to retrieve statistics' });
  }
};

/**
 * Remove user's vote
 * DELETE /api/crowd-watch/asteroids/:asteroidId/vote
 */
exports.removeVote = async (req, res) => {
  try {
    const { asteroidId } = req.params;
    const userId = req.user?.id || req.query.userId;

    if (!userId) {
      return res.status(401).json({ error: 'User authentication required' });
    }

    const asteroid = await Asteroid.findById(asteroidId);
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    // Remove vote by setting to NEUTRAL
    const result = await CrowdWatchService.addVote(
      asteroidId,
      userId,
      'NEUTRAL',
      CrowdWatch,
      Asteroid
    );

    res.json({
      success: true,
      message: 'Vote removed',
      asteroidId,
    });
  } catch (error) {
    console.error('❌ Error removing vote:', error.message);
    res.status(500).json({ error: 'Failed to remove vote' });
  }
};
