/**
 * What-If Simulation Service
 * Educational impact simulations for asteroids
 * Calculates hypothetical impact scenarios with appropriate disclaimers
 */

class SimulationService {
  // Physical constants
  static EARTH_RADIUS_KM = 6371;
  static KINETIC_ENERGY_CONSTANT = 0.5; // Simplified for asteroid impacts

  /**
   * Generate comprehensive what-if impact scenario
   * @param {Object} asteroid - Asteroid object
   * @returns {Object} Impact simulation data
   */
  static generateImpactScenario(asteroid) {
    const scenario = {
      disclaimer:
        '⚠️ EDUCATIONAL SIMULATION ONLY - This is a hypothetical "what-if" scenario. Actual impact outcomes depend on many factors not modeled here.',
      asteroidName: asteroid.name,
      diameter: asteroid.estimatedDiameterMean || 0,
      velocity: asteroid.relativeVelocity || 0,
      
      // Calculate impact energy
      energy: this.calculateImpactEnergy(
        asteroid.estimatedDiameterMean || 0,
        asteroid.relativeVelocity || 0
      ),
      
      // Determine impact type
      impactType: this.getImpactType(asteroid),
      
      // Regional effects
      regionalEffects: this.calculateRegionalEffects(
        asteroid.estimatedDiameterMean || 0
      ),
      
      // Global effects
      globalEffects: this.calculateGlobalEffects(
        asteroid.estimatedDiameterMean || 0
      ),
      
      // Crater formation
      craterSize: this.calculateCraterSize(asteroid.estimatedDiameterMean || 0),
      
      // Affected area
      affectedArea: this.calculateAffectedArea(asteroid.estimatedDiameterMean || 0),
      
      // Comparison references
      comparisons: this.getHistoricalComparisons(
        asteroid.estimatedDiameterMean || 0
      ),
    };

    return scenario;
  }

  /**
   * Calculate kinetic energy of asteroid impact
   * Energy = 0.5 * mass * velocity^2
   * Simplified: assume density of 2.3 g/cm³ (typical asteroid)
   * @param {number} diameterKm - Asteroid diameter in km
   * @param {number} velocityKmS - Impact velocity in km/s
   * @returns {Object} Energy in various units
   */
  static calculateImpactEnergy(diameterKm, velocityKmS) {
    if (!diameterKm || diameterKm === 0) {
      return {
        megatons: 0,
        joules: 0,
        hiroshimaBombs: 0,
        magnitude: 'Negligible',
      };
    }

    // Volume of sphere: 4/3 * pi * r³
    const radiusKm = diameterKm / 2;
    const volumeKm3 = (4 / 3) * Math.PI * Math.pow(radiusKm, 3);

    // Convert to cm³ and calculate mass
    // Density: 2.3 g/cm³ (typical asteroid)
    const volumeCm3 = volumeKm3 * Math.pow(1e5, 3);
    const massGrams = volumeCm3 * 2.3;
    const massKg = massGrams / 1000;

    // Convert velocity to m/s
    const velocityMs = velocityKmS * 1000;

    // Calculate kinetic energy: E = 0.5 * m * v²
    const energyJoules = 0.5 * massKg * Math.pow(velocityMs, 2);

    // Convert to megatons (1 megaton TNT = 4.184e15 joules)
    const megatons = energyJoules / 4.184e15;

    // 1 Hiroshima bomb ≈ 0.015 megatons
    const hiroshimaBombs = megatons / 0.015;

    return {
      megatons: Math.round(megatons),
      joules: energyJoules.toExponential(2),
      hiroshimaBombs: Math.round(hiroshimaBombs),
      magnitude: this.getEnergyMagnitude(megatons),
    };
  }

  /**
   * Get energy magnitude classification
   * @param {number} megatons - Energy in megatons
   * @returns {string} Magnitude description
   */
  static getEnergyMagnitude(megatons) {
    if (megatons < 0.001) return 'Negligible';
    if (megatons < 0.01) return 'Small';
    if (megatons < 0.1) return 'Moderate';
    if (megatons < 1) return 'Significant';
    if (megatons < 10) return 'Major';
    if (megatons < 100) return 'Severe';
    if (megatons < 1000) return 'Catastrophic';
    return 'Extinction-Level';
  }

