const dashboardService = require('../services/dashboardService');

/**
 * @route GET /api/dashboard/summary
 * @desc Get overall dashboard summary (total NEOs, hazardous count, etc.)
 */
exports.getGlobalSummary = async (req, res) => {
  try {
    const summary = await dashboardService.getDashboardSummary(req.user.id);
    
    res.json({
      success: true,
      data: summary,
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
 * @route GET /api/dashboard/user
 * @desc Get personalized user dashboard
 */
exports.getUserDashboard = async (req, res) => {
  try {
    const dashboard = await dashboardService.getUserDashboard(req.user.id);
    
    res.json({
      success: true,
      data: dashboard,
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
 * @route GET /api/dashboard/risk-distribution
 * @desc Get risk distribution across all asteroids
 */
exports.getRiskDistribution = async (req, res) => {
  try {
    const distribution = await dashboardService.getRiskDistribution();
    
    res.json({
      success: true,
      data: distribution,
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
 * @route GET /api/dashboard/top-risky
 * @desc Get top riskiest asteroids
 */
exports.getTopRisky = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const asteroids = await dashboardService.getTopRiskyAsteroids(
      Math.min(parseInt(limit), 50)
    );
    
    res.json({
      success: true,
      data: asteroids,
      count: asteroids.length,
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
 * @route GET /api/dashboard/upcoming-approaches
 * @desc Get upcoming close approaches
 */
exports.getUpcomingApproaches = async (req, res) => {
  try {
    const approaches = await dashboardService.getUpcomingApproaches(req.user.id);
    
    res.json({
      success: true,
      data: approaches,
      count: approaches.length,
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
 * @route GET /api/dashboard/stats
 * @desc Get detailed dashboard statistics
 */
exports.getStats = async (req, res) => {
  try {
    const [
      totalNEOs,
      hazardousCount,
      avgRiskScore,
      newThisWeek,
      newHighRiskThisMonth,
      watchlistCount
    ] = await Promise.all([
      dashboardService.getTotalNEOs(),
      dashboardService.getHazardousCount(),
      dashboardService.getAverageRiskScore(),
      dashboardService.getNewAsteroidsThisWeek(),
      dashboardService.getHighRiskDiscoveriesThisMonth(),
      dashboardService.getWatchlistCount(req.user.id)
    ]);

    res.json({
      success: true,
      data: {
        database: {
          totalNEOs,
          hazardousCount,
          hazardousPercentage: ((hazardousCount / totalNEOs) * 100).toFixed(2),
          averageRiskScore: avgRiskScore
        },
        recent: {
          newAsteroidsThisWeek: newThisWeek,
          newHighRiskThisMonth: newHighRiskThisMonth
        },
        user: {
          watchlistItems: watchlistCount
        }
      },
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
