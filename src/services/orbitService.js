const Asteroid = require('../models/Asteroid');

class OrbitService {
  /**
   * Get detailed orbital information for visualization
   */
  async getOrbitData(asteroidId) {
    try {
      const asteroid = await Asteroid.findById(asteroidId);
      
      if (!asteroid) {
        throw new Error('Asteroid not found');
      }

      return {
        basic: {
          name: asteroid.name,
          nasaId: asteroid.nasaId,
          diameter: asteroid.diameter,
          isPotentiallyHazardous: asteroid.isPotentiallyHazardous
        },
        orbital: this.generateOrbitParameters(asteroid),
        approaches: this.formatCloseApproaches(asteroid.closeApproaches),
        riskProfile: this.generateRiskProfile(asteroid),
        visualization: this.generateVisualizationData(asteroid)
      };
    } catch (error) {
      console.error('❌ Error getting orbit data:', error.message);
      throw error;
    }
  }

  /**
   * Generate orbital parameters for 3D visualization
   */
  generateOrbitParameters(asteroid) {
    // Simplified orbital parameters based on NASA data
    // In a real system, you'd fetch detailed orbital elements from NASA
    
    const diameterKm = asteroid.diameter / 1000;
    const riskFactor = asteroid.riskScore / 100;
    
    return {
      // Semi-major axis (in AU) - estimated from miss distance
      semiMajorAxis: 1 + (asteroid.missDistance / 150000000), // Simplified calculation
      
      // Eccentricity (Earth's orbit = 0.0167)
      eccentricity: 0.2 + (riskFactor * 0.3),
      
      // Inclination (degrees)
      inclination: 10 + (riskFactor * 20),
      
      // Ascending node (degrees)
      ascendingNode: Math.random() * 360,
      
      // Argument of perihelion (degrees)
      argumentOfPerihelion: Math.random() * 360,
      
      // Mean anomaly (degrees)
      meanAnomaly: Math.random() * 360,
      
      // Period (years)
      orbitalPeriod: 1 + (riskFactor * 2),
      
      // Velocity relative to Earth
      relativeVelocity: asteroid.velocityKmsPerSec,
      
      // Size scale
      diameterKm: diameterKm
    };
  }

  /**
   * Format close approach data for display
   */
  formatCloseApproaches(closeApproaches = []) {
    if (!Array.isArray(closeApproaches) || closeApproaches.length === 0) {
      return [];
    }

    return closeApproaches.map((approach, index) => ({
      id: `approach_${index}`,
      date: approach.date,
      missDistanceKm: approach.missDistanceKm,
      missDistanceEarthRadii: (approach.missDistanceKm / 6371).toFixed(2),
      missDistanceLunarDistances: (approach.missDistanceKm / 384400).toFixed(3),
      velocityKmsPerSec: approach.velocityKmsPerSec,
      velocityKmPerHour: (approach.velocityKmsPerSec * 3600).toFixed(0),
      isCritical: approach.missDistanceKm < 6371 // Less than Earth's radius
    }));
  }

  /**
   * Generate comprehensive risk profile
   */
  generateRiskProfile(asteroid) {
    const riskScore = asteroid.riskScore;
    
    return {
      overallRisk: {
        score: riskScore,
        level: this.getRiskLevel(riskScore),
        percentage: riskScore
      },
      components: {
        sizeRisk: Math.min(40, (asteroid.diameter / 500) * 40),
        velocityRisk: Math.min(30, (asteroid.velocityKmsPerSec / 20) * 30),
        proximityRisk: Math.max(0, 20 - (asteroid.missDistance / 1000000) * 20),
        hazardRisk: asteroid.isPotentiallyHazardous ? 10 : 0
      },
      trend: this.calculateRiskTrend(asteroid),
      classification: {
        isPotentiallyHazardous: asteroid.isPotentiallyHazardous,
        diameter: asteroid.diameter,
        diameterCategory: this.getDiameterCategory(asteroid.diameter),
        velocityCategory: this.getVelocityCategory(asteroid.velocityKmsPerSec)
      }
    };
  }

