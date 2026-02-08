const asteroidService = require('../services/asteroidService');
const riskAnalysisService = require('../services/riskAnalysisService');

class AsteroidController {
  async getFeed(req, res, next) {
    try {
      const daysAhead = req.query.days ? parseInt(req.query.days) : 7;
      const asteroids = await asteroidService.fetchAsteroidFeed(daysAhead);

      // Log the data source
      if (asteroids.length > 0) {
        const isRealNASA = asteroids[0].estimated_diameter ? '🌌 REAL NASA DATA' : '🎯 SAMPLE DATA';
        console.log(`📡 Returning ${isRealNASA}: ${asteroids.length} asteroids`);
      }

      res.status(200).json({
        message: 'Asteroid feed fetched successfully',
        count: asteroids.length,
        asteroids,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req, res, next) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 50;
      const skip = req.query.skip ? parseInt(req.query.skip) : 0;

      const { asteroids, total } = await asteroidService.getAllAsteroids(limit, skip);

      res.status(200).json({
        message: 'Asteroids retrieved successfully',
        count: asteroids.length,
        total,
        limit,
        skip,
        asteroids,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const asteroid = await asteroidService.getAsteroidById(id);

      // Get detailed risk assessment
      const riskAssessment = riskAnalysisService.getRiskAssessment(asteroid);

      res.status(200).json({
        message: 'Asteroid details retrieved',
        asteroid,
        riskAssessment,
      });
    } catch (error) {
      next(error);
    }
  }

  async getByRiskLevel(req, res, next) {
    try {
      const { level } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit) : 50;

      if (!['LOW', 'MEDIUM', 'HIGH'].includes(level.toUpperCase())) {
        return res.status(400).json({ error: 'Invalid risk level. Use: LOW, MEDIUM, HIGH' });
      }

      const asteroids = await asteroidService.getAsteroidsByRiskLevel(
        level.toUpperCase(),
        limit
      );

      res.status(200).json({
        message: `${level.toUpperCase()} risk asteroids retrieved`,
        riskLevel: level.toUpperCase(),
        count: asteroids.length,
        asteroids,
      });
    } catch (error) {
      next(error);
    }
  }

  async importFromNASA(req, res, next) {
    try {
      console.log('🚀 Starting instant NASA import...');
      const daysAhead = req.query.days ? parseInt(req.query.days) : 7;
      
      const asteroids = await asteroidService.fetchAsteroidFeed(daysAhead);
      
      console.log(`✅ Successfully imported ${asteroids.length} asteroids`);
      res.status(200).json({
        message: `Imported ${asteroids.length} asteroids from NASA`,
        count: asteroids.length,
        asteroids,
      });
    } catch (error) {
      next(error);
    }
  }

  async seedSampleData(req, res, next) {
    try {
      console.log('🌱 Seeding sample asteroid data...');
      const Asteroid = require('../models/Asteroid');
      const cacheManager = require('../utils/cacheManager');
      
      const sampleAsteroids = [
        {
          nasaId: '2000433',
          name: 'Eros (433)',
          estimated_diameter: { kilometers: { estimated_diameter_min: 8.4, estimated_diameter_max: 8.8 } },
          is_potentially_hazardous_asteroid: true,
          close_approach_data: [{
            close_approach_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            relative_velocity: { kilometers_per_second: 15.2 },
            miss_distance: { kilometers: '12000000' }
          }],
          mlRiskScore: 0.78,
          mlRiskLabel: 'High'
        },
        {
          nasaId: '2003122',
          name: 'Florence (3122)',
          estimated_diameter: { kilometers: { estimated_diameter_min: 4.4, estimated_diameter_max: 9.6 } },
          is_potentially_hazardous_asteroid: true,
          close_approach_data: [{
            close_approach_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            relative_velocity: { kilometers_per_second: 12.8 },
            miss_distance: { kilometers: '18000000' }
          }],
          mlRiskScore: 0.65,
          mlRiskLabel: 'Medium'
        },
        {
          nasaId: '2001036',
          name: 'Apophis (99942)',
          estimated_diameter: { kilometers: { estimated_diameter_min: 0.32, estimated_diameter_max: 0.71 } },
          is_potentially_hazardous_asteroid: true,
          close_approach_data: [{
            close_approach_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            relative_velocity: { kilometers_per_second: 22.5 },
            miss_distance: { kilometers: '45000000' }
          }],
          mlRiskScore: 0.82,
          mlRiskLabel: 'High'
        },
        {
          nasaId: '2004179',
          name: 'Toutatis (4179)',
          estimated_diameter: { kilometers: { estimated_diameter_min: 4.5, estimated_diameter_max: 5.1 } },
          is_potentially_hazardous_asteroid: true,
          close_approach_data: [{
            close_approach_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            relative_velocity: { kilometers_per_second: 18.3 },
            miss_distance: { kilometers: '25000000' }
          }],
          mlRiskScore: 0.72,
          mlRiskLabel: 'Medium'
        },
        {
          nasaId: '2000216',
          name: 'Kleopatra (216)',
          estimated_diameter: { kilometers: { estimated_diameter_min: 5.4, estimated_diameter_max: 8.2 } },
          is_potentially_hazardous_asteroid: false,
          close_approach_data: [{
            close_approach_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            relative_velocity: { kilometers_per_second: 8.5 },
            miss_distance: { kilometers: '65000000' }
          }],
          mlRiskScore: 0.35,
          mlRiskLabel: 'Low'
        }
      ];

      // Clear existing cache
      cacheManager.invalidate('feed');
      
      // Insert sample data
      const inserted = await Asteroid.insertMany(sampleAsteroids, { ordered: false }).catch(err => {
        // Return existing data if duplicates exist
        return sampleAsteroids;
      });

      // Cache the seeded data
      cacheManager.set('feed', sampleAsteroids, 5 * 60 * 1000);
      
      console.log(`✅ Seeded ${sampleAsteroids.length} asteroids`);
      res.status(200).json({
        message: 'Sample data seeded successfully',
        count: sampleAsteroids.length,
        asteroids: sampleAsteroids,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDataStatus(req, res, next) {
    try {
      const Asteroid = require('../models/Asteroid');
      const total = await Asteroid.countDocuments();
      
      // Get sample of data to determine source
      const sample = await Asteroid.findOne().lean().exec();
      
      let dataSource = '❓ Unknown';
      if (sample) {
        // Check if it has NASA API fields
        if (sample.estimated_diameter && sample.close_approach_data) {
          dataSource = '🌌 Real NASA Data';
        } else if (sample.mlRiskLabel === 'High' || sample.mlRiskLabel === 'Medium' || sample.mlRiskLabel === 'Low') {
          dataSource = '🎯 Sample Data';
        }
      }

      res.status(200).json({
        message: 'Data status retrieved',
        dataSource,
        totalCount: total,
        hasData: total > 0,
        sample: sample ? {
          name: sample.name,
          nasaId: sample.nasaId,
          riskLevel: sample.mlRiskLabel || 'Unknown'
        } : null
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AsteroidController();
