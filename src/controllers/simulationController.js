/**
 * Simulation Controller
 * What-If impact scenario endpoints
 */

const SimulationService = require('../services/simulationService');
const Asteroid = require('../models/Asteroid');

/**
 * Get what-if impact scenario for an asteroid
 * GET /api/simulations/what-if/:asteroidId
 */
exports.getImpactScenario = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    const asteroid = await Asteroid.findById(asteroidId).lean();
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    const scenario = SimulationService.generateImpactScenario(asteroid);

    res.json({
      asteroidId,
      asteroidName: asteroid.name,
      scenario,
    });
  } catch (error) {
    console.error('❌ Error generating impact scenario:', error.message);
    res.status(500).json({ error: 'Failed to generate impact scenario' });
  }
};

/**
 * Get impact energy calculation
 * POST /api/simulations/energy-calculation
 * Body: { diameterKm, velocityKmS }
 */
exports.calculateImpactEnergy = async (req, res) => {
  try {
    const { diameterKm, velocityKmS } = req.body;

    if (diameterKm === undefined || velocityKmS === undefined) {
      return res
        .status(400)
        .json({ error: 'diameterKm and velocityKmS are required' });
    }

    const energy = SimulationService.calculateImpactEnergy(
      parseFloat(diameterKm),
      parseFloat(velocityKmS)
    );

    res.json({
      input: {
        diameterKm: parseFloat(diameterKm),
        velocityKmS: parseFloat(velocityKmS),
      },
      energy,
      explanation: `An asteroid of ${diameterKm}km diameter traveling at ${velocityKmS}km/s would impact with approximately ${energy.megatons} megatons of energy (equivalent to ${energy.hiroshimaBombs} Hiroshima bombs).`,
    });
  } catch (error) {
    console.error('❌ Error calculating impact energy:', error.message);
    res.status(500).json({ error: 'Failed to calculate energy' });
  }
};

/**
 * Get crater size calculation
 * POST /api/simulations/crater-size
 * Body: { diameterKm }
 */
exports.calculateCraterSize = async (req, res) => {
  try {
    const { diameterKm } = req.body;

    if (diameterKm === undefined) {
      return res.status(400).json({ error: 'diameterKm is required' });
    }

    const crater = SimulationService.calculateCraterSize(parseFloat(diameterKm));

    res.json({
      input: { diameterKm: parseFloat(diameterKm) },
      crater,
      explanation: `An asteroid of ${diameterKm}km would create a crater approximately ${crater.diameter}km in diameter and ${crater.depth}km deep.`,
    });
  } catch (error) {
    console.error('❌ Error calculating crater size:', error.message);
    res.status(500).json({ error: 'Failed to calculate crater size' });
  }
};

/**
 * Get affected area calculation
 * POST /api/simulations/affected-area
 * Body: { diameterKm }
 */
exports.calculateAffectedArea = async (req, res) => {
  try {
    const { diameterKm } = req.body;

    if (diameterKm === undefined) {
      return res.status(400).json({ error: 'diameterKm is required' });
    }

    const area = SimulationService.calculateAffectedArea(parseFloat(diameterKm));

    res.json({
      input: { diameterKm: parseFloat(diameterKm) },
      area,
      explanation: `An asteroid of ${diameterKm}km would have a blast radius of approximately ${area.blastRadius}km, affecting an area of roughly ${area.affectedArea}km² (${area.affectedAreaDescription}).`,
    });
  } catch (error) {
    console.error('❌ Error calculating affected area:', error.message);
    res.status(500).json({ error: 'Failed to calculate affected area' });
  }
};

/**
 * Get impact probability for an asteroid
 * GET /api/simulations/asteroids/:asteroidId/impact-probability
 */
