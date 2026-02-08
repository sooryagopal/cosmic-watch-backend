const express = require('express');
const watchlistController = require('../controllers/watchlistController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All watchlist routes require authentication
router.use(authMiddleware);

router.post('/', watchlistController.add.bind(watchlistController));
router.get('/', watchlistController.getWatchlist.bind(watchlistController));
router.delete('/:watchlistItemId', watchlistController.remove.bind(watchlistController));
router.delete('/', watchlistController.clear.bind(watchlistController));

module.exports = router;
