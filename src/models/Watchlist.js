const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    asteroidId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asteroid',
      required: true,
    },
    asteroidName: String,
    nasaId: String,
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Ensure user can't add same asteroid twice
watchlistSchema.index({ userId: 1, asteroidId: 1 }, { unique: true });

module.exports = mongoose.model('Watchlist', watchlistSchema);
