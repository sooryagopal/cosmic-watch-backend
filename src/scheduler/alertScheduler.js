const cron = require('node-cron');
const Asteroid = require('../models/Asteroid');
const User = require('../models/User');
const alertService = require('../services/alertService');
const nasaDataService = require('../services/nasaDataService');

class AlertScheduler {
  constructor() {
    this.jobs = [];
  }

  /**
   * Start all scheduled jobs
   */
  start() {
    console.log('🚀 Starting Alert Scheduler...');
    
    // Run alert generation every 6 hours
    this.scheduleAlertGeneration();
    
    // Refresh NASA data every 12 hours
    this.scheduleNasaDataRefresh();
    
    // Train ML model every 12 hours (after NASA data refresh)
    this.scheduleMLTraining();
    
    // Clean old dismissed alerts every 24 hours
    this.scheduleCleanup();
    
    console.log('✅ Alert Scheduler started with 4 jobs');
  }

  /**
   * Schedule alert generation job
   * Runs every 6 hours
   */
  scheduleAlertGeneration() {
    const job = cron.schedule('0 */6 * * *', async () => {
      console.log(`\n📢 [${new Date().toISOString()}] Running alert generation...`);
      
      try {
        // Get all users
        const users = await User.find().select('_id');
        
        // Get all asteroids
        const asteroids = await Asteroid.find();
        
        console.log(`👥 Processing alerts for ${users.length} users with ${asteroids.length} asteroids...`);
        
        let totalAlertsGenerated = 0;
        
        // Generate alerts for each user
        for (const user of users) {
          try {
            const alerts = await alertService.generateAlertsForUser(user._id, asteroids);
            totalAlertsGenerated += alerts.length;
          } catch (error) {
            console.error(`⚠️ Error generating alerts for user ${user._id}:`, error.message);
          }
        }
        
        console.log(`✅ Generated ${totalAlertsGenerated} new alerts`);
      } catch (error) {
        console.error('❌ Alert generation job failed:', error.message);
      }
    });
    
    this.jobs.push(job);
  }

  /**
   * Schedule NASA data refresh job
   * Runs every 12 hours
   */
  scheduleNasaDataRefresh() {
    const job = cron.schedule('0 */12 * * *', async () => {
      console.log(`\n🛰️  [${new Date().toISOString()}] Refreshing NASA data...`);
      
      try {
        // Fetch latest NASA data
        const asteroids = await nasaDataService.fetchNextNDays(7, true);
        console.log(`📦 Fetched ${asteroids.length} asteroids from NASA`);
        
        // Sync to database
        if (asteroids.length > 0) {
          const syncResult = await nasaDataService.syncAsteroidsToDb(asteroids);
          console.log(`✅ Synced NASA data: ${syncResult.created} created, ${syncResult.updated} updated`);
        }
      } catch (error) {
        console.error('❌ NASA data refresh job failed:', error.message);
      }
    });
    
    this.jobs.push(job);
  }

  /**
   * Schedule ML model training job
   * Runs every 12 hours (after NASA data refresh)
   */
  scheduleMLTraining() {
    const job = cron.schedule('15 */12 * * *', async () => {
      console.log(`\n🤖 [${new Date().toISOString()}] Training ML model...`);
      
      try {
        const mlService = require('../services/mlService');
        
        // Get asteroids from database
        const asteroids = await Asteroid.find().lean();
        
        if (asteroids.length === 0) {
          console.log('⚠️ No asteroids in database yet. Skipping ML training.');
          return;
        }
        
        console.log(`📊 Training model with ${asteroids.length} asteroids...`);
        
        // Train the model
        const result = await mlService.trainModel(asteroids);
        
        console.log(`✅ ML Model trained successfully!`);
        console.log(`   - Training samples: ${result.trainingCount || asteroids.length}`);
        console.log(`   - Accuracy: ${(result.accuracy * 100).toFixed(1)}%`);
      } catch (error) {
        console.error('❌ ML training job failed:', error.message);
      }
    });
    
    this.jobs.push(job);
  }

  /**
   * Schedule cleanup job
   * Runs daily at 3 AM to clean old dismissed alerts
   */
  scheduleCleanup() {
    const job = cron.schedule('0 3 * * *', async () => {
      console.log(`\n🧹 [${new Date().toISOString()}] Running cleanup...`);
      
      try {
        const Alert = require('../models/Alert');
        
        // Delete alerts dismissed more than 30 days ago
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        
        const result = await Alert.deleteMany({
          isDismissed: true,
          dismissedAt: { $lt: thirtyDaysAgo }
        });
        
        console.log(`✅ Cleanup complete: Removed ${result.deletedCount} old dismissed alerts`);
      } catch (error) {
        console.error('❌ Cleanup job failed:', error.message);
      }
    });
    
    this.jobs.push(job);
  }

  /**
   * Stop all scheduled jobs
   */
  stop() {
    console.log('🛑 Stopping Alert Scheduler...');
    
    this.jobs.forEach(job => {
      job.stop();
    });
    
    this.jobs = [];
    console.log('✅ Alert Scheduler stopped');
  }

  /**
   * Get scheduler status
   */
  getStatus() {
    return {
      isRunning: this.jobs.length > 0,
      jobCount: this.jobs.length,
      jobs: [
        {
          name: 'Alert Generation',
          schedule: '0 */6 * * * (Every 6 hours)',
          status: 'active'
        },
        {
          name: 'NASA Data Refresh',
          schedule: '0 */12 * * * (Every 12 hours)',
          status: 'active'
        },
        {
          name: 'ML Model Training',
          schedule: '15 */12 * * * (Every 12 hours, 15 min after data refresh)',
          status: 'active'
        },
        {
          name: 'Cleanup',
          schedule: '0 3 * * * (Daily at 3 AM)',
          status: 'active'
        }
      ]
    };
  }
}

module.exports = new AlertScheduler();
