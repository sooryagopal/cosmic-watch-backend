const mongoose = require('mongoose');

const asteroidSchema = new mongoose.Schema(
  {
    nasaId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    estimatedDiameterMin: Number,
    estimatedDiameterMax: Number,
    estimatedDiameterMean: Number,
    relativeVelocity: Number, // km/s
    missDistance: Number, // km
    isPotentiallyHazardous: Boolean,
    closeApproachDate: Date,
    riskLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'LOW',
    },
    // ML-based risk prediction fields
    mlRiskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    mlRiskLabel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: null,
    },
    mlConfidence: {
      type: Number,
      min: 0,
      max: 1,
      default: null,
    },
    // Gamified Labels (e.g., "Speed Demon", "Close-Call")
    gamifiedLabels: {
      type: [String],
      default: [],
    },
    // Cached AI-generated summary
    cachedSummary: {
      content: String,
      generatedAt: Date,
      expiresAt: Date,
    },
    // Community voting data
    communityVotes: {
      upvotes: {
        type: Number,
        default: 0,
      },
      downvotes: {
        type: Number,
        default: 0,
      },
      communityScore: {
        type: Number,
        default: 0,
      },
    },
    // Orbital parameters for visualization
    orbitalElements: {
      semiMajorAxis: Number, // AU
      eccentricity: Number,
      inclination: Number, // degrees
      orbitalPeriod: Number, // days
      lastUpdated: Date,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Create indexes for faster queries
asteroidSchema.index({ nasaId: 1 });
asteroidSchema.index({ name: 1 });
asteroidSchema.index({ riskLevel: 1 });
asteroidSchema.index({ closeApproachDate: 1 });
asteroidSchema.index({ isPotentiallyHazardous: 1 });
asteroidSchema.index({ mlRiskScore: 1 });
asteroidSchema.index({ createdAt: -1 }); // For sorting by newest first
asteroidSchema.index({ 'communityVotes.communityScore': -1 }); // For trending asteroids
asteroidSchema.index({ gamifiedLabels: 1 }); // For filtering by labels
asteroidSchema.index({ 'orbitalElements.lastUpdated': -1 }); // For orbital data freshness

module.exports = mongoose.model('Asteroid', asteroidSchema);