  /**
   * Generate data for 3D visualization
   */
  generateVisualizationData(asteroid) {
    const orbitalParams = this.generateOrbitParameters(asteroid);
    
    return {
      '3dModel': {
        type: 'sphere',
        radius: Math.max(10, Math.min(100, asteroid.diameter / 1000)), // Scale for visualization
        color: this.getRiskColor(asteroid.riskScore),
        position: {
          x: 0,
          y: 0,
          z: 0
        },
        rotation: {
          speed: 0.01 + (Math.random() * 0.02)
        }
      },
      orbit: {
        semiMajorAxis: orbitalParams.semiMajorAxis * 100, // Scale for visualization (in units)
        eccentricity: orbitalParams.eccentricity,
        inclination: orbitalParams.inclination,
        color: this.getOrbitColor(asteroid.riskScore),
        opacity: 0.6
      },
      approach: {
        date: asteroid.closeApproachDate,
        distanceKm: asteroid.missDistance,
        distanceVisualization: Math.min(1000, asteroid.missDistance / 10000), // Normalized distance
        dangerZone: asteroid.missDistance < 6371 ? true : false,
        trajectory: {
          startPoint: { x: -50, y: 0, z: 0 },
          endPoint: { x: 50, y: 0, z: 0 },
          closestPoint: { x: 0, y: asteroid.missDistance / 1000, z: 0 }
        }
      },
      metadata: {
        nasaId: asteroid.nasaId,
        lastUpdated: asteroid.lastUpdated,
        dataQuality: 'high'
      }
    };
  }

  /**
   * Get risk level from score
   */
  getRiskLevel(score) {
    if (score < 30) return 'LOW';
    if (score < 70) return 'MEDIUM';
    return 'HIGH';
  }

  /**
   * Get risk-based color (for visualization)
   */
  getRiskColor(riskScore) {
    if (riskScore < 30) return '#00FF00'; // Green
    if (riskScore < 70) return '#FFA500'; // Orange
    return '#FF0000'; // Red
  }

  /**
   * Get orbit color based on risk
   */
  getOrbitColor(riskScore) {
    const level = this.getRiskLevel(riskScore);
    const colors = {
      'LOW': '#90EE90',
      'MEDIUM': '#FFD700',
      'HIGH': '#FF4500'
    };
    return colors[level] || '#CCCCCC';
  }

  /**
   * Classify asteroid by diameter
   */
  getDiameterCategory(diameterM) {
    if (diameterM < 50) return 'SMALL';
    if (diameterM < 500) return 'MEDIUM';
    if (diameterM < 1000) return 'LARGE';
    return 'VERY_LARGE';
  }

  /**
   * Classify asteroid by velocity
   */
  getVelocityCategory(velocityKmsPerSec) {
    if (velocityKmsPerSec < 10) return 'SLOW';
    if (velocityKmsPerSec < 15) return 'NORMAL';
    if (velocityKmsPerSec < 25) return 'FAST';
    return 'VERY_FAST';
  }

  /**
   * Calculate risk trend (simplified)
   */
  calculateRiskTrend(asteroid) {
    // In a real system, you'd compare with historical data
    // For now, return a simplified trend
    return {
      direction: 'stable',
      percentChange: 0,
      lastUpdated: asteroid.lastUpdated
    };
  }

  /**
   * Get detailed asteroid information
   */
  async getAsteroidDetail(asteroidId) {
    try {
      const asteroid = await Asteroid.findById(asteroidId);
      
      if (!asteroid) {
        throw new Error('Asteroid not found');
      }

      return {
        id: asteroid._id,
        name: asteroid.name,
        nasaId: asteroid.nasaId,
        physical: {
          diameter: {
            meters: asteroid.diameter,
            kilometers: (asteroid.diameter / 1000).toFixed(2),
            miles: (asteroid.diameter / 1609).toFixed(2)
          },
          isPotentiallyHazardous: asteroid.isPotentiallyHazardous
        },
        orbital: {
          velocity: {
            kmsPerSec: asteroid.velocityKmsPerSec,
            kmPerHour: (asteroid.velocityKmsPerSec * 3600).toFixed(0),
            milesPerHour: (asteroid.velocityKmsPerSec * 3600 * 0.621371).toFixed(0)
          },
          closeApproachDate: asteroid.closeApproachDate,
          missDistance: {
            kilometers: asteroid.missDistance,
            miles: (asteroid.missDistance * 0.621371).toFixed(0),
            earthRadii: (asteroid.missDistance / 6371).toFixed(2),
            lunarDistances: (asteroid.missDistance / 384400).toFixed(3)
          }
        },
        riskAnalysis: {
          score: asteroid.riskScore,
          level: this.getRiskLevel(asteroid.riskScore),
          components: {
            size: Math.min(40, (asteroid.diameter / 500) * 40).toFixed(2),
            velocity: Math.min(30, (asteroid.velocityKmsPerSec / 20) * 30).toFixed(2),
            proximity: Math.max(0, 20 - (asteroid.missDistance / 1000000) * 20).toFixed(2),
            hazardFlag: asteroid.isPotentiallyHazardous ? 10 : 0
          }
        },
        metadata: {
          nasaUrl: asteroid.nasaUrl,
          lastUpdated: asteroid.lastUpdated,
          discoveryDate: asteroid.discoveryDate || 'Unknown'
        }
      };
    } catch (error) {
      console.error('❌ Error getting asteroid detail:', error.message);
      throw error;
    }
  }
}

module.exports = new OrbitService();
