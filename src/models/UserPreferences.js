const mongoose = require('mongoose');

const userPreferencesSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    alertSettings: {
      enableHighRiskAlerts: {
        type: Boolean,
        default: true
      },
      enableCloseApproachAlerts: {
        type: Boolean,
        default: true
      },
      enableNewDiscoveryAlerts: {
        type: Boolean,
        default: false
      },
      enableWatchlistAlerts: {
        type: Boolean,
        default: true
      }
    },
    thresholds: {
      riskScoreThreshold: {
        type: Number,
        min: 0,
        max: 100,
        default: 50
      },
      missDistanceThreshold: {
        type: Number, // in kilometers
        default: 6371 // Earth's radius as default close approach
      },
      daysThreshold: {
        type: Number, // days in future to monitor
        default: 30
      },
      diameterThreshold: {
        type: Number, // in meters
        default: 100
      }
    },
    notificationPreferences: {
      email: {
        type: Boolean,
        default: false
      },
      push: {
        type: Boolean,
        default: true
      },
      inApp: {
        type: Boolean,
        default: true
      }
    },
    dashboard: {
      defaultView: {
        type: String,
        enum: ['SUMMARY', 'LIST', 'RISK_HEAT_MAP'],
        default: 'SUMMARY'
      },
      itemsPerPage: {
        type: Number,
        default: 10
      },
      sortBy: {
        type: String,
        enum: ['RISK_SCORE', 'CLOSE_APPROACH_DATE', 'DISCOVERY_DATE', 'SIZE'],
        default: 'RISK_SCORE'
      }
    },
    dataPreferences: {
      useMetricSystem: {
        type: Boolean,
        default: true
      },
      timezone: {
        type: String,
        default: 'UTC'
      }
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('UserPreferences', userPreferencesSchema);
