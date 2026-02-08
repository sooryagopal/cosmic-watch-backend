require("dotenv").config();

const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const compression = require('compression');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// MongoDB Atlas Connection
mongoose.connect(process.env.MONGO_URI);

const authRoutes = require('./routes/authRoutes');
const asteroidRoutes = require('./routes/asteroidRoutes');
const watchlistRoutes = require('./routes/watchlistRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const alertRoutes = require('./routes/alertRoutes');
const orbitRoutes = require('./routes/orbitRoutes');
const preferencesRoutes = require('./routes/preferencesRoutes');
const mlRoutes = require('./routes/mlRoutes');
// New novelty feature routes
const gamificationRoutes = require('./routes/gamificationRoutes');
const summaryRoutes = require('./routes/summaryRoutes');
const crowdWatchRoutes = require('./routes/crowdWatchRoutes');
const simulationRoutes = require('./routes/simulationRoutes');
const historicalTwinRoutes = require('./routes/historicalTwinRoutes');

// Initialize Express app
const app = express();

// Middleware
app.use(compression()); // Enable gzip compression for faster responses
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors()); // Enable CORS for frontend communication

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/asteroids', asteroidRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/orbits', orbitRoutes);
app.use('/api/preferences', preferencesRoutes);
app.use('/api/ml', mlRoutes);
// New novelty feature routes
app.use('/api/gamification', gamificationRoutes);
app.use('/api/summaries', summaryRoutes);
app.use('/api/crowd-watch', crowdWatchRoutes);
app.use('/api/simulations', simulationRoutes);
app.use('/api/asteroids', historicalTwinRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handling middleware
app.use(errorHandler);

module.exports = app;