  /**
   * Determine impact type based on asteroid characteristics
   * @param {Object} asteroid - Asteroid object
   * @returns {string} Impact type description
   */
  static getImpactType(asteroid) {
    const diameter = asteroid.estimatedDiameterMean || 0;
    const velocity = asteroid.relativeVelocity || 0;

    // Default Earth impact velocity ranges from 12-72 km/s
    const actualVelocity = velocity > 0 ? velocity : 20; // Default to 20 km/s

    if (diameter < 0.05) {
      return `Airburst (${diameter}m asteroid): Explosion in upper atmosphere`;
    } else if (diameter < 1) {
      return `Small Explosion (${diameter.toFixed(2)}m asteroid): Regional blast effects`;
    } else if (diameter < 10) {
      return `Impact Crater (${diameter.toFixed(1)}m asteroid): Local to regional destruction`;
    } else if (diameter < 100) {
      return `Large Impact (${diameter.toFixed(0)}m asteroid): Continental-scale effects`;
    } else {
      return `Extinction Event (${diameter.toFixed(0)}m asteroid): Global catastrophe`;
    }
  }

  /**
   * Calculate regional effects
   * @param {number} diameterKm - Asteroid diameter
   * @returns {Array<string>} List of regional effects
   */
  static calculateRegionalEffects(diameterKm) {
    const effects = [];

    if (diameterKm < 0.05) {
      effects.push('Bright fireball visible over ~100 km radius');
      effects.push('Sonic boom audible in nearby regions');
    } else if (diameterKm < 1) {
      effects.push('Widespread blast effects up to 50+ km from impact');
      effects.push('Forest fires and vegetation damage');
      effects.push('Pressure waves destroy buildings');
      effects.push('Tsunamis if ocean impact (100+ meter waves)');
    } else if (diameterKm < 10) {
      effects.push('Massive crater with ejecta reaching 50+ km altitude');
      effects.push('Continent-wide earthquake effects');
      effects.push('Climate-altering dust and soot injection');
      effects.push('Regional darkness lasting weeks');
    } else {
      effects.push('Global atmospheric effects');
      effects.push('Severe climate disruption');
      effects.push('Massive extinction-level impact');
    }

    return effects;
  }

  /**
   * Calculate global effects
   * @param {number} diameterKm - Asteroid diameter
   * @returns {Array<string>} List of global effects
   */
  static calculateGlobalEffects(diameterKm) {
    const effects = [];

    if (diameterKm >= 1) {
      effects.push('Dust injection into stratosphere');
      effects.push('Global temperature drop (dust winter effect)');
      effects.push('Agricultural disruption and famine risk');
    }

    if (diameterKm >= 10) {
      effects.push('Year-long global darkness possible');
      effects.push('Mass extinction of large fauna');
      effects.push('Widespread ecosystem collapse');
      effects.push('Societal disruption and potential collapse');
    }

    if (diameterKm >= 100) {
      effects.push('Extinction-level event similar to K-Pg extinction');
      effects.push('Potential extinction of 90%+ of all species');
      effects.push('Complete reset of civilization');
    }

    return effects;
  }

  /**
   * Calculate crater size
   * @param {number} diameterKm - Asteroid diameter
   * @returns {Object} Crater dimensions
   */
  static calculateCraterSize(diameterKm) {
    if (diameterKm === 0) {
      return { diameter: 0, depth: 0, estimateNote: 'No crater formation' };
    }

    // Empirical formula: Crater diameter ≈ 10-20x asteroid diameter
    const craterDiameter = diameterKm * 15;

    // Crater depth approximately 1/3 to 1/2 of diameter
    const craterDepth = craterDiameter / 3;

    // Volume of crater (rough cone approximation)
    const volume = (Math.PI / 3) * Math.pow(craterDiameter / 2, 2) * craterDepth;

    return {
      diameter: craterDiameter.toFixed(1),
      diameterUnit: 'km',
      depth: craterDepth.toFixed(1),
      depthUnit: 'km',
      volume: volume.toFixed(1),
      volumeUnit: 'km³',
      estimateNote: 'Simplified crater model (actual size varies with geology)',
    };
  }

