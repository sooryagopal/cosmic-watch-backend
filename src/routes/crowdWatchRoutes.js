const express = require('express');
const router = express.Router();
const crowdWatchController = require('../controllers/crowdWatchController');

// Add or update user vote
router.post('/vote', crowdWatchController.addVote);

// Get vote counts for an asteroid
router.get(
  '/asteroids/:asteroidId/votes',
  crowdWatchController.getVoteCounts
);

// Get trending asteroids
router.get('/trending', crowdWatchController.getTrendingAsteroids);

// Get user's vote history
router.get('/user/votes', crowdWatchController.getUserVotes);

// Get vote statistics for an asteroid
router.get(
  '/asteroids/:asteroidId/statistics',
  crowdWatchController.getAsteroidVoteStats
);

// Get user's vote for specific asteroid
router.get(
  '/asteroids/:asteroidId/my-vote',
  crowdWatchController.getUserVoteForAsteroid
);

// Get global crowd watch statistics
router.get('/statistics', crowdWatchController.getCrowdWatchStatistics);

// Remove user's vote
router.delete(
  '/asteroids/:asteroidId/vote',
  crowdWatchController.removeVote
);

module.exports = router;
