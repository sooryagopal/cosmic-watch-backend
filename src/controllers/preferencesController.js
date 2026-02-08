const UserPreferences = require('../models/UserPreferences');

/**
 * @route GET /api/preferences
 * @desc Get user preferences
 */
exports.getPreferences = async (req, res) => {
  try {
    let preferences = await UserPreferences.findOne({ userId: req.user.id });

    if (!preferences) {
      // Create default preferences if they don't exist
      preferences = new UserPreferences({ userId: req.user.id });
      await preferences.save();
    }

    res.json({
      success: true,
      data: preferences,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @route PUT /api/preferences
 * @desc Update user preferences
 */
exports.updatePreferences = async (req, res) => {
  try {
    const { body } = req;

    let preferences = await UserPreferences.findOne({ userId: req.user.id });

    if (!preferences) {
      preferences = new UserPreferences({ userId: req.user.id });
    }

    // Update fields
    if (body.alertSettings) {
      preferences.alertSettings = {
        ...preferences.alertSettings,
        ...body.alertSettings
      };
    }

    if (body.thresholds) {
      preferences.thresholds = {
        ...preferences.thresholds,
        ...body.thresholds
      };
    }

    if (body.notificationPreferences) {
      preferences.notificationPreferences = {
        ...preferences.notificationPreferences,
        ...body.notificationPreferences
      };
    }

    if (body.dashboard) {
      preferences.dashboard = {
        ...preferences.dashboard,
        ...body.dashboard
      };
    }

    if (body.dataPreferences) {
      preferences.dataPreferences = {
        ...preferences.dataPreferences,
        ...body.dataPreferences
      };
    }

    await preferences.save();

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: preferences,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @route PUT /api/preferences/thresholds
 * @desc Update alert thresholds
 */
exports.updateThresholds = async (req, res) => {
  try {
    const { riskScoreThreshold, missDistanceThreshold, daysThreshold, diameterThreshold } = req.body;

    let preferences = await UserPreferences.findOne({ userId: req.user.id });

    if (!preferences) {
      preferences = new UserPreferences({ userId: req.user.id });
    }

    if (riskScoreThreshold !== undefined) {
      preferences.thresholds.riskScoreThreshold = Math.min(100, Math.max(0, riskScoreThreshold));
    }

    if (missDistanceThreshold !== undefined) {
      preferences.thresholds.missDistanceThreshold = Math.max(0, missDistanceThreshold);
    }

    if (daysThreshold !== undefined) {
      preferences.thresholds.daysThreshold = Math.max(1, daysThreshold);
    }

    if (diameterThreshold !== undefined) {
      preferences.thresholds.diameterThreshold = Math.max(0, diameterThreshold);
    }

    await preferences.save();

    res.json({
      success: true,
      message: 'Thresholds updated',
      data: preferences.thresholds,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * @route PUT /api/preferences/alerts
 * @desc Update alert settings
 */
exports.updateAlertSettings = async (req, res) => {
  try {
    const {
      enableHighRiskAlerts,
      enableCloseApproachAlerts,
      enableNewDiscoveryAlerts,
      enableWatchlistAlerts
    } = req.body;

    let preferences = await UserPreferences.findOne({ userId: req.user.id });

    if (!preferences) {
      preferences = new UserPreferences({ userId: req.user.id });
    }

    preferences.alertSettings = {
      enableHighRiskAlerts:
        enableHighRiskAlerts !== undefined ? enableHighRiskAlerts : preferences.alertSettings.enableHighRiskAlerts,
      enableCloseApproachAlerts:
        enableCloseApproachAlerts !== undefined
          ? enableCloseApproachAlerts
          : preferences.alertSettings.enableCloseApproachAlerts,
      enableNewDiscoveryAlerts:
        enableNewDiscoveryAlerts !== undefined
          ? enableNewDiscoveryAlerts
          : preferences.alertSettings.enableNewDiscoveryAlerts,
      enableWatchlistAlerts:
        enableWatchlistAlerts !== undefined ? enableWatchlistAlerts : preferences.alertSettings.enableWatchlistAlerts
    };

    await preferences.save();

    res.json({
      success: true,
      message: 'Alert settings updated',
      data: preferences.alertSettings,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
