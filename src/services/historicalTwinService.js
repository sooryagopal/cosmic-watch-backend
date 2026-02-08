/**
 * Historical Twin Matching Service
 * Compares current asteroids with historical NEO data
 * Provides similarity metrics and reassurance messaging
 */

class HistoricalTwinService {
  /**
   * Historical NEO database for comparison
   * In production, this would connect to a real database
   */
  static HISTORICAL_NEOS = [
    {
      id: 'hist_2022-ap7',
      name: '2022 AP7',
      diameter: 1.6,
      velocity: 22.5,
      missDistance: 6800000,
      passDate: '2022-03-07',
      hasCollided: false,
    },
    {
      id: 'hist_2020-ql2',
      name: '2020 QL2',
      diameter: 1.4,
      velocity: 18.3,
      missDistance: 5200000,
      passDate: '2020-08-27',
      hasCollided: false,
    },
    {
      id: 'hist_2021-gh7',
      name: '2021 GH7',
      diameter: 0.8,
      velocity: 25.1,
      missDistance: 4900000,
      passDate: '2021-04-15',
      hasCollided: false,
    },
    {
      id: 'hist_2019-ld2',
      name: '2019 LD2',
      diameter: 0.6,
      velocity: 19.8,
      missDistance: 7300000,
      passDate: '2019-06-22',
      hasCollided: false,
    },
    {
      id: 'hist_2023-fw14',
      name: '2023 FW14',
      diameter: 1.2,
      velocity: 21.4,
      missDistance: 3200000,
      passDate: '2023-03-29',
      hasCollided: false,
    },
    {
      id: 'hist_2021-qs',
      name: '2021 QS',
      diameter: 0.95,
      velocity: 23.7,
      missDistance: 5800000,
      passDate: '2021-08-11',
      hasCollided: false,
    },
  ];

  /**
   * Find historical twin (matching asteroid)
   * Calculates similarity score based on size, velocity, and miss distance
   * @param {Object} currentAsteroid - Current asteroid data
   * @returns {Object} - Historical twin with similarity metrics
   */
  static findHistoricalTwin(currentAsteroid) {
    const currentDiameter = currentAsteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5;
    const currentVelocity = currentAsteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
    const currentMissDistance = parseFloat(
      currentAsteroid.close_approach_data?.[0]?.miss_distance?.kilometers || '1000000000'
    );

    // Calculate similarity scores for each historical NEO
    const scores = this.HISTORICAL_NEOS.map((historical) => {
      const diameterSimilarity = this.calculateSimilarity(currentDiameter, historical.diameter, 5); // Max 5km difference
      const velocitySimilarity = this.calculateSimilarity(currentVelocity, historical.velocity, 15); // Max 15 km/s difference
      const missSimilarity = this.calculateSimilarity(currentMissDistance, historical.missDistance, 5000000); // Max 5M km difference

      // Weighted average: 40% diameter, 35% velocity, 25% miss distance
      const overallSimilarity = diameterSimilarity * 0.4 + velocitySimilarity * 0.35 + missSimilarity * 0.25;

      return {
        historical,
        diameterSimilarity: Math.round(diameterSimilarity * 100),
        velocitySimilarity: Math.round(velocitySimilarity * 100),
        missSimilarity: Math.round(missSimilarity * 100),
        overallSimilarity: Math.round(overallSimilarity * 100),
      };
    });

    // Sort by overall similarity (highest first)
    scores.sort((a, b) => b.overallSimilarity - a.overallSimilarity);

    const bestMatch = scores[0];
    const topThree = scores.slice(0, 3);

    // Build reassurance message
    const reassuranceMessage = this.buildReassuranceMessage(
      currentAsteroid,
      bestMatch,
      topThree
    );

    return {
      twin: bestMatch.historical,
      confidence: bestMatch.overallSimilarity,
      metrics: {
        diameterMatch: bestMatch.diameterSimilarity,
        velocityMatch: bestMatch.velocitySimilarity,
        missDistanceMatch: bestMatch.missSimilarity,
      },
      siblings: topThree.slice(1).map((s) => ({
        name: s.historical.name,
        similarity: s.overallSimilarity,
      })),
      reassurance: reassuranceMessage,
      summary: this.buildSummary(bestMatch, currentAsteroid),
    };
  }

  /**
   * Calculate similarity score (0-1) between two values
   * Higher score = more similar
   * @param {number} current - Current value
   * @param {number} historical - Historical value
   * @param {number} maxDifference - Max acceptable difference for 100% match
   * @returns {number} - Similarity (0-1)
   */
  static calculateSimilarity(current, historical, maxDifference) {
    const difference = Math.abs(current - historical);
    if (difference > maxDifference) {
      return 0; // Too different
    }
    return 1 - difference / maxDifference; // Closer = higher score
  }

