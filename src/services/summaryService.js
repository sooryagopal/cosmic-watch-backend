/**
 * Summary Service
 * Generates educational, human-readable summaries for asteroids
 * Caches summaries with 7-day TTL for performance
 */

class SummaryService {
  // Cache duration in milliseconds (7 days)
  static CACHE_DURATION = 7 * 24 * 60 * 60 * 1000;

  /**
   * Generate a human-readable summary for an asteroid
   * @param {Object} asteroid - Asteroid object
   * @returns {string} Formatted summary
   */
  static generateSummary(asteroid) {
    const parts = [];

    // Basic identification
    parts.push(`# Asteroid: ${asteroid.name}`);

    // Size information
    if (asteroid.estimatedDiameterMean) {
      const diameter = asteroid.estimatedDiameterMean;
      const scale = this.getDiameterScale(diameter);
      parts.push(
        `## Size\nEstimated diameter: **${diameter.toFixed(2)} km** (${scale})`
      );
    }

    // Velocity information
    if (asteroid.relativeVelocity) {
      const velocity = asteroid.relativeVelocity;
      const comparison = this.getVelocityComparison(velocity);
      parts.push(
        `## Speed\nRelative velocity: **${velocity.toFixed(2)} km/s** (${comparison})`
      );
    }

    // Distance and approach information
    if (asteroid.missDistance) {
      const distance = asteroid.missDistance;
      const au = distance / 149_597_870.7; // Convert km to AU
      const safety = this.getSafetyAssessment(au);
      parts.push(
        `## Approach Distance\nClosest approach: **${au.toFixed(6)} AU** (${distance.toLocaleString()} km)
${safety}`
      );
    }

    // Risk assessment
    parts.push(`## Risk Level\n**${asteroid.mlRiskLabel || 'UNKNOWN'}** (Score: ${asteroid.mlRiskScore || 'N/A'}%)`);

    // Hazard status
    if (asteroid.isPotentiallyHazardous) {
      parts.push(
        '\n⚠️ **Potentially Hazardous Asteroid (PHA)**\nMeets criteria for close approach and sufficient size.'
      );
    } else {
      parts.push(
        '\n✅ **Not classified as potentially hazardous** based on current NASA data.'
      );
    }

    // Educational note
    parts.push(
      '\n---\n**About This Data**: Information sourced from NASA\'s Planetary Data System. Risk assessments are educational estimates based on orbital mechanics and machine learning models.'
    );

    return parts.join('\n\n');
  }

  /**
   * Get human-friendly diameter description
   * @param {number} diameter - Diameter in km
   * @returns {string} Scale description
   */
  static getDiameterScale(diameter) {
    if (diameter < 0.1) return 'Dust particle';
    if (diameter < 1) return 'Very small (pebble-sized)';
    if (diameter < 10) return 'Small (building-sized)';
    if (diameter < 100) return 'Medium (mountain-sized)';
    if (diameter < 1000) return 'Large (country-sized)';
    return 'Very large (continental-scale)';
  }

  /**
   * Get velocity comparison
   * @param {number} velocity - Velocity in km/s
   * @returns {string} Comparison description
   */
  static getVelocityComparison(velocity) {
    // For reference: Earth orbital velocity is ~30 km/s
    if (velocity < 10) return 'Slower than Earth\'s orbit';
    if (velocity < 20) return 'Comparable to Earth\'s orbit (~30 km/s)';
    if (velocity < 40) return 'Faster than Earth\'s orbit';
    if (velocity < 70) return 'Very fast approach';
    return 'Extremely fast (>70 km/s)';
  }

  /**
   * Get safety assessment based on miss distance
   * @param {number} au - Distance in Astronomical Units
   * @returns {string} Safety assessment
   */
  static getSafetyAssessment(au) {
    if (au < 0.00001) return '🔴 **CRITICAL**: Extremely close approach';
    if (au < 0.0001) return '🟠 **VERY CLOSE**: Extraordinarily close pass';
    if (au < 0.001) return '🟡 **CLOSE**: Well within asteroid belt distances';
    if (au < 0.01) return '🟢 **MODERATE**: Within common near-Earth distances';
    if (au < 0.1) return '✅ **SAFE**: Substantial distance from Earth';
    return '✅ **VERY SAFE**: Extremely distant pass';
  }

  /**
   * Get or create cached summary for asteroid
   * @param {Object} asteroidDoc - Mongoose asteroid document
   * @param {boolean} forceRefresh - Force regeneration even if cached
   * @returns {Promise<string>} Summary text
   */
  static async getCachedSummary(asteroidDoc, forceRefresh = false) {
    // Check if valid cache exists
    if (
      !forceRefresh &&
      asteroidDoc.cachedSummary &&
      asteroidDoc.cachedSummary.expiresAt &&
      new Date() < asteroidDoc.cachedSummary.expiresAt
    ) {
      return asteroidDoc.cachedSummary.content;
    }

    // Generate new summary
    const summary = this.generateSummary(asteroidDoc);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.CACHE_DURATION);

    // Update cache in database
    asteroidDoc.cachedSummary = {
      content: summary,
      generatedAt: now,
      expiresAt: expiresAt,
    };

    await asteroidDoc.save();
    return summary;
  }

  /**
   * Batch generate summaries for multiple asteroids
   * @param {Array<Object>} asteroids - Array of asteroid documents
   * @param {boolean} forceRefresh - Force regeneration
   * @returns {Promise<Object>} Map of asteroidId -> summary
   */
  static async batchGetSummaries(asteroids, forceRefresh = false) {
    const summaries = {};
    await Promise.all(
      asteroids.map(async asteroid => {
        summaries[asteroid._id] = await this.getCachedSummary(
          asteroid,
          forceRefresh
        );
      })
    );
    return summaries;
  }

  /**
   * Clear expired caches
   * @param {Object} Asteroid - Mongoose Asteroid model
   * @returns {Promise<Object>} Update result
   */
  static async clearExpiredCaches(Asteroid) {
    return await Asteroid.updateMany(
      {
        'cachedSummary.expiresAt': { $lt: new Date() },
      },
      {
        $set: {
          cachedSummary: null,
        },
      }
    );
  }
}

module.exports = SummaryService;
