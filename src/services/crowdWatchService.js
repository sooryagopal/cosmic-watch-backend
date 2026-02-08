/**
 * CrowdWatch Service
 * Manages community voting system and trending calculations
 * Tracks user interest in asteroids and calculates community scores
 */

class CrowdWatchService {
  /**
   * Add or update a user's vote for an asteroid
   * @param {ObjectId} asteroidId - Asteroid ObjectId
   * @param {ObjectId} userId - User ObjectId
   * @param {string} voteType - 'UPVOTE', 'DOWNVOTE', or 'NEUTRAL' (to remove vote)
   * @param {Object} CrowdWatch - CrowdWatch model
   * @param {Object} Asteroid - Asteroid model
   * @returns {Promise<Object>} Vote result with updated counts
   */
  static async addVote(asteroidId, userId, voteType, CrowdWatch, Asteroid) {
    // Validate vote type
    if (!['UPVOTE', 'DOWNVOTE', 'NEUTRAL'].includes(voteType)) {
      throw new Error('Invalid vote type. Must be UPVOTE, DOWNVOTE, or NEUTRAL');
    }

    // Find existing vote
    let vote = await CrowdWatch.findOne({ asteroidId, userId });

    if (!vote) {
      // Create new vote
      vote = new CrowdWatch({
        asteroidId,
        userId,
        voteType: voteType === 'NEUTRAL' ? 'NEUTRAL' : voteType,
        votedAt: new Date(),
      });
    } else {
      // Update existing vote
      vote.voteType = voteType;
      vote.votedAt = new Date();
    }

    await vote.save();

    // Recalculate community scores for this asteroid
    await this.updateCommunityScore(asteroidId, CrowdWatch, Asteroid);

    // Get updated vote counts
    const counts = await this.getVoteCounts(asteroidId, CrowdWatch);

    return {
      success: true,
      asteroidId,
      userId,
      voteType,
      upvotes: counts.upvotes,
      downvotes: counts.downvotes,
      communityScore: counts.communityScore,
    };
  }

  /**
   * Get vote counts for an asteroid
   * @param {ObjectId} asteroidId - Asteroid ObjectId
   * @param {Object} CrowdWatch - CrowdWatch model
   * @returns {Promise<Object>} Vote counts and score
   */
  static async getVoteCounts(asteroidId, CrowdWatch) {
    const votes = await CrowdWatch.aggregate([
      { $match: { asteroidId, voteType: { $ne: 'NEUTRAL' } } },
      {
        $group: {
          _id: null,
          upvotes: {
            $sum: { $cond: [{ $eq: ['$voteType', 'UPVOTE'] }, 1, 0] },
          },
          downvotes: {
            $sum: { $cond: [{ $eq: ['$voteType', 'DOWNVOTE'] }, 1, 0] },
          },
        },
      },
    ]);

    if (votes.length === 0) {
      return { upvotes: 0, downvotes: 0, communityScore: 0 };
    }

    const { upvotes, downvotes } = votes[0];
    const communityScore = upvotes - downvotes;

    return {
      upvotes,
      downvotes,
      communityScore,
      totalVotes: upvotes + downvotes,
    };
  }

  /**
   * Update community score for an asteroid
   * @param {ObjectId} asteroidId - Asteroid ObjectId
   * @param {Object} CrowdWatch - CrowdWatch model
   * @param {Object} Asteroid - Asteroid model
   * @returns {Promise<Object>} Updated asteroid
   */
  static async updateCommunityScore(asteroidId, CrowdWatch, Asteroid) {
    const counts = await this.getVoteCounts(asteroidId, CrowdWatch);

    const asteroid = await Asteroid.findByIdAndUpdate(
      asteroidId,
      {
        $set: {
          'communityVotes.upvotes': counts.upvotes,
          'communityVotes.downvotes': counts.downvotes,
          'communityVotes.communityScore': counts.communityScore,
        },
      },
      { new: true }
    );

    return asteroid;
  }

