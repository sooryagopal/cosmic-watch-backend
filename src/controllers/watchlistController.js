const watchlistService = require('../services/watchlistService');

class WatchlistController {
  async add(req, res, next) {
    try {
      const userId = req.user._id;
      const { asteroidId } = req.body;

      if (!asteroidId) {
        return res.status(400).json({ error: 'asteroidId is required' });
      }

      const watchlistItem = await watchlistService.addToWatchlist(userId, asteroidId);

      res.status(201).json({
        message: 'Asteroid added to watchlist',
        watchlistItem,
      });
    } catch (error) {
      next(error);
    }
  }

  async getWatchlist(req, res, next) {
    try {
      const userId = req.user._id;
      const limit = req.query.limit ? parseInt(req.query.limit) : 100;
      const skip = req.query.skip ? parseInt(req.query.skip) : 0;

      const { watchlist, total } = await watchlistService.getUserWatchlist(
        userId,
        limit,
        skip
      );

      res.status(200).json({
        message: 'Watchlist retrieved',
        count: watchlist.length,
        total,
        limit,
        skip,
        watchlist,
      });
    } catch (error) {
      next(error);
    }
  }

  async remove(req, res, next) {
    try {
      const userId = req.user._id;
      const { watchlistItemId } = req.params;

      const result = await watchlistService.removeFromWatchlist(userId, watchlistItemId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async clear(req, res, next) {
    try {
      const userId = req.user._id;
      const result = await watchlistService.clearWatchlist(userId);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new WatchlistController();
