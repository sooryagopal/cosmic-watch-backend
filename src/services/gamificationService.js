/**
 * Gamification Service
 * Assigns fun, engaging labels to asteroids based on their characteristics
 * Examples: "Speed Demon", "Close-Call", "Gentle Giant", etc.
 */

class GamificationService {
  /**
   * Generate gamified labels for an asteroid
   * @param {Object} asteroid - Asteroid object with properties
   * @returns {Array<string>} Array of applicable labels
   */
  static generateLabels(asteroid) {
    const labels = [];

    // Extract properties with defaults
    const velocity = asteroid.relativeVelocity || 0;
    const missDistance = asteroid.missDistance || Infinity;
    const diameter = asteroid.estimatedDiameterMax || 0;
    const mlRiskScore = asteroid.mlRiskScore || 0;

    // Speed Demon: velocity > 25 km/s
    if (velocity > 25) {
      labels.push('Speed Demon');
    }

    // Close-Call: miss distance < 0.01 AU (1.5 million km)
    if (missDistance < 0.01) {
      labels.push('Close-Call');
    }

    // Gentle Giant: large diameter but low risk
    if (diameter > 1000 && mlRiskScore < 30) {
      labels.push('Gentle Giant');
    }

    // Silent Flyer: large asteroid with minimal visibility
    if (diameter > 500 && velocity < 15) {
      labels.push('Silent Flyer');
    }

    // Hazard Alert: high risk score
    if (mlRiskScore > 70) {
      labels.push('Hazard Alert');
    }

    // Swift Visitor: fast but low risk
    if (velocity > 30 && mlRiskScore < 40) {
      labels.push('Swift Visitor');
    }

    // Tiny Tumbler: very small asteroid
    if (diameter > 0 && diameter < 50) {
      labels.push('Tiny Tumbler');
    }

    // Ancient Wanderer: high orbital eccentricity (would need orbital data)
    if (asteroid.orbitalElements && asteroid.orbitalElements.eccentricity > 0.8) {
      labels.push('Ancient Wanderer');
    }

    return [...new Set(labels)]; // Remove duplicates
  }

  /**
   * Update labels for an asteroid
   * @param {Object} asteroidDoc - Mongoose asteroid document
   * @returns {Promise<Object>} Updated asteroid
   */
  static async updateLabels(asteroidDoc) {
    const newLabels = this.generateLabels(asteroidDoc);
    asteroidDoc.gamifiedLabels = newLabels;
    return await asteroidDoc.save();
  }

  /**
   * Get label color for frontend display
   * @param {string} label - Label name
   * @returns {string} Color hex code
   */
  static getLabelColor(label) {
    const colorMap = {
      'Speed Demon': '#FF6B6B',      // Red
      'Close-Call': '#FF8C42',       // Orange
      'Gentle Giant': '#4ECDC4',     // Teal
      'Silent Flyer': '#95E1D3',     // Light Teal
      'Hazard Alert': '#E74C3C',     // Dark Red
      'Swift Visitor': '#F39C12',    // Gold
      'Tiny Tumbler': '#A8E6CF',     // Light Green
      'Ancient Wanderer': '#DDA15E', // Brown
    };
    return colorMap[label] || '#9B9B9B'; // Default gray
  }

  /**
   * Get label description for tooltip
   * @param {string} label - Label name
   * @returns {string} Human-readable description
   */
  static getLabelDescription(label) {
    const descriptions = {
      'Speed Demon': 'Moving at extreme velocity (>25 km/s)',
      'Close-Call': 'Making a very close approach to Earth (<0.01 AU)',
      'Gentle Giant': 'Large size but poses minimal threat',
      'Silent Flyer': 'Large asteroid with slow approach',
      'Hazard Alert': 'High risk score - requires monitoring',
      'Swift Visitor': 'Fast-moving but low-risk asteroid',
      'Tiny Tumbler': 'Relatively small asteroid',
      'Ancient Wanderer': 'Highly eccentric orbit - unusual trajectory',
    };
    return descriptions[label] || 'Special asteroid characteristic';
  }

  /**
   * Batch update labels for multiple asteroids
   * @param {Array<Object>} asteroids - Array of asteroid documents
   * @returns {Promise<Array>} Updated asteroids
   */
  static async batchUpdateLabels(asteroids) {
    const updatePromises = asteroids.map(asteroid =>
      this.updateLabels(asteroid)
    );
    return await Promise.all(updatePromises);
  }

  /**
   * Get all unique labels used in system
   * @param {Object} Asteroid - Mongoose Asteroid model
   * @returns {Promise<Array>} All unique labels
   */
  static async getAllLabels(Asteroid) {
    const result = await Asteroid.aggregate([
      { $unwind: '$gamifiedLabels' },
      { $group: { _id: '$gamifiedLabels', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    return result.map(item => ({
      label: item._id,
      count: item.count,
      color: this.getLabelColor(item._id),
      description: this.getLabelDescription(item._id),
    }));
  }
}

module.exports = GamificationService;
