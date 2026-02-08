const axios = require('axios');
const Asteroid = require('../models/Asteroid');
const riskAnalysisService = require('./riskAnalysisService');
const mlService = require('./mlService');
const cacheManager = require('../utils/cacheManager');

class AsteroidService {
  constructor() {
    this.nasaApiBase = process.env.NASA_API_BASE_URL || 'https://api.nasa.gov';
    this.nasaApiKey = process.env.NASA_API_KEY || 'DEMO_KEY';
  }

  /**
   * Fetch asteroid feed from NASA NeoWs API
   * Gets closest approaching asteroids
   * Uses in-memory cache for instant responses
   */
  async fetchAsteroidFeed(daysAhead = 7) {
    try {
      // Check cache first for instant response
      const cached = cacheManager.get('feed');
      if (cached) {
        return cached;
      }

      const today = new Date().toISOString().split('T')[0];
      const endDate = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];

      const url = `${this.nasaApiBase}/neo/rest/v1/feed`;
      const params = {
        start_date: today,
        end_date: endDate,
        api_key: this.nasaApiKey,
      };

      console.log(`🔄 Fetching NASA data for ${daysAhead} days...`);
      const response = await axios.get(url, { params, timeout: 10000 });
      const asteroids = [];

      // Parse response and extract asteroid data
      if (response.data.near_earth_objects) {
        for (const date in response.data.near_earth_objects) {
          const dayAsteroids = response.data.near_earth_objects[date];
          for (const nasaAsteroid of dayAsteroids) {
            const processedAsteroid = this.processNasaAsteroid(nasaAsteroid);
            asteroids.push(processedAsteroid);
          }
        }
      }

      // Save or update asteroids in database
      for (const asteroid of asteroids) {
        await Asteroid.findOneAndUpdate({ nasaId: asteroid.nasaId }, asteroid, {
          upsert: true,
          new: true,
        });
      }

      // Cache the result for 5 minutes
      cacheManager.set('feed', asteroids, 5 * 60 * 1000);
      
      console.log(`✅ Fetched and cached ${asteroids.length} asteroids`);
      return asteroids;
    } catch (error) {
      console.error('Error fetching NASA asteroid data:', error.message);
      // Return cached data if API fails
      const fallback = await Asteroid.find()
        .select('nasaId name estimatedDiameterMax relativeVelocity missDistance riskLevel mlRiskScore mlRiskLabel isPotentiallyHazardous closeApproachDate')
        .limit(20)
        .sort({ closeApproachDate: 1 })
        .lean()
        .exec();
      cacheManager.set('feed', fallback);
      console.log(`📦 Returning fallback data from database: ${fallback.length} asteroids`);
      return fallback;
    }
  }

  /**
   * Process raw NASA asteroid data into our format
   */
  processNasaAsteroid(nasaAsteroid) {
    const diameterData = nasaAsteroid.estimated_diameter?.kilometers || {};
    const diameterMin = diameterData.estimated_diameter_min || 0;
    const diameterMax = diameterData.estimated_diameter_max || 0;
    const diameterMean = (diameterMin + diameterMax) / 2;

    let closeApproachDate = null;
    let velocity = 0;
    let missDistance = Number.MAX_SAFE_INTEGER;

    if (nasaAsteroid.close_approach_data?.[0]) {
      const approach = nasaAsteroid.close_approach_data[0];
      closeApproachDate = new Date(approach.close_approach_date);
      velocity = parseFloat(approach.relative_velocity?.kilometers_per_second) || 0;
      missDistance = parseFloat(approach.miss_distance?.kilometers) || Number.MAX_SAFE_INTEGER;
    }

    const asteroidData = {
      nasaId: nasaAsteroid.id,
      name: nasaAsteroid.name || 'Unknown',
      estimatedDiameterMin: diameterMin,
      estimatedDiameterMax: diameterMax,
      estimatedDiameterMean: diameterMean,
      relativeVelocity: velocity,
      missDistance: missDistance,
      isPotentiallyHazardous: nasaAsteroid.is_potentially_hazardous_asteroid || false,
      closeApproachDate,
    };

    // First, calculate deterministic risk level (fallback)
    const riskLevel = riskAnalysisService.calculateRiskLevel(asteroidData);
    asteroidData.riskLevel = riskLevel;

    // Try ML-based prediction if model is trained
    try {
      const mlPrediction = mlService.predict({
        estimatedDiameterMax: diameterMax,
        missDistance: missDistance,
        relativeVelocity: velocity,
        isPotentiallyHazardous: nasaAsteroid.is_potentially_hazardous_asteroid || false,
        closeApproachDate
      });
      asteroidData.mlRiskScore = mlPrediction.riskScore;
      asteroidData.mlRiskLabel = mlPrediction.riskLabel;
      asteroidData.mlConfidence = mlPrediction.confidence;
    } catch (mlError) {
      console.warn(`ML prediction failed for ${nasaAsteroid.name}, using fallback:`, mlError.message);
      // ML prediction failed, keep deterministic result
    }

    return asteroidData;
  }

  /**
   * Get asteroid details by ID
   */
  async getAsteroidById(asteroidId) {
    const asteroid = await Asteroid.findById(asteroidId).lean();
    if (!asteroid) {
      throw new Error('Asteroid not found');
    }
    return asteroid;
  }

  /**
   * Get all asteroids from database - optimized for speed
   */
  async getAllAsteroids(limit = 50, skip = 0) {
    const asteroids = await Asteroid.find()
      .select('nasaId name estimatedDiameterMax relativeVelocity missDistance riskLevel mlRiskScore mlRiskLabel isPotentiallyHazardous closeApproachDate')
      .limit(limit)
      .skip(skip)
      .sort({ closeApproachDate: 1 })
      .lean()
      .exec();
    const total = await Asteroid.countDocuments();
    return { asteroids, total };
  }

  /**
   * Get asteroids by risk level - optimized for speed
   */
  async getAsteroidsByRiskLevel(riskLevel, limit = 50) {
    const asteroids = await Asteroid.find({ riskLevel })
      .select('nasaId name estimatedDiameterMax relativeVelocity missDistance riskLevel mlRiskScore mlRiskLabel isPotentiallyHazardous closeApproachDate')
      .limit(limit)
      .sort({ closeApproachDate: 1 })
      .lean()
      .exec();
    return asteroids;
  }
}

module.exports = new AsteroidService();
