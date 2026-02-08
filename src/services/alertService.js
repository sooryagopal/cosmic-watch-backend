const Alert = require('../models/Alert');
const Asteroid = require('../models/Asteroid');
const UserPreferences = require('../models/UserPreferences');

class AlertService {
  /**
   * Generate alerts for a user based on their preferences and asteroids
   */
  async generateAlertsForUser(userId, asteroids) {
    try {
      const userPreferences = await UserPreferences.findOne({ userId });
      if (!userPreferences) {
        console.log(`⚠️ No preferences found for user ${userId}`);
        return [];
      }

      const generatedAlerts = [];
      const thresholds = userPreferences.thresholds;
      const alertSettings = userPreferences.alertSettings;

      for (const asteroid of asteroids) {
        // Check if alert already exists for this asteroid
        const existingAlert = await Alert.findOne({
          userId,
          asteroidId: asteroid._id,
          isDismissed: false
        });

        if (existingAlert) continue; // Skip if alert already exists

        // HIGH_RISK_ALERT
        if (
          alertSettings.enableHighRiskAlerts &&
          asteroid.riskScore >= thresholds.riskScoreThreshold
        ) {
          const alert = await this.createAlert({
            userId,
            asteroidId: asteroid._id,
            asteroidName: asteroid.name,
            nasaId: asteroid.nasaId,
            alertType: 'HIGH_RISK',
            severity: this.calculateSeverity(asteroid.riskScore),
            riskScore: asteroid.riskScore,
            message: `⚠️ Asteroid ${asteroid.name} (NASA ID: ${asteroid.nasaId}) has a risk score of ${asteroid.riskScore}/100`,
            thresholdTriggered: {
              riskThreshold: thresholds.riskScoreThreshold
            }
          });
          generatedAlerts.push(alert);
        }

        // CLOSE_APPROACH_ALERT
        if (
          alertSettings.enableCloseApproachAlerts &&
          asteroid.missDistance <= thresholds.missDistanceThreshold &&
          asteroid.closeApproachDate
        ) {
          const daysUntilApproach = this.daysUntilDate(asteroid.closeApproachDate);
          if (daysUntilApproach <= thresholds.daysThreshold && daysUntilApproach >= 0) {
            const alert = await this.createAlert({
              userId,
              asteroidId: asteroid._id,
              asteroidName: asteroid.name,
              nasaId: asteroid.nasaId,
              alertType: 'CLOSE_APPROACH',
              severity: 'CRITICAL',
              missDistance: {
                value: asteroid.missDistance,
                unit: 'km'
              },
              closeApproachDate: asteroid.closeApproachDate,
              message: `🚨 Asteroid ${asteroid.name} will have a close approach on ${asteroid.closeApproachDate} at ${asteroid.missDistance.toFixed(0)} km`,
              thresholdTriggered: {
                missDistanceThreshold: thresholds.missDistanceThreshold,
                daysThreshold: thresholds.daysThreshold
              }
            });
            generatedAlerts.push(alert);
          }
        }

        // SIZE_ALERT
        if (
          asteroid.diameter >= thresholds.diameterThreshold &&
          asteroid.isPotentiallyHazardous
        ) {
          const alert = await this.createAlert({
            userId,
            asteroidId: asteroid._id,
            asteroidName: asteroid.name,
            nasaId: asteroid.nasaId,
            alertType: 'NEW_DISCOVERY',
            severity: 'MEDIUM',
            message: `📏 Large potentially hazardous asteroid ${asteroid.name} detected (${(asteroid.diameter / 1000).toFixed(1)}m diameter)`,
            thresholdTriggered: {
              diameterThreshold: thresholds.diameterThreshold
            }
          });
          generatedAlerts.push(alert);
        }
      }

      return generatedAlerts;
    } catch (error) {
      console.error('❌ Error generating alerts:', error.message);
      throw error;
    }
  }

  /**
   * Create an alert record
   */
  async createAlert(alertData) {
    try {
      // Prevent duplicate alerts within same hour
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      const recentAlert = await Alert.findOne({
        userId: alertData.userId,
        asteroidId: alertData.asteroidId,
        alertType: alertData.alertType,
        createdAt: { $gte: oneHourAgo }
      });

      if (recentAlert) {
        console.log(`⏭️ Skipping duplicate alert for ${alertData.asteroidName}`);
        return recentAlert;
      }

      const alert = new Alert(alertData);
      await alert.save();
      console.log(`✅ Alert created: ${alertData.message}`);
      return alert;
    } catch (error) {
      console.error('❌ Error creating alert:', error.message);
      throw error;
    }
  }

  /**
   * Get all alerts for a user with pagination
   */
  async getUserAlerts(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        onlyUnread = false,
        alertType = null,
        severity = null
      } = options;

      const query = { userId };

      if (onlyUnread) {
        query.isRead = false;
        query.isDismissed = false;
      }

      if (alertType) query.alertType = alertType;
      if (severity) query.severity = severity;

      const total = await Alert.countDocuments(query);
      const alerts = await Alert.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip((page - 1) * limit);

      return {
        alerts,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('❌ Error fetching user alerts:', error.message);
      throw error;
    }
  }

  /**
   * Mark alert as read
   */
  async markAsRead(alertId, userId) {
    try {
      const alert = await Alert.findOneAndUpdate(
        { _id: alertId, userId },
        { isRead: true },
        { new: true }
      );

      if (!alert) {
        throw new Error('Alert not found');
      }

      return alert;
    } catch (error) {
      console.error('❌ Error marking alert as read:', error.message);
      throw error;
    }
  }

  /**
   * Dismiss alert
   */
  async dismissAlert(alertId, userId) {
    try {
      const alert = await Alert.findOneAndUpdate(
        { _id: alertId, userId },
        { isDismissed: true, dismissedAt: new Date() },
        { new: true }
      );

      if (!alert) {
        throw new Error('Alert not found');
      }

      return alert;
    } catch (error) {
      console.error('❌ Error dismissing alert:', error.message);
      throw error;
    }
  }

  /**
   * Get alert statistics for a user
   */
  async getAlertStats(userId) {
    try {
      const stats = await Alert.aggregate([
        { $match: { userId: require('mongoose').Types.ObjectId(userId) } },
        {
          $facet: {
            byType: [
              { $group: { _id: '$alertType', count: { $sum: 1 } } }
            ],
            bySeverity: [
              { $group: { _id: '$severity', count: { $sum: 1 } } }
            ],
            unread: [
              {
                $match: { isRead: false, isDismissed: false },
                $count: 'count'
              }
            ],
            total: [{ $count: 'count' }]
          }
        }
      ]);

      return {
        byType: stats[0].byType || [],
        bySeverity: stats[0].bySeverity || [],
        unreadCount: stats[0].unread[0]?.count || 0,
        totalCount: stats[0].total[0]?.count || 0
      };
    } catch (error) {
      console.error('❌ Error getting alert stats:', error.message);
      throw error;
    }
  }

  /**
   * Calculate severity based on risk score
   */
  calculateSeverity(riskScore) {
    if (riskScore >= 80) return 'CRITICAL';
    if (riskScore >= 60) return 'HIGH';
    if (riskScore >= 40) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * Calculate days until a date
   */
  daysUntilDate(targetDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);

    const diffMs = target - today;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }
}

module.exports = new AlertService();
