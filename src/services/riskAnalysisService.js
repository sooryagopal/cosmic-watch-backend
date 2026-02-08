/**
 * Risk Analysis Engine
 * Deterministic logic for categorizing asteroid risk
 * 
 * Risk Factors:
 * 1. Diameter: Larger asteroids pose higher risk
 * 2. Velocity: Faster objects have more impact energy
 * 3. Miss Distance: Closer approaches are riskier
 * 4. Hazard Flag: NASA's classification
 */

class RiskAnalysisService {
  /**
   * Calculate risk level for an asteroid
   * @param {Object} asteroidData - Asteroid data from NASA API
   * @returns {string} - 'LOW', 'MEDIUM', or 'HIGH'
   */
  calculateRiskLevel(asteroidData) {
    const {
      estimatedDiameterMean = 0,
      relativeVelocity = 0,
      missDistance = Number.MAX_SAFE_INTEGER,
      isPotentiallyHazardous = false,
    } = asteroidData;

    let riskScore = 0;

    // 1. Diameter factor (0-40 points)
    // 0-100m: 0 pts, 100-500m: 15 pts, 500m+: 40 pts
    if (estimatedDiameterMean >= 500) {
      riskScore += 40;
    } else if (estimatedDiameterMean >= 100) {
      riskScore += 15;
    }

    // 2. Velocity factor (0-30 points)
    // 0-20 km/s: 0 pts, 20-40 km/s: 15 pts, 40+ km/s: 30 pts
    if (relativeVelocity >= 40) {
      riskScore += 30;
    } else if (relativeVelocity >= 20) {
      riskScore += 15;
    }

    // 3. Miss Distance factor (0-20 points)
    // Based on lunar distance (384,400 km)
    // Miss > 384,400 km: 0 pts
    // Miss 0-384,400 km: 10 pts
    // Miss < 3,844 km (1% of lunar distance): 20 pts
    const lunarDistance = 384400;
    if (missDistance < 3844) {
      riskScore += 20;
    } else if (missDistance < lunarDistance) {
      riskScore += 10;
    }

    // 4. NASA Hazard Classification (0-10 points)
    if (isPotentiallyHazardous) {
      riskScore += 10;
    }

    // Determine risk level based on score
    // 0-30: LOW, 30-70: MEDIUM, 70+: HIGH
    if (riskScore >= 70) {
      return 'HIGH';
    } else if (riskScore >= 30) {
      return 'MEDIUM';
    } else {
      return 'LOW';
    }
  }

  /**
   * Get risk analysis details for frontend
   * @param {Object} asteroidData
   * @returns {Object} - Detailed risk assessment
   */
  getRiskAssessment(asteroidData) {
    const riskLevel = this.calculateRiskLevel(asteroidData);

    return {
      riskLevel,
      factors: {
        diameter: asteroidData.estimatedDiameterMean || 0,
        velocity: asteroidData.relativeVelocity || 0,
        missDistance: asteroidData.missDistance || null,
        isPotentiallyHazardous: asteroidData.isPotentiallyHazardous || false,
      },
      description: this.getRiskDescription(riskLevel),
    };
  }

  getRiskDescription(riskLevel) {
    const descriptions = {
      LOW: 'Low risk - Safe distance and/or small size',
      MEDIUM: 'Medium risk - Monitor closely, moderate size or velocity',
      HIGH: 'High risk - Large size, high velocity, or close approach',
    };
    return descriptions[riskLevel] || 'Unknown risk';
  }
}

module.exports = new RiskAnalysisService();
