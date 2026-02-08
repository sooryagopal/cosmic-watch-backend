const alertService = require('../services/alertService');

/**
 * @route GET /api/alerts
 * @desc Get user's alerts with pagination and filters
 */
exports.getUserAlerts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      onlyUnread = false,
      alertType,
      severity
    } = req.query;

    const result = await alertService.getUserAlerts(req.user.id, {
      page: parseInt(page),
      limit: parseInt(limit),
      onlyUnread: onlyUnread === 'true',
      alertType,
      severity
    });

    res.json({
      success: true,
      data: result,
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
 * @route POST /api/alerts/:id/read
 * @desc Mark alert as read
 */
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const alert = await alertService.markAsRead(id, req.user.id);

    res.json({
      success: true,
      message: 'Alert marked as read',
      data: alert,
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
 * @route POST /api/alerts/:id/dismiss
 * @desc Dismiss an alert
 */
exports.dismissAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const alert = await alertService.dismissAlert(id, req.user.id);

    res.json({
      success: true,
      message: 'Alert dismissed',
      data: alert,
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
 * @route GET /api/alerts/stats
 * @desc Get alert statistics for user
 */
exports.getAlertStats = async (req, res) => {
  try {
    const stats = await alertService.getAlertStats(req.user.id);

    res.json({
      success: true,
      data: stats,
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
 * @route POST /api/alerts/clear-read
 * @desc Clear all read alerts
 */
exports.clearReadAlerts = async (req, res) => {
  try {
    const result = await Alert.deleteMany({
      userId: req.user.id,
      isRead: true
    });

    res.json({
      success: true,
      message: `Cleared ${result.deletedCount} read alerts`,
      deletedCount: result.deletedCount,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
