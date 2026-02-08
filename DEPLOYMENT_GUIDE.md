# Cosmic Watch Backend - Deployment & Setup Guide

**Version:** 2.0.0  
**Status:** Production Ready  
**Last Updated:** 2024

---

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [System Requirements](#system-requirements)
3. [Local Development Setup](#local-development-setup)
4. [Docker Deployment](#docker-deployment)
5. [Environment Configuration](#environment-configuration)
6. [Database Setup](#database-setup)
7. [API Testing](#api-testing)
8. [Troubleshooting](#troubleshooting)
9. [Production Checklist](#production-checklist)

---

## Quick Start

### Option 1: Local Development (5 minutes)

```bash
# 1. Install dependencies
npm install

# 2. Create .env file
cp .env.example .env

# 3. Start server
npm start
```

Server runs at: `http://localhost:5000`

---

### Option 2: Docker Deployment (2 minutes)

```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d --build
```

Services:
- Backend: `http://localhost:5000`
- MongoDB: `mongodb://localhost:27017`

---

## System Requirements

### Development Environment
- **Node.js:** 14.x or higher (tested on 18.x)
- **npm:** 6.x or higher
- **MongoDB:** 4.4 or higher
  - Local: `mongodb://localhost:27017`
  - Cloud: MongoDB Atlas with proper IP whitelisting
- **RAM:** 512 MB minimum (1 GB recommended)
- **Disk:** 100 MB for application + database

### Production Environment
- **Node.js:** 18.x LTS
- **Docker:** 20.10+
- **Docker Compose:** 2.x+
- **MongoDB:** Atlas cluster or self-hosted 5.x+
- **RAM:** 2 GB minimum
- **Disk:** 10 GB SSD recommended

### Network Requirements
- Outbound HTTPS access for NASA API (api.nasa.gov)
- Inbound on port 5000 (configurable)
- MongoDB Atlas IP whitelisting (if using cloud)

---

## Local Development Setup

### 1. Prerequisites

```bash
# Verify Node.js installation
node --version  # Should be v14+
npm --version   # Should be v6+

# Install MongoDB locally (macOS with Homebrew)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Or using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 2. Clone & Install

```bash
# Navigate to project directory
cd asteroid-backend

# Install dependencies
npm install

# Verify installation
npm list --depth=0
```

### 3. Environment Setup

```bash
# Copy example environment file
cp .env.example .env

# Edit .env file with your configuration
nano .env
```

**Required .env variables:**
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/asteroidDB
NASA_API_KEY=DEMO_KEY
```

### 4. Start Development Server

```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm start
```

Expected output:
```
============================================================
🚀 COSMIC WATCH - MISSION CONTROL BACKEND STARTED
============================================================
📍 Server running on: http://localhost:5000
🌍 Environment: development
🗄️  Database: mongodb://localhost:27017/asteroidDB
============================================================
🚀 Starting Alert Scheduler...
✅ Alert Scheduler started with 3 jobs
```

### 5. Verify Installation

```bash
# Health check endpoint
curl http://localhost:5000/health

# Expected response:
# {"status":"Server is running"}

# Test API endpoint
curl http://localhost:5000/api/asteroids/feed

# Should return asteroid data from NASA
```

---

## Docker Deployment

### Single Container Deployment

```bash
# Build Docker image
docker build -t cosmic-watch-backend .

# Run container with local MongoDB
docker run -d \
  --name cosmic-backend \
  -p 5000:5000 \
  -e MONGO_URI=mongodb://host.docker.internal:27017/asteroidDB \
  -e NASA_API_KEY=your_api_key \
  cosmic-watch-backend

# Check logs
docker logs -f cosmic-backend

# Stop container
docker stop cosmic-backend
```

### Docker Compose (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down

# Clean up volumes
docker-compose down -v
```

**docker-compose.yml includes:**
- MongoDB service with persistent storage
- Backend service with auto-restart
- Health checks
- Network isolation
- Volume management

### Docker Image Details

```
FROM node:18-alpine
WORKDIR /app
EXPOSE 5000
HEALTHCHECK every 30 seconds
```

---

## Environment Configuration

### Development (.env)

```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/asteroidDB
NASA_API_KEY=DEMO_KEY
```

### Production (.env.production)

```
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/asteroidDB?retryWrites=true&w=majority
NASA_API_KEY=your_real_nasa_api_key
```

### Environment Variables

| Variable | Purpose | Example | Required |
|----------|---------|---------|----------|
| NODE_ENV | Environment mode | development/production | Yes |
| PORT | Server port | 5000 | No (default: 5000) |
| MONGO_URI | MongoDB connection | mongodb://localhost:27017/db | Yes |
| NASA_API_KEY | NASA API key | XXXXX-XXXXX | No (fallback: DEMO_KEY) |

### Getting NASA API Key

1. Visit [NASA API Portal](https://api.nasa.gov/)
2. Fill registration form
3. Select "NeoWs - Near Earth Object Web Service"
4. Get your API key via email
5. Add to .env: `NASA_API_KEY=your_key`

---

## Database Setup

### Local MongoDB

```bash
# Start MongoDB service
mongod

# Connect to database
mongo mongodb://localhost:27017/asteroidDB

# Verify connection
db.asteroids.count()
```

### MongoDB Atlas (Cloud)

1. **Create Account:** [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

2. **Create Cluster:**
   - Click "Create"
   - Select "Shared" (free tier)
   - Choose region (closest to you)
   - Create cluster (takes ~10 minutes)

3. **Whitelist IP:**
   - Go to "Network Access"
   - Add IP Address
   - Add your IP: `YOUR_IP/32`
   - Or allow anywhere: `0.0.0.0/0` (not recommended)

4. **Get Connection String:**
   - Click "Connect"
   - Select "Connect Your Application"
   - Copy URI
   - Replace `<password>` with your password

5. **Update .env:**
   ```
   MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/asteroidDB?retryWrites=true&w=majority
   ```

### Database Models

```javascript
// User
{
  _id: ObjectId,
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  createdAt: Date
}

// Asteroid
{
  _id: ObjectId,
  nasaId: String,
  name: String,
  diameter: Number,
  velocityKmsPerSec: Number,
  missDistance: Number,
  riskScore: Number (0-100),
  riskLevel: String (LOW/MEDIUM/HIGH),
  closeApproachDate: Date,
  isPotentiallyHazardous: Boolean,
  closeApproaches: Array
}

// Alert
{
  _id: ObjectId,
  userId: ObjectId,
  asteroidId: ObjectId,
  alertType: String,
  severity: String,
  message: String,
  isRead: Boolean,
  isDismissed: Boolean,
  createdAt: Date
}

// UserPreferences
{
  _id: ObjectId,
  userId: ObjectId (unique),
  alertSettings: Object,
  thresholds: Object,
  notificationPreferences: Object,
  dashboard: Object,
  dataPreferences: Object
}
```

### Database Backup

```bash
# MongoDB Atlas automatic backups (enabled by default)

# Local manual backup
mongodump --out ./backups

# Local restore
mongorestore ./backups

# Atlas export (via UI)
# 1. Go to Atlas > Backup
# 2. Click "Export Database"
# 3. Download dump file
```

---

## API Testing

### Using Postman

1. **Import Collection:**
   - Open Postman
   - Click "Import"
   - Select `Cosmic_Watch_API.postman_collection.json`

2. **Set Variables:**
   - Environment: Click "Globals"
   - Set `base_url`: `http://localhost:5000`
   - Set `token`: After login (auto-populated)

3. **Test Workflow:**
   ```
   1. Register → Login → Copy token
   2. Set {{token}} variable
   3. Test protected endpoints
   4. View results in Response tab
   ```

### Using cURL

```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "TestPass123!"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'

# Get dashboard (replace TOKEN with JWT)
curl -X GET http://localhost:5000/api/dashboard/summary \
  -H "Authorization: Bearer TOKEN"

# Get asteroids
curl http://localhost:5000/api/asteroids/feed
```

### Using JavaScript/Fetch

```javascript
// Register
const response = await fetch('http://localhost:5000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'testuser',
    email: 'test@example.com',
    password: 'TestPass123!'
  })
});

const { token } = await response.json();

// Get dashboard
const dashResponse = await fetch('http://localhost:5000/api/dashboard/summary', {
  method: 'GET',
  headers: { 'Authorization': `Bearer ${token}` }
});

const dashboard = await dashResponse.json();
console.log(dashboard);
```

---

## Troubleshooting

### Common Issues

#### 1. MongoDB Connection Failed

**Error:** `Error: connect ECONNREFUSED 127.0.0.1:27017`

**Solutions:**
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB (macOS)
brew services start mongodb-community

# Start MongoDB (Docker)
docker run -d -p 27017:27017 mongo:latest

# Check connection string in .env
cat .env | grep MONGO_URI
```

#### 2. Port Already in Use

**Error:** `Error: listen EADDRINUSE :::5000`

**Solutions:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3000 npm start
```

#### 3. NASA API Key Invalid

**Error:** `Error: 401 Unauthorized from NASA API`

**Solutions:**
```bash
# Verify API key in .env
echo $NASA_API_KEY

# Test API key
curl "https://api.nasa.gov/neo/rest/v1/feed?api_key=YOUR_KEY"

# Get new key from https://api.nasa.gov/
```

#### 4. Dependencies Installation Failed

**Error:** `npm ERR! code ERESOLVE`

**Solutions:**
```bash
# Clear npm cache
npm cache clean --force

# Use legacy peer deps
npm install --legacy-peer-deps

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 5. Database Query Errors

**Error:** `MongooseError: Model.find() requires a callback`

**Solutions:**
```bash
# Check Node.js version (should be 14+)
node --version

# Update mongoose in package.json
npm update mongoose

# Verify models are exported correctly
ls -la src/models/
```

### Debug Mode

```bash
# Enable debug logging
DEBUG=* npm start

# Or specific module
DEBUG=asteroid* npm start

# Check environment
node -e "console.log(process.env)"
```

### Health Checks

```bash
# Server health
curl http://localhost:5000/health

# Database connection
curl -X GET http://localhost:5000/api/asteroids/feed

# Authentication
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"Test123"}'
```

---

## Production Checklist

### Security
- [ ] Change default MongoDB password
- [ ] Enable MongoDB authentication
- [ ] Set `NODE_ENV=production`
- [ ] Use HTTPS (reverse proxy with nginx/Apache)
- [ ] Implement rate limiting
- [ ] Add request validation middleware
- [ ] Rotate JWT secret regularly
- [ ] Enable CORS properly (not `*`)
- [ ] Use environment variables (not hardcoded values)
- [ ] Enable MongoDB encryption at rest

### Performance
- [ ] Enable MongoDB indexing
- [ ] Implement caching layer (Redis)
- [ ] Set up CDN for static assets
- [ ] Configure database connection pooling
- [ ] Monitor response times
- [ ] Set up query optimization
- [ ] Implement pagination (done)
- [ ] Enable gzip compression

### Reliability
- [ ] Set up logging (Winston/Bunyan)
- [ ] Configure error tracking (Sentry)
- [ ] Implement automated backups
- [ ] Set up health checks
- [ ] Configure auto-restart (PM2/systemd)
- [ ] Monitor disk space
- [ ] Set up database replication
- [ ] Configure uptime monitoring

### Operations
- [ ] Set up CI/CD pipeline (GitHub Actions)
- [ ] Containerize application (Docker ✅)
- [ ] Document deployment process
- [ ] Create runbooks for common issues
- [ ] Set up alerting
- [ ] Configure log aggregation
- [ ] Monitor resource usage
- [ ] Plan disaster recovery

### Testing
- [ ] Unit tests for services
- [ ] Integration tests for APIs
- [ ] Load testing (k6/Artillery)
- [ ] Security testing
- [ ] API contract testing
- [ ] Database migration testing
- [ ] Backup restoration testing

---

## Scaling Considerations

### Horizontal Scaling
```yaml
# Multiple backend instances behind load balancer
- Load Balancer (nginx)
  - Backend Instance 1 (5000)
  - Backend Instance 2 (5001)
  - Backend Instance 3 (5002)
- Shared MongoDB Cluster
```

### Performance Optimization
1. **Database Indexing:** Add indexes on frequently queried fields
2. **Caching Layer:** Redis for session/alert caching
3. **Async Jobs:** Use Bull/RabbitMQ for heavy operations
4. **API Gateway:** Kong/AWS API Gateway for rate limiting
5. **CDN:** CloudFlare for static content

### Monitoring Stack
- **Metrics:** Prometheus + Grafana
- **Logging:** ELK Stack (Elasticsearch, Logstash, Kibana)
- **APM:** New Relic / DataDog
- **Error Tracking:** Sentry
- **Uptime:** StatusPage.io

---

## Support & Resources

- **API Docs:** See [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- **Postman Collection:** `Cosmic_Watch_API.postman_collection.json`
- **NASA API:** https://api.nasa.gov/
- **MongoDB Docs:** https://docs.mongodb.com/
- **Node.js Docs:** https://nodejs.org/docs/

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 2.0.0 | 2024 | Added alerts, dashboard, orbit data, preferences, Docker |
| 1.0.0 | 2024 | Initial release with auth, asteroids, watchlist |

