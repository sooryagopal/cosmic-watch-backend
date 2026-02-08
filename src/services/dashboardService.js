const Asteroid = require('../models/Asteroid');
const Watchlist = require('../models/Watchlist');
const Alert = require('../models/Alert');
const mongoose = require('mongoose');

class DashboardService {
  /**
   * Get complete dashboard summary for a user
   */
  async getDashboardSummary(userId) {
    try {
      const userId_obj = mongoose.Types.ObjectId(userId);

      // Parallel fetch all dashboard data
      const [
        totalNeos,
        hazardousCount,
        upcomingApproaches,
        watchlistCount,
        unreadAlerts,
        riskDistribution,
        topRiskyAsteroids
      ] = await Promise.all([
        this.getTotalNEOs(),
        this.getHazardousCount(),
        this.getUpcomingApproaches(userId),
        this.getWatchlistCount(userId),
        this.getUnreadAlertCount(userId),
        this.getRiskDistribution(),
        this.getTopRiskyAsteroids(5)
      ]);

      return {
        summary: {
          totalNEOs,
          hazardousCount,
          hazardousPercentage: totalNeos > 0 ? ((hazardousCount / totalNeos) * 100).toFixed(2) : 0,
          watchlistItems: watchlistCount,
          unreadAlerts,
          nextCloseApproach: upcomingApproaches[0] || null
        },
        riskAnalysis: {
          distribution: riskDistribution,
          topRiskyAsteroids,
          averageRiskScore: await this.getAverageRiskScore()
        },
        alerts: {
          unreadCount: unreadAlerts,
          criticalCount: await this.getCriticalAlertCount(userId)
        },
        trending: {
          newAsteroidsThisWeek: await this.getNewAsteroidsThisWeek(),
          highRiskDiscoveriesThisMonth: await this.getHighRiskDiscoveriesThisMonth()
        }
      };
    } catch (error) {
      console.error('❌ Error getting dashboard summary:', error.message);
      throw error;
    }
  }

  /**
   * Get total count of NEOs in database
   */
  async getTotalNEOs() {
    return await Asteroid.countDocuments();
  }

  /**
   * Get count of potentially hazardous asteroids
   */
  async getHazardousCount() {
    return await Asteroid.countDocuments({
      isPotentiallyHazardous: true
    });
  }

  /**
   * Get upcoming close approaches for next 30 days
   */
  async getUpcomingApproaches(userId = null) {
    try {
      const today = new Date();
      const thirtyDaysFromNow = new Date(today);
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

      const query = {
        closeApproachDate: {
          $gte: today,
          $lte: thirtyDaysFromNow
        }
      };

      // If userId provided, only get user's watchlist asteroids
      if (userId) {
        const watchlist = await Watchlist.find({ userId });
        const asteroidIds = watchlist.map(w => w.asteroidId);
        query._id = { $in: asteroidIds };
      }

      return await Asteroid.find(query)
        .sort({ closeApproachDate: 1 })
        .limit(10)
        .select('name closeApproachDate missDistance riskScore');
    } catch (error) {
      console.error('❌ Error getting upcoming approaches:', error.message);
      throw error;
    }
  }

  /**
   * Get user's watchlist count
   */
  async getWatchlistCount(userId) {
    return await Watchlist.countDocuments({ userId });
  }

  /**
   * Get count of unread alerts for user
   */
  async getUnreadAlertCount(userId) {
    return await Alert.countDocuments({
      userId,
      isRead: false,
      isDismissed: false
    });
  }

  /**
   * Get critical alert count for user
   */
  async getCriticalAlertCount(userId) {
    return await Alert.countDocuments({
      userId,
      severity: 'CRITICAL',
      isDismissed: false
    });
  }

  /**
   * Get risk distribution across all asteroids
   */
  async getRiskDistribution() {
    try {
      const distribution = await Asteroid.aggregate([
        {
          $bucket: {
            groupBy: '$riskScore',
            boundaries: [0, 30, 50, 70, 100],
            default: 'unknown',
            output: {
              count: { $sum: 1 },
              asteroids: { $push: '$name' }
            }
          }
        },
        {
          $project: {
            range: {
              $switch: {
                branches: [
                  { case: { $eq: ['$_id', 0] }, then: 'LOW (0-30)' },
                  { case: { $eq: ['$_id', 30] }, then: 'MEDIUM (30-50)' },
                  { case: { $eq: ['$_id', 50] }, then: 'MEDIUM-HIGH (50-70)' },
                  { case: { $eq: ['$_id', 70] }, then: 'HIGH (70-100)' }
                ],
                default: 'Unknown'
              }
            },
            count: 1,
            sampleAsteroids: { $slice: ['$asteroids', 3] }
          }
        }
      ]);

      return distribution;
    } catch (error) {
      console.error('❌ Error getting risk distribution:', error.message);
      throw error;
    }
  }