exports.getImpactProbability = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    const asteroid = await Asteroid.findById(asteroidId).lean();
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    const probability = SimulationService.getImpactProbability(
      asteroid.missDistance || 999999
    );

    res.json({
      asteroidId,
      asteroidName: asteroid.name,
      missDistance: `${(asteroid.missDistance || 0).toFixed(6)} AU`,
      missDistanceKm: asteroid.missDistance || 0,
      probability,
      disclaimer: '⚠️ This is an educational assessment only.',
    });
  } catch (error) {
    console.error('❌ Error getting impact probability:', error.message);
    res.status(500).json({ error: 'Failed to retrieve impact probability' });
  }
};

/**
 * Get regional effects
 * POST /api/simulations/regional-effects
 * Body: { diameterKm }
 */
exports.getRegionalEffects = async (req, res) => {
  try {
    const { diameterKm } = req.body;

    if (diameterKm === undefined) {
      return res.status(400).json({ error: 'diameterKm is required' });
    }

    const effects = SimulationService.calculateRegionalEffects(
      parseFloat(diameterKm)
    );

    res.json({
      input: { diameterKm: parseFloat(diameterKm) },
      regionalEffects: effects,
      note: 'These are simplified educational effects - real impact effects depend on many factors.',
    });
  } catch (error) {
    console.error('❌ Error getting regional effects:', error.message);
    res.status(500).json({ error: 'Failed to retrieve regional effects' });
  }
};

/**
 * Get global effects
 * POST /api/simulations/global-effects
 * Body: { diameterKm }
 */
exports.getGlobalEffects = async (req, res) => {
  try {
    const { diameterKm } = req.body;

    if (diameterKm === undefined) {
      return res.status(400).json({ error: 'diameterKm is required' });
    }

    const effects = SimulationService.calculateGlobalEffects(
      parseFloat(diameterKm)
    );

    res.json({
      input: { diameterKm: parseFloat(diameterKm) },
      globalEffects: effects,
      note: 'These are simplified educational effects - real impact effects depend on many factors.',
    });
  } catch (error) {
    console.error('❌ Error getting global effects:', error.message);
    res.status(500).json({ error: 'Failed to retrieve global effects' });
  }
};

/**
 * Get historical comparisons for an asteroid
 * GET /api/simulations/asteroids/:asteroidId/historical-comparisons
 */
exports.getHistoricalComparisons = async (req, res) => {
  try {
    const { asteroidId } = req.params;

    const asteroid = await Asteroid.findById(asteroidId).lean();
    if (!asteroid) {
      return res.status(404).json({ error: 'Asteroid not found' });
    }

    const comparisons = SimulationService.getHistoricalComparisons(
      asteroid.estimatedDiameterMean || 0
    );

    res.json({
      asteroidId,
      asteroidName: asteroid.name,
      diameterKm: asteroid.estimatedDiameterMean || 0,
      comparisons,
    });
  } catch (error) {
    console.error('❌ Error getting historical comparisons:', error.message);
    res.status(500).json({ error: 'Failed to retrieve comparisons' });
  }
};

/**
 * Get comprehensive simulation comparison
 * POST /api/simulations/compare
 * Body: { asteroidDiameters: [1, 10, 100] } - Compare multiple scenarios
 */
exports.compareScenarios = async (req, res) => {
  try {
    const { asteroidDiameters } = req.body;

    if (!Array.isArray(asteroidDiameters) || asteroidDiameters.length === 0) {
      return res
        .status(400)
        .json({ error: 'asteroidDiameters array is required' });
    }

    const comparisons = asteroidDiameters.slice(0, 5).map(diameter => ({
      diameterKm: diameter,
      energy: SimulationService.calculateImpactEnergy(diameter, 20),
      crater: SimulationService.calculateCraterSize(diameter),
      area: SimulationService.calculateAffectedArea(diameter),
      regionalEffects: SimulationService.calculateRegionalEffects(diameter),
    }));

    res.json({
      scenarios: comparisons,
      disclaimer:
        '⚠️ EDUCATIONAL SIMULATION ONLY - These are simplified scenarios.',
    });
  } catch (error) {
    console.error('❌ Error comparing scenarios:', error.message);
    res.status(500).json({ error: 'Failed to compare scenarios' });
  }
};
