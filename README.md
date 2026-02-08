# Asteroid Tracking Backend - API Documentation

A stable, demo-ready backend for tracking near-Earth asteroids and analyzing their risk using NASA data.

## Features

- ✅ **NASA API Integration**: Fetch real asteroid data from NASA NeoWs (Near Earth Object Web Service)
- ✅ **Machine Learning Risk Model**: Decision Tree Ensemble for risk prediction (0-100 score)
- ✅ **Feature Engineering**: Automatic feature extraction and normalization
- ✅ **Model Training**: Train on historical data with feature importance analysis
- ✅ **Batch Predictions**: Predict risks for thousands of asteroids at once
- ✅ **Explainable AI**: Every prediction is traceable to decision rules
- ✅ **User Authentication**: JWT-based auth with secure password hashing (bcrypt)
- ✅ **Risk Analysis Engine**: ML + Deterministic risk calculation
- ✅ **Watchlist Management**: Authenticated users can save asteroids
- ✅ **Alert System**: Automatic notifications based on risk thresholds
- ✅ **Dashboard Analytics**: Risk statistics and trends
- ✅ **Clean Architecture**: Separated controllers, services, and routes
- ✅ **Error Handling**: Comprehensive error handling with meaningful messages
- ✅ **MongoDB Integration**: Mongoose for data persistence
- ✅ **Docker Support**: Full containerization with docker-compose
- ✅ **Comprehensive APIs**: 55+ REST endpoints

## Project Structure