  /**
   * Get top N riskiest asteroids
   */
  async getTopRiskyAsteroids(limit = 5) {
    try {
      return await Asteroid.find()
        .sort({ riskScore: -1 })
        .limit(limit)
        .select('name riskScore diameter missDistance isPotentiallyHazardous');
    } catch (error) {
      console.error('❌ Error getting top risky asteroids:', error.message);
      throw error;
    }
  }

  /**
   * Get average risk score across all asteroids
   */
  async getAverageRiskScore() {
    try {
      const result = await Asteroid.aggregate([
        {
          $group: {
            _id: null,
            avgScore: { $avg: '$riskScore' }
          }
        }
      ]);

      return result[0]?.avgScore ? Math.round(result[0].avgScore) : 0;
    } catch (error) {
      console.error('❌ Error getting average risk score:', error.message);
      throw error;
    }
  }

  /**
   * Get new asteroids discovered this week
   */
  async getNewAsteroidsThisWeek() {
    try {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return await Asteroid.countDocuments({
        lastUpdated: { $gte: sevenDaysAgo }
      });
    } catch (error) {
      console.error('❌ Error getting new asteroids this week:', error.message);
      throw error;
    }
  }

  /**
   * Get high-risk asteroid discoveries this month
   */
  async getHighRiskDiscoveriesThisMonth() {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      return await Asteroid.countDocuments({
        lastUpdated: { $gte: thirtyDaysAgo },
        riskScore: { $gte: 70 }
      });
    } catch (error) {
      console.error('❌ Error getting high-risk discoveries:', error.message);
      throw error;
    }
  }

  /**
   * Get user's personalized dashboard data
   */
  async getUserDashboard(userId) {
    try {
      const userId_obj = mongoose.Types.ObjectId(userId);

      const [watchlistAsteroids, recentAlerts, upcomingApproaches] = await Promise.all([
        this.getUserWatchlistWithRisk(userId),
        this.getRecentAlerts(userId, 5),
        this.getUpcomingApproaches(userId)
      ]);

      return {
        watchlist: {
          count: watchlistAsteroids.length,
          items: watchlistAsteroids.slice(0, 10),
          highRiskCount: watchlistAsteroids.filter(a => a.riskScore >= 70).length
        },
        recentAlerts,
        upcomingApproaches,
        lastUpdated: new Date()
      };
    } catch (error) {
      console.error('❌ Error getting user dashboard:', error.message);
      throw error;
    }
  }

  /**
   * Get user's watchlist with risk scores
   */
  async getUserWatchlistWithRisk(userId) {
    try {
      return await Watchlist.aggregate([
        { $match: { userId: mongoose.Types.ObjectId(userId) } },
        {
          $lookup: {
            from: 'asteroids',
            localField: 'asteroidId',
            foreignField: '_id',
            as: 'asteroid'
          }
        },
        { $unwind: '$asteroid' },
        {
          $project: {
            name: '$asteroid.name',
            riskScore: '$asteroid.riskScore',
            missDistance: '$asteroid.missDistance',
            closeApproachDate: '$asteroid.closeApproachDate',
            isPotentiallyHazardous: '$asteroid.isPotentiallyHazardous'
          }
        },
        { $sort: { riskScore: -1 } }
      ]);
    } catch (error) {
      console.error('❌ Error getting user watchlist:', error.message);
      throw error;
    }
  }

  /**
   * Get recent alerts for user
   */
  async getRecentAlerts(userId, limit = 5) {
    try {
      return await Alert.find({
        userId,
        isDismissed: false
      })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('asteroidName alertType severity message createdAt isRead');
    } catch (error) {
      console.error('❌ Error getting recent alerts:', error.message);
      throw error;
    }
  }
}

module.exports = new DashboardService();
