const axios = require('axios');
const Asteroid = require('../models/Asteroid');

const NASA_API_BASE = 'https://api.nasa.gov/neo/rest/v1';
const NASA_API_KEY = process.env.NASA_API_KEY || 'DEMO_KEY';
const CACHE_DURATION_MS = 12 * 60 * 60 * 1000; // 12 hours

class NasaDataService {
  constructor() {
    this.lastFetchTime = 0;
    this.cacheData = null;
  }

  /**
   * Fetch all near-Earth asteroids from NASA NeoWs API
   * Implements caching to avoid excessive API calls
   */
  async fetchNasaAsteroids(date = null, forceRefresh = false) {
    try {
      // Check cache validity
      const now = Date.now();
      if (
        !forceRefresh &&
        this.cacheData &&
        now - this.lastFetchTime < CACHE_DURATION_MS
      ) {
        console.log('📦 Using cached asteroid data');
        return this.cacheData;
      }

      const targetDate = date || this.getFormattedDate(new Date());
      const url = `${NASA_API_BASE}/feed?start_date=${targetDate}&end_date=${targetDate}&api_key=${NASA_API_KEY}`;

      console.log(`🚀 Fetching NASA asteroid data for ${targetDate}...`);
      const response = await axios.get(url, {
        timeout: 10000
      });

      const asteroids = response.data.near_earth_objects[targetDate] || [];
      
      // Store in cache
      this.cacheData = asteroids;
      this.lastFetchTime = now;

      console.log(`✅ Fetched ${asteroids.length} asteroids from NASA`);
      return asteroids;
    } catch (error) {
      console.error('❌ Error fetching NASA data:', error.message);
      
      // Return cached data if available, even if stale
      if (this.cacheData) {
        console.log('⚠️ Returning stale cached data');
        return this.cacheData;
      }
      
      throw new Error('Failed to fetch NASA asteroid data');
    }
  }

  /**
   * Fetch asteroid details for a specific NASA ID
   */
  async fetchAsteroidById(nasaId) {
    try {
      const url = `${NASA_API_BASE}/neo/${nasaId}?api_key=${NASA_API_KEY}`;
      
      const response = await axios.get(url, {
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      console.error(`❌ Error fetching asteroid ${nasaId}:`, error.message);
      throw new Error(`Failed to fetch asteroid details for ID: ${nasaId}`);
    }
  }

  /**
   * Sync NASA data with MongoDB
   * Creates new records and updates existing ones
   */
  async syncAsteroidsToDb(asteroids) {
    try {
      let created = 0;
      let updated = 0;

      for (const nasaAsteroid of asteroids) {
        const existingAsteroid = await Asteroid.findOne({
          nasaId: nasaAsteroid.id
        });

        const asteroidData = this.normalizeNasaData(nasaAsteroid);

        if (existingAsteroid) {
          await Asteroid.updateOne(
            { nasaId: nasaAsteroid.id },
            { $set: asteroidData }
          );
          updated++;
        } else {
          await Asteroid.create(asteroidData);
          created++;
        }
      }

      console.log(`📊 Sync complete: ${created} created, ${updated} updated`);
      return { created, updated, total: asteroids.length };
    } catch (error) {
      console.error('❌ Error syncing asteroids:', error.message);
      throw error;
    }
  }

  /**
   * Normalize NASA API response to our schema
   */
  normalizeNasaData(nasaAsteroid) {
    const closeApproaches = nasaAsteroid.close_approach_data || [];
    const firstApproach = closeApproaches[0];

    const diameterKm =
      nasaAsteroid.estimated_diameter?.kilometers?.estimated_diameter_max || 0;
    const diameterM = diameterKm * 1000;

    const velocityKmsPerSec =
      firstApproach?.relative_velocity?.kilometers_per_second || 0;
    const missDistanceKm =
      firstApproach?.miss_distance?.kilometers || 0;

    // Calculate risk score (deterministic)
    const riskScore = this.calculateRiskScore(
      diameterM,
      velocityKmsPerSec,
      missDistanceKm,
      nasaAsteroid.is_potentially_hazardous_asteroid
    );

    return {
      nasaId: nasaAsteroid.id,
      name: nasaAsteroid.name,
      diameter: diameterM,
      velocityKmsPerSec: velocityKmsPerSec,
      missDistance: missDistanceKm,
      closeApproachDate: firstApproach?.close_approach_date || null,
      isPotentiallyHazardous: nasaAsteroid.is_potentially_hazardous_asteroid,
      riskScore: riskScore,
      riskLevel: this.getRiskLevel(riskScore),
      lastUpdated: new Date(),
      nasaUrl: nasaAsteroid.nasa_jpl_url,
      closeApproaches: closeApproaches.map(approach => ({
        date: approach.close_approach_date,
        velocityKmsPerSec: parseFloat(
          approach.relative_velocity.kilometers_per_second
        ),
        missDistanceKm: parseFloat(approach.miss_distance.kilometers)
      }))
    };
  }

  /**
   * Calculate deterministic risk score (0-100)
   * Components: diameter (40pts), velocity (30pts), miss distance (20pts), hazard flag (10pts)
   */
  calculateRiskScore(diameterM, velocityKmsPerSec, missDistanceKm, isHazardous) {
    let score = 0;

    // Diameter component (0-40 points)
    // Scale: 100m = 20pts, 500m = 40pts
    const diameterScore = Math.min(40, (diameterM / 500) * 40);
    score += diameterScore;

    // Velocity component (0-30 points)
    // Scale: 20 km/s = 30pts
    const velocityScore = Math.min(30, (velocityKmsPerSec / 20) * 30);
    score += velocityScore;

    // Miss distance component (0-20 points)
    // Scale: 0km (collision) = 20pts, 1M km = 0pts
    const missDistanceScore = Math.max(0, 20 - (missDistanceKm / 1000000) * 20);
    score += missDistanceScore;

    // Hazard flag component (10 points)
    if (isHazardous) {
      score += 10;
    }

    return Math.round(Math.min(100, score));
  }

  /**
   * Get risk level based on score
   */
  getRiskLevel(score) {
    if (score < 30) return 'LOW';
    if (score < 70) return 'MEDIUM';
    return 'HIGH';
  }

  /**
   * Format date as YYYY-MM-DD
   */
  getFormattedDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Fetch asteroids for next N days
   */
  async fetchNextNDays(days = 7, forceRefresh = false) {
    try {
      const asteroids = [];
      const today = new Date();

      for (let i = 0; i < days; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const formattedDate = this.getFormattedDate(date);

        try {
          const dayAsteroids = await this.fetchNasaAsteroids(formattedDate, forceRefresh);
          asteroids.push(...dayAsteroids);
        } catch (error) {
          console.warn(`⚠️ Could not fetch data for ${formattedDate}`);
        }
      }

      return asteroids;
    } catch (error) {
      console.error('❌ Error fetching next N days:', error.message);
      throw error;
    }
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cacheData = null;
    this.lastFetchTime = 0;
    console.log('🧹 Cache cleared');
  }
}

module.exports = new NasaDataService();