```
asteroid-backend/
├── src/
│   ├── config/
│   │   └── database.js           # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Auth endpoints
│   │   ├── asteroidController.js # Asteroid endpoints
│   │   └── watchlistController.js# Watchlist endpoints
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification
│   │   └── errorHandler.js       # Global error handling
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Asteroid.js           # Asteroid schema
│   │   └── Watchlist.js          # Watchlist schema
│   ├── routes/
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── asteroidRoutes.js     # Asteroid endpoints
│   │   └── watchlistRoutes.js    # Watchlist endpoints
│   ├── services/
│   │   ├── mlService.js          # ✨ ML model (Decision Tree Ensemble)
│   │   ├── asteroidService.js    # NASA API integration (+ ML integration)
│   │   ├── nasaDataService.js    # Caching and data processing
│   │   ├── alertService.js       # Alert generation
│   │   ├── dashboardService.js   # Analytics
│   │   ├── orbitService.js       # Orbital calculations
│   │   ├── riskAnalysisService.js# Risk calculation (deterministic fallback)
│   │   ├── authService.js        # Auth logic & JWT
│   │   └── watchlistService.js   # Watchlist logic
│   ├── controllers/
│   │   ├── mlController.js       # ✨ ML training & prediction endpoints
│   │   ├── authController.js     # Auth endpoints
│   │   ├── asteroidController.js # Asteroid endpoints
│   │   ├── alertController.js    # Alert management
│   │   ├── dashboardController.js# Analytics
│   │   ├── orbitController.js    # Orbit visualization
│   │   ├── watchlistController.js# Watchlist endpoints
│   │   └── preferencesController.js# User preferences
│   ├── routes/
│   │   ├── mlRoutes.js           # ✨ ML endpoints
│   │   ├── authRoutes.js         # Auth endpoints
│   │   ├── asteroidRoutes.js     # Asteroid endpoints
│   │   ├── alertRoutes.js        # Alert endpoints
│   │   ├── dashboardRoutes.js    # Dashboard endpoints
│   │   ├── orbitRoutes.js        # Orbit endpoints
│   │   ├── watchlistRoutes.js    # Watchlist endpoints
│   │   └── preferencesRoutes.js  # Preferences endpoints
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification
│   │   └── errorHandler.js       # Global error handling
│   ├── models/
│   │   ├── Asteroid.js           # Asteroid schema (+ ML fields)
│   │   ├── User.js               # User schema
│   │   ├── Watchlist.js          # Watchlist schema
│   │   ├── Alert.js              # Alert schema
│   │   └── UserPreferences.js    # User preferences schema
│   ├── scheduler/
│   │   └── alertScheduler.js     # Background jobs (3 cron tasks)
│   ├── ml/                       # ✨ ML models directory
│   │   └── trained_model.json    # Persisted model (after training)
│   ├── config/
│   │   └── database.js           # MongoDB connection
│   ├── app.js                    # Express app setup (+ ML routes)
│   └── index.js                  # Server entry point (+ scheduler)
├── .env.example                  # Environment template
├── package.json                  # Dependencies
└── README.md                      # This file
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- NASA API Key (get free key from https://api.nasa.gov)

### Installation

1. **Clone the repository**
```bash
cd asteroid-backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your settings:
# - MONGODB_URI: Your MongoDB connection string
# - JWT_SECRET: A secure random string
# - NASA_API_KEY: Your NASA API key
```

4. **Start the server**
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### Authentication

#### POST `/auth/register`
Register a new user.

**Request:**
```json
{
  "username": "asteroidhunter",
  "email": "user@example.com",
  "password": "securepassword",
  "passwordConfirm": "securepassword"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "user": {
    "_id": "user_id",
    "username": "asteroidhunter",
    "email": "user@example.com",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

#### POST `/auth/login`
Login and get JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "_id": "user_id",
    "username": "asteroidhunter",
    "email": "user@example.com",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### Asteroids

#### GET `/asteroids/feed?days=7`
Fetch asteroid feed from NASA for the next N days.

**Query Parameters:**
- `days` (optional): Number of days to fetch (default: 7)

**Response (200):**
```json
{
  "message": "Asteroid feed fetched successfully",
  "count": 25,
  "asteroids": [
    {
      "_id": "asteroid_id",
      "nasaId": "2162188",
      "name": "(2011 MD)",
      "estimatedDiameterMin": 12.5,
      "estimatedDiameterMax": 28.0,
      "estimatedDiameterMean": 20.25,
      "relativeVelocity": 18.5,
      "missDistance": 1250000,
      "isPotentiallyHazardous": false,
      "riskLevel": "LOW",
      "closeApproachDate": "2026-02-10T00:00:00Z"
    }
  ]
}
```

---

#### GET `/asteroids/all?limit=50&skip=0`
Get all asteroids from database with pagination.

**Query Parameters:**
- `limit` (optional): Number of results (default: 50)
- `skip` (optional): Number to skip (default: 0)

**Response (200):**
```json
{
  "message": "Asteroids retrieved successfully",
  "count": 20,
  "total": 150,
  "limit": 50,
  "skip": 0,
  "asteroids": [...]
}
```

---

#### GET `/asteroids/:id`
Get specific asteroid details with risk assessment.

**Response (200):**
```json
{
  "message": "Asteroid details retrieved",
  "asteroid": {
    "_id": "asteroid_id",
    "nasaId": "2162188",
    "name": "(2011 MD)",
    "riskLevel": "LOW",
    ...
  },
  "riskAssessment": {
    "riskLevel": "LOW",
    "factors": {
      "diameter": 20.25,
      "velocity": 18.5,
      "missDistance": 1250000,
      "isPotentiallyHazardous": false
    },
    "description": "Low risk - Safe distance and/or small size"
  }
}
```

---

#### GET `/asteroids/risk/:level?limit=50`
Get asteroids by risk level.

**Path Parameters:**
- `level`: `LOW`, `MEDIUM`, or `HIGH`

**Query Parameters:**
- `limit` (optional): Number of results (default: 50)

**Response (200):**
```json
{
  "message": "HIGH risk asteroids retrieved",
  "riskLevel": "HIGH",
  "count": 3,
  "asteroids": [...]
}
```

---

### Watchlist (Requires Authentication)

All watchlist endpoints require a valid JWT token in the `Authorization` header:
```
Authorization: Bearer <your_jwt_token>
```

#### POST `/watchlist`
Add an asteroid to user's watchlist.

**Request:**
```json
{
  "asteroidId": "asteroid_id"
}
```

**Response (201):**
```json
{
  "message": "Asteroid added to watchlist",
  "watchlistItem": {
    "_id": "watchlist_item_id",
    "userId": "user_id",
    "asteroidId": "asteroid_id",
    "asteroidName": "(2011 MD)",
    "nasaId": "2162188",
    "addedAt": "2026-02-07T10:30:00Z"
  }
}
```

---

#### GET `/watchlist?limit=100&skip=0`
Get user's watchlist with asteroid details.

**Query Parameters:**
- `limit` (optional): Number of results (default: 100)
- `skip` (optional): Number to skip (default: 0)

**Response (200):**
```json
{
  "message": "Watchlist retrieved",
  "count": 5,
  "total": 5,
  "limit": 100,
  "skip": 0,
  "watchlist": [
    {
      "_id": "watchlist_item_id",
      "userId": "user_id",
      "asteroidId": {
        "_id": "asteroid_id",
        "name": "(2011 MD)",
        "riskLevel": "LOW",
        ...
      },
      "asteroidName": "(2011 MD)",
      "nasaId": "2162188",
      "addedAt": "2026-02-07T10:30:00Z"
    }
  ]
}
```

---

#### DELETE `/watchlist/:watchlistItemId`
Remove an asteroid from watchlist.

**Response (200):**
```json
{
  "message": "Removed from watchlist"
}
```

---

#### DELETE `/watchlist`
Clear entire watchlist.

**Response (200):**
```json
{
  "message": "Watchlist cleared"
}
```

---

## Risk Analysis Logic

The risk engine calculates asteroid risk deterministically (no ML, hackathon-friendly):

### Risk Scoring (Max 100 points)

| Factor | Score | Threshold |
|--------|-------|-----------|
| **Diameter** | 0-40 | <100m: 0 \| 100-500m: 15 \| >500m: 40 |
| **Velocity** | 0-30 | <20 km/s: 0 \| 20-40: 15 \| >40: 30 |
| **Miss Distance** | 0-20 | >384,400 km: 0 \| <384,400 km: 10 \| <3,844 km: 20 |
| **NASA Hazard Flag** | 0-10 | Hazardous: 10 \| Non-hazardous: 0 |

### Risk Levels

- **LOW** (0-30 points): Safe distance and/or small size
- **MEDIUM** (30-70 points): Monitor closely, moderate size or velocity
- **HIGH** (70+ points): Large size, high velocity, or close approach

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error description"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid token)
- `404` - Not Found
- `500` - Server Error

## Demo Mode

If MongoDB is unavailable, the backend will:
1. Log a warning
2. Continue running in demo mode
3. Cache asteroid data in memory
4. Work for demo without persistence

This ensures the demo never fails due to database connection issues.

## Security Features

- ✅ **Password Hashing**: bcryptjs with salt rounds
- ✅ **JWT Auth**: Secure token-based authentication
- ✅ **Input Validation**: All inputs validated before processing
- ✅ **Error Messages**: Safe error responses (no sensitive data leaking)
- ✅ **CORS Ready**: Easy to add CORS middleware

## Example Usage

### Register and Login

```bash
# Register
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "asteroidhunter",
    "email": "user@example.com",
    "password": "mypassword123",
    "passwordConfirm": "mypassword123"
  }'

# Login
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "mypassword123"
  }'
# Returns token: eyJhbGciOiJIUzI1NiIs...
```

### Fetch Asteroids and Add to Watchlist

```bash
# Fetch asteroid feed
curl http://localhost:5000/asteroids/feed

# Add to watchlist (using token from login)
curl -X POST http://localhost:5000/watchlist \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -d '{"asteroidId": "asteroid_id"}'

# Get watchlist
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  http://localhost:5000/watchlist
```

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **HTTP Client**: Axios
- **Environment**: dotenv

## Notes for Hackathon

1. **No overengineering**: Simple, clear code that works
2. **Demo-safe**: Works without external dependencies (fallback mode)
3. **Fast endpoints**: Most responses < 200ms
4. **Easy debugging**: Clear logging and error messages
5. **Scalable structure**: Easy to add new features

## Future Enhancements

- Real-time alerts for close approaches
- Email notifications
- Advanced filtering and sorting
- Rate limiting
- API documentation (Swagger)
- Unit tests

## License

ISC

---

**Built for IIT Bhubaneswar Hackathon - February 2026**