  /**
   * Calculate affected area (blast radius)
   * @param {number} diameterKm - Asteroid diameter
   * @returns {Object} Affected area data
   */
  static calculateAffectedArea(diameterKm) {
    if (diameterKm === 0) {
      return { blastRadius: 0, affectedArea: 0, description: 'Negligible' };
    }

    // Blast radius empirical formula (varies by impact angle, surface type, etc.)
    // Simplified: radius ≈ 100 * (diameter in km)^0.3
    const blastRadiusKm = 100 * Math.pow(diameterKm, 0.3);
    const affectedAreaKm2 = Math.PI * Math.pow(blastRadiusKm, 2);

    return {
      blastRadius: blastRadiusKm.toFixed(1),
      blastRadiusUnit: 'km',
      affectedArea: affectedAreaKm2.toFixed(1),
      affectedAreaUnit: 'km²',
      affectedAreaDescription: this.getAreaDescription(affectedAreaKm2),
    };
  }

  /**
   * Get human-readable area description
   * @param {number} areaKm2 - Area in km²
   * @returns {string} Description
   */
  static getAreaDescription(areaKm2) {
    if (areaKm2 < 1) return 'Smaller than a city';
    if (areaKm2 < 100) return 'Small city size';
    if (areaKm2 < 1000) return 'Metropolitan area size';
    if (areaKm2 < 10000) return 'State/province size';
    if (areaKm2 < 100000) return 'Country size';
    if (areaKm2 < 1000000) return 'Continental scale';
    return 'Planetary scale';
  }

  /**
   * Get historical comparisons
   * @param {number} diameterKm - Asteroid diameter
   * @returns {Array<Object>} Historical event comparisons
   */
  static getHistoricalComparisons(diameterKm) {
    const comparisons = [];

    // Add comparisons based on size
    if (diameterKm < 0.1) {
      comparisons.push({
        event: 'Tunguska-like event (1908)',
        diameter: 0.06,
        energy: '10-15 megatons',
        damage: 'Flattened 80 million trees over 2,000 km²',
      });
    }

    if (diameterKm >= 0.1 && diameterKm < 1) {
      comparisons.push({
        event: 'Chelyabinsk meteor (2013)',
        diameter: 0.02,
        energy: '0.5 megatons',
        damage: '1,500 injured, windows broken over 100 km radius',
      });
    }

    if (diameterKm >= 1 && diameterKm < 10) {
      comparisons.push({
        event: 'Large extinction event (historical)',
        diameter: 1,
        energy: '100,000+ megatons',
        damage: 'Regional civilization collapse',
      });
    }

    if (diameterKm >= 10) {
      comparisons.push({
        event: 'K-Pg extinction (66 million years ago)',
        diameter: 10,
        energy: '100 billion+ megatons',
        damage: '75% of all species extinct',
      });
    }

    return comparisons;
  }

  /**
   * Get probability assessment for impact
   * @param {number} missDistance - Miss distance in AU
   * @returns {Object} Probability assessment
   */
  static getImpactProbability(missDistance) {
    if (missDistance === 0) {
      return {
        probability: 'CERTAIN',
        description: 'Object is on collision course',
      };
    }

    if (missDistance < 0.00001) {
      // ~1.5 million km (about 4x Earth-Moon distance)
      return {
        probability: 'EXTREMELY HIGH',
        description: 'Very close approach - collision possible but unlikely with current data',
      };
    }

    if (missDistance < 0.001) {
      return {
        probability: 'LOW',
        description: 'Close approach but well outside impact zone',
      };
    }

    return {
      probability: 'NEGLIGIBLE',
      description: 'No realistic impact risk',
    };
  }
}

module.exports = SimulationService;
