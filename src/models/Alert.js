const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    asteroidId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asteroid',
      required: true
    },
    asteroidName: {
      type: String,
      required: true
    },
    nasaId: {
      type: String,
      required: true
    },
    alertType: {
      type: String,
      enum: ['HIGH_RISK', 'CLOSE_APPROACH', 'NEW_DISCOVERY', 'WATCHLIST_UPDATE'],
      required: true
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      required: true
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100
    },
    missDistance: {
      value: Number,
      unit: String
    },
    closeApproachDate: Date,
    message: {
      type: String,
      required: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    isDismissed: {
      type: Boolean,
      default: false
    },
    dismissedAt: Date,
    thresholdTriggered: {
      riskThreshold: Number,
      missDistanceThreshold: Number,
      daysThreshold: Number
    }
  },
  {
    timestamps: true
  }
);

// Compound index for user and read status
alertSchema.index({ userId: 1, isRead: 1 });
// Index for checking if alert already exists
alertSchema.index({ userId: 1, asteroidId: 1, alertType: 1 });

module.exports = mongoose.model('Alert', alertSchema);
