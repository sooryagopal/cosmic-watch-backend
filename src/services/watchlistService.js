const Watchlist = require('../models/Watchlist');
const Asteroid = require('../models/Asteroid');

class WatchlistService {
  /**
   * Add asteroid to user's watchlist
   */
  async addToWatchlist(userId, asteroidId) {
    // Verify asteroid exists
    const asteroid = await Asteroid.findById(asteroidId);
    if (!asteroid) {
      throw new Error('Asteroid not found');
    }

    // Check if already in watchlist
    const existing = await Watchlist.findOne({ userId, asteroidId });
    if (existing) {
      throw new Error('Asteroid already in watchlist');
    }

    // Add to watchlist
    const watchlistItem = new Watchlist({
      userId,
      asteroidId,
      asteroidName: asteroid.name,
      nasaId: asteroid.nasaId,
    });

    await watchlistItem.save();
    return watchlistItem;
  }

  /**
   * Get user's watchlist
   */
  async getUserWatchlist(userId, limit = 100, skip = 0) {
    const watchlist = await Watchlist.find({ userId })
      .populate('asteroidId')
      .limit(limit)
      .skip(skip)
      .sort({ addedAt: -1 });

    const total = await Watchlist.countDocuments({ userId });

    return { watchlist, total };
  }

  /**
   * Remove asteroid from watchlist
   */
  async removeFromWatchlist(userId, watchlistItemId) {
    const watchlistItem = await Watchlist.findOne({
      _id: watchlistItemId,
      userId,
    });

    if (!watchlistItem) {
      throw new Error('Watchlist item not found');
    }

    await Watchlist.deleteOne({ _id: watchlistItemId });
    return { message: 'Removed from watchlist' };
  }

  /**
   * Clear entire watchlist for user
   */
  async clearWatchlist(userId) {
    await Watchlist.deleteMany({ userId });
    return { message: 'Watchlist cleared' };
  }

  /**
   * Check if asteroid is in user's watchlist
   */
  async isInWatchlist(userId, asteroidId) {
    const item = await Watchlist.findOne({ userId, asteroidId });
    return !!item;
  }
}

module.exports = new WatchlistService();
