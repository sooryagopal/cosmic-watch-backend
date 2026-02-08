/**
 * Data Synchronization Service
 * Periodically fetches real NASA data and keeps cache updated
 * Ensures dashboard always has fresh data available
 */

const axios = require('axios');
const Asteroid = require('../models/Asteroid');
const cacheManager = require('../utils/cacheManager');

class DataSync {
  constructor() {
    this.nasaApiBase = process.env.NASA_API_BASE_URL || 'https://api.nasa.gov';
    this.nasaApiKey = process.env.NASA_API_KEY || 'DEMO_KEY';
    this.isSyncing = false;
    this.lastSyncTime = null;
  }

  /**
   * Perform a full NASA data sync
   */
  async syncFromNASA() {
    if (this.isSyncing) {
      console.log('⏳ Sync already in progress, skipping...');
      return false;
    }

    this.isSyncing = true;
    console.log('\n🔄 Starting NASA Data Synchronization...');
    
    try {
      const today = new Date().toISOString().split('T')[0];
      const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];

      const url = `${this.nasaApiBase}/neo/rest/v1/feed`;
      const params = {
        start_date: today,
        end_date: endDate,
        api_key: this.nasaApiKey,
      };

      console.log(`📡 Fetching NASA API for ${today} to ${endDate}...`);
      const response = await axios.get(url, { params, timeout: 15000 });

      if (!response.data.near_earth_objects) {
        throw new Error('Invalid NASA API response');
      }

      const asteroids = [];
      let saved = 0;

      // Parse and save all asteroids
      for (const date in response.data.near_earth_objects) {
        const dayAsteroids = response.data.near_earth_objects[date];
        
        for (const nasaAsteroid of dayAsteroids) {
          const asteroidData = this.processNasaAsteroid(nasaAsteroid);
          asteroids.push(asteroidData);

          // Upsert into database
          await Asteroid.findOneAndUpdate(
            { nasaId: asteroidData.nasaId },
            asteroidData,
            { upsert: true, new: true }
          );
          saved++;
        }
      }

      // Cache the fresh data
      cacheManager.set('feed', asteroids, 30 * 60 * 1000); // 30 min cache
      
      this.lastSyncTime = new Date();
      console.log(`✅ NASA Sync Complete!`);
      console.log(`   📦 Fetched: ${asteroids.length} asteroids`);
      console.log(`   💾 Saved: ${saved} to database`);
      console.log(`   🕐 Next sync: in 30 minutes\n`);

      return true;

    } catch (error) {
      console.error(`❌ NASA Sync Failed: ${error.message}`);
      console.log('   ⚠️  Will retry on next schedule\n');
      return false;
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Process raw NASA asteroid data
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

    const isPotentiallyHazardous = nasaAsteroid.is_potentially_hazardous_asteroid;
    const riskLevel = isPotentiallyHazardous ? 'High' : missDistance < 50000000 ? 'Medium' : 'Low';

    return {
      nasaId: nasaAsteroid.id,
      name: nasaAsteroid.name,
      estimated_diameter: nasaAsteroid.estimated_diameter,
      close_approach_data: nasaAsteroid.close_approach_data,
      is_potentially_hazardous_asteroid: isPotentiallyHazardous,
      estimatedDiameterMax: diameterMax,
      estimatedDiameterMin: diameterMin,
      relativeVelocity: velocity,
      missDistance: missDistance,
      riskLevel: riskLevel,
      mlRiskScore: isPotentiallyHazardous ? 0.7 : 0.3,
      mlRiskLabel: riskLevel,
      closeApproachDate: closeApproachDate,
      lastUpdated: new Date(),
    };
  }

  /**
   * Start scheduled syncing (runs every 30 minutes)
   */
  startScheduledSync() {
    console.log('📅 Data Sync Scheduler Started (every 30 minutes)');
    
    // Initial sync immediately
    this.syncFromNASA();
    
    // Then every 30 minutes
    this.syncInterval = setInterval(() => {
      this.syncFromNASA();
    }, 30 * 60 * 1000); // 30 minutes
  }

  /**
   * Stop scheduled syncing
   */
  stopScheduledSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      console.log('⏸️  Data Sync Scheduler Stopped');
    }
  }

  /**
   * Get sync status
   */
  getStatus() {
    return {
      isSyncing: this.isSyncing,
      lastSyncTime: this.lastSyncTime,
      lastSyncAgo: this.lastSyncTime ? 
        Math.round((Date.now() - this.lastSyncTime) / 1000) + 's ago' : 
        'Never',
    };
  }
}

module.exports = new DataSync();
