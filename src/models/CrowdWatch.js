const mongoose = require('mongoose');

const crowdWatchSchema = new mongoose.Schema(
  {
    asteroidId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asteroid',
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    voteType: {
      type: String,
      enum: ['UPVOTE', 'DOWNVOTE', 'NEUTRAL'], // NEUTRAL = removed vote
      default: 'NEUTRAL',
    },
    votedAt: {
      type: Date,
      default: Date.now,
    },
    // Tracking for trending calculations
    communityInterestScore: {
      type: Number,
      default: 0,
    },
    // Comments/notes from community (future expansion)
    comment: {
      type: String,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

// Composite index to ensure one vote per user per asteroid
crowdWatchSchema.index({ asteroidId: 1, userId: 1 }, { unique: true });
// Index for quick lookup of user's votes
crowdWatchSchema.index({ userId: 1, voteType: 1 });
// Index for trending calculations (most upvoted asteroids)
crowdWatchSchema.index({ voteType: 1, createdAt: -1 });

module.exports = mongoose.model('CrowdWatch', crowdWatchSchema);