  /**
   * Get trending asteroids based on community votes
   * @param {Object} CrowdWatch - CrowdWatch model
   * @param {Object} Asteroid - Asteroid model
   * @param {number} limit - Number of asteroids to return (default 10)
   * @param {number} days - Look at votes from last N days (default 7)
   * @returns {Promise<Array>} Trending asteroids
   */
  static async getTrendingAsteroids(CrowdWatch, Asteroid, limit = 10, days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get trending asteroid IDs
    const trending = await CrowdWatch.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$asteroidId',
          upvotes: {
            $sum: { $cond: [{ $eq: ['$voteType', 'UPVOTE'] }, 1, 0] },
          },
          downvotes: {
            $sum: { $cond: [{ $eq: ['$voteType', 'DOWNVOTE'] }, 1, 0] },
          },
          totalVotes: { $sum: 1 },
        },
      },
      {
        $project: {
          asteroidId: '$_id',
          upvotes: 1,
          downvotes: 1,
          totalVotes: 1,
          score: { $subtract: ['$upvotes', '$downvotes'] },
          _id: 0,
        },
      },
      { $sort: { score: -1 } },
      { $limit: limit },
    ]);

    // Fetch full asteroid documents
    const asteroidIds = trending.map(t => t.asteroidId);
    const asteroids = await Asteroid.find({ _id: { $in: asteroidIds } })
      .lean()
      .select(
        'name estimatedDiameterMax relativeVelocity missDistance mlRiskScore mlRiskLabel gamifiedLabels'
      );

    // Merge vote data with asteroid data
    return asteroids.map(asteroid => {
      const voteData = trending.find(t => t.asteroidId.toString() === asteroid._id.toString());
      return {
        ...asteroid,
        communityVotes: {
          upvotes: voteData.upvotes,
          downvotes: voteData.downvotes,
          communityScore: voteData.score,
          totalVotes: voteData.totalVotes,
        },
      };
    });
  }

  /**
   * Get user's vote history
   * @param {ObjectId} userId - User ObjectId
   * @param {Object} CrowdWatch - CrowdWatch model
   * @param {number} limit - Results limit
   * @returns {Promise<Array>} User's votes with asteroid details
   */
  static async getUserVotes(userId, CrowdWatch, limit = 50) {
    return await CrowdWatch.find({ userId, voteType: { $ne: 'NEUTRAL' } })
      .populate('asteroidId', 'name mlRiskScore mlRiskLabel gamifiedLabels')
      .sort({ votedAt: -1 })
      .limit(limit)
      .lean();
  }

  /**
   * Get vote statistics for an asteroid
   * @param {ObjectId} asteroidId - Asteroid ObjectId
   * @param {Object} CrowdWatch - CrowdWatch model
   * @returns {Promise<Object>} Detailed vote statistics
   */
  static async getAsteroidVoteStats(asteroidId, CrowdWatch) {
    const counts = await this.getVoteCounts(asteroidId, CrowdWatch);
    
    const recent = await CrowdWatch.aggregate([
      { $match: { asteroidId, voteType: { $ne: 'NEUTRAL' } } },
      { $sort: { createdAt: -1 } },
      { $limit: 100 },
    ]);

    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);

    const recentVotes = recent.filter(v => v.createdAt >= lastWeek);

    return {
      ...counts,
      totalVoters: await CrowdWatch.countDocuments({
        asteroidId,
        voteType: { $ne: 'NEUTRAL' },
      }),
      votesLastWeek: recentVotes.length,
      engagementTrend: recentVotes.length > 0 ? 'GROWING' : 'STABLE',
    };
  }

  /**
   * Calculate trending score using Wilson score interval
   * More statistically sound than simple upvote/downvote difference
   * @param {number} upvotes
   * @param {number} downvotes
   * @param {number} confidence - Z-score (default 1.96 for 95% confidence)
   * @returns {number} Wilson score
   */
  static wilsonScore(upvotes, downvotes, confidence = 1.96) {
    const n = upvotes + downvotes;
    if (n === 0) return 0;

    const p = upvotes / n;
    const denominator = 1 + (confidence * confidence) / n;
    const numerator =
      p +
      (confidence * confidence) / (2 * n) -
      confidence *
        Math.sqrt((p * (1 - p)) / n + (confidence * confidence) / (4 * n * n));

    return numerator / denominator;
  }
}

module.exports = CrowdWatchService;