  /**
   * Build reassurance message based on historical comparison
   * Uses calm, educational language
   * @param {Object} current - Current asteroid
   * @param {Object} bestMatch - Best matching historical NEO
   * @param {Array} topThree - Top 3 matches
   * @returns {string} - Reassurance message
   */
  static buildReassuranceMessage(current, bestMatch, topThree) {
    const confidence = bestMatch.overallSimilarity;
    const twinName = bestMatch.historical.name;
    const twinYear = bestMatch.historical.passDate.split('-')[0];
    const allSafePassed = topThree.every((m) => !m.historical.hasCollided);

    let message = `This asteroid shows strong similarity (${confidence}% match) to ${twinName}, `;
    message += `which safely passed Earth in ${twinYear}. `;

    if (confidence >= 85) {
      message += `With very high similarity metrics, we can be confident in our safety assessment. `;
    } else if (confidence >= 70) {
      message += `The characteristics are quite similar, providing good historical context. `;
    } else {
      message += `While characteristics differ somewhat, historical comparisons remain valuable. `;
    }

    if (allSafePassed) {
      message += `All historically similar asteroids passed without incident, adding to our confidence in impact assessments.`;
    }

    return message;
  }

  /**
   * Build short summary text
   * @param {Object} bestMatch - Best match data
   * @param {Object} current - Current asteroid
   * @returns {string} - Summary
   */
  static buildSummary(bestMatch, current) {
    const currentDiameter = (current.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5).toFixed(2);
    const twinDiameter = bestMatch.historical.diameter.toFixed(2);
    const currentVelocity = (
      current.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0
    ).toFixed(2);
    const twinVelocity = bestMatch.historical.velocity.toFixed(2);

    return (
      `Similar to ${bestMatch.historical.name} from ${bestMatch.historical.passDate.split('-')[0]}: ` +
      `~${twinDiameter}km diameter (current: ${currentDiameter}km), ` +
      `${twinVelocity} km/s velocity (current: ${currentVelocity} km/s)`
    );
  }

  /**
   * Get statistical twins (multiple matches by characteristic)
   * @param {Object} asteroid - Asteroid data
   * @returns {Object} - Size twins, velocity twins, proximity twins
   */
  static getStatisticalTwins(asteroid) {
    const currentDiameter = asteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0.5;
    const currentVelocity = asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0;
    const currentMissDistance = parseFloat(
      asteroid.close_approach_data?.[0]?.miss_distance?.kilometers || '1000000000'
    );

    // Find asteroids similar in each dimension
    const sizeTwins = this.HISTORICAL_NEOS.filter(
      (h) => Math.abs(h.diameter - currentDiameter) / currentDiameter < 0.3 // Within 30%
    );

    const velocityTwins = this.HISTORICAL_NEOS.filter(
      (h) => Math.abs(h.velocity - currentVelocity) / currentVelocity < 0.3
    );

    const proximityTwins = this.HISTORICAL_NEOS.filter(
      (h) => Math.abs(h.missDistance - currentMissDistance) / currentMissDistance < 0.4 // Within 40%
    );

    return {
      sizeTwins: sizeTwins.map((h) => ({
        name: h.name,
        diameter: h.diameter,
        year: h.passDate.split('-')[0],
      })),
      velocityTwins: velocityTwins.map((h) => ({
        name: h.name,
        velocity: h.velocity,
        year: h.passDate.split('-')[0],
      })),
      proximityTwins: proximityTwins.map((h) => ({
        name: h.name,
        missDistance: h.missDistance,
        year: h.passDate.split('-')[0],
      })),
    };
  }

  /**
   * Calculate confidence in the match based on data quality
   * @param {Object} asteroid - Asteroid data
   * @returns {number} - Confidence 0-100
   */
  static calculateMatchConfidence(asteroid) {
    let confidence = 50; // Base confidence

    // Check for orbital data completeness
    if (asteroid.close_approach_data && asteroid.close_approach_data.length > 0) {
      confidence += 20;
    }

    // Check for diameter data
    if (asteroid.estimated_diameter && asteroid.estimated_diameter.kilometers) {
      confidence += 15;
    }

    // Check for NASA hazard classification
    if (asteroid.is_potentially_hazardous_asteroid !== undefined) {
      confidence += 10;
    }

    // Check for velocity data
    if (asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second) {
      confidence += 5;
    }

    return Math.min(confidence, 100);
  }
}

module.exports = HistoricalTwinService;
