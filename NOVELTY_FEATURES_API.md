# NOVELTY FEATURES API DOCUMENTATION

## Overview
This document covers the 4 newly implemented novelty features for the Cosmic Watch asteroid tracking system.

---

## 1. GAMIFIED LABELS API
**Base Path:** `/api/gamification`

### Endpoint: Get Asteroid Labels
```
GET /api/gamification/asteroids/:asteroidId/labels
```
**Description:** Retrieve gamified labels for a specific asteroid

**Response:**
```json
{
  "asteroidId": "507f1f77bcf86cd799439011",
  "asteroidName": "2021 QX",
  "labels": ["Speed Demon", "Close-Call"],
  "labelDetails": [
    {
      "label": "Speed Demon",
      "color": "#FF6B6B",
      "description": "Moving at extreme velocity (>25 km/s)"
    }
  ]
}
```

### Endpoint: Get All Labels in System
```
GET /api/gamification/labels
```
**Response:**
```json
{
  "totalLabels": 8,
  "labels": [
    {
      "label": "Speed Demon",
      "count": 45,
      "color": "#FF6B6B",
      "description": "Moving at extreme velocity (>25 km/s)"
    }
  ]
}
```

### Endpoint: Get Asteroids by Label
```
GET /api/gamification/labels/:label
```
**Example:** `GET /api/gamification/labels/Speed Demon`

**Response:**
```json
{
  "label": "Speed Demon",
  "count": 45,
  "asteroids": [...]
}
```

### Endpoint: Get Label Statistics
```
GET /api/gamification/statistics
```

### Endpoint: Regenerate Labels
```
POST /api/gamification/asteroids/:asteroidId/regenerate-labels
```

### Endpoint: Batch Regenerate Labels
```
POST /api/gamification/batch-regenerate-labels
```

---

## 2. AI SUMMARIES API
**Base Path:** `/api/summaries`

### Endpoint: Get Asteroid Summary
```
GET /api/summaries/asteroids/:asteroidId
```
**Query Parameters:**
- `forceRefresh=true` - Force regenerate summary even if cached

**Response:**
```json
{
  "asteroidId": "507f1f77bcf86cd799439011",
  "asteroidName": "2021 QX",
  "summary": "# Asteroid: 2021 QX\n\n## Size\nEstimated diameter: **1.50 km** (Large mountain-sized)\n\n...",
  "cachedAt": "2025-02-08T10:30:00Z",
  "expiresAt": "2025-02-15T10:30:00Z",
  "isFresh": true
}
```

### Endpoint: Get Batch Summaries
```
POST /api/summaries/batch
Content-Type: application/json

{
  "asteroidIds": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
}
```

### Endpoint: Summary Statistics
```
GET /api/summaries/statistics
```

**Response:**
```json
{
  "totalAsteroids": 150,
  "cacheStatistics": {
    "cached": 120,
    "expired": 10,
    "pending": 20,
    "cacheHitRate": "80.00"
  }
}
```

### Endpoint: Batch Generate Summaries
```
POST /api/summaries/batch-generate
```
Generates/refreshes summaries for all asteroids.

---

## 3. CROWD WATCH VOTING API
**Base Path:** `/api/crowd-watch`

### Endpoint: Add or Update Vote
```
POST /api/crowd-watch/vote
Content-Type: application/json

{
  "asteroidId": "507f1f77bcf86cd799439011",
  "userId": "user123",
  "voteType": "UPVOTE"
}
```
**Vote Types:** `UPVOTE`, `DOWNVOTE`, `NEUTRAL` (to remove vote)

**Response:**
```json
{
  "success": true,
  "asteroidId": "507f1f77bcf86cd799439011",
  "userId": "user123",
  "voteType": "UPVOTE",
  "upvotes": 15,
  "downvotes": 2,
  "communityScore": 13
}
```

### Endpoint: Get Vote Counts
```
GET /api/crowd-watch/asteroids/:asteroidId/votes
```

### Endpoint: Get Trending Asteroids
```
GET /api/crowd-watch/trending?limit=10&days=7
```
**Query Parameters:**
- `limit` - Number of asteroids (max 100, default 10)
- `days` - Look at votes from last N days (max 90, default 7)

**Response:**
```json
{
  "timeframe": "Last 7 days",
  "count": 10,
  "asteroids": [
    {
      "name": "2021 QX",
      "mlRiskScore": 65,
      "gamifiedLabels": ["Speed Demon"],
      "communityVotes": {
        "upvotes": 45,
        "downvotes": 5,
        "communityScore": 40,
        "totalVotes": 50
      }
    }
  ]
}
```

### Endpoint: Get User Vote History
```
GET /api/crowd-watch/user/votes?userId=user123
```

### Endpoint: Get Asteroid Vote Statistics
```
GET /api/crowd-watch/asteroids/:asteroidId/statistics
```

**Response:**
```json
{
  "asteroidId": "507f1f77bcf86cd799439011",
  "asteroidName": "2021 QX",
  "statistics": {
    "upvotes": 45,
    "downvotes": 5,
    "communityScore": 40,
    "totalVoters": 50,
    "votesLastWeek": 35,
    "engagementTrend": "GROWING"
  }
}
```

### Endpoint: Get User's Vote for Asteroid
```
GET /api/crowd-watch/asteroids/:asteroidId/my-vote?userId=user123
```

### Endpoint: Remove Vote
```
DELETE /api/crowd-watch/asteroids/:asteroidId/vote?userId=user123
```

### Endpoint: Global Statistics
```
GET /api/crowd-watch/statistics
```

---

## 4. WHAT-IF IMPACT SIMULATION API
**Base Path:** `/api/simulations`

### Endpoint: Get Full Impact Scenario
```
GET /api/simulations/what-if/:asteroidId
```

**Response:**
```json
{
  "asteroidId": "507f1f77bcf86cd799439011",
  "asteroidName": "2021 QX",
  "scenario": {
    "disclaimer": "⚠️ EDUCATIONAL SIMULATION ONLY...",
    "energy": {
      "megatons": 15000,
      "hiroshimaBombs": 1000000,
      "magnitude": "Extinction-Level"
    },
    "impactType": "Large Impact (1.50m asteroid): Continental-scale effects",
    "craterSize": {
      "diameter": "22.5",
      "depth": "7.5",
      "volume": "990.5"
    },
    "affectedArea": {
      "blastRadius": "215.4",
      "affectedArea": "145867.2",
      "affectedAreaDescription": "Country size"
    },
    "regionalEffects": [
      "Widespread blast effects up to 50+ km from impact",
      "Forest fires and vegetation damage"
    ],
    "globalEffects": [
      "Dust injection into stratosphere",
      "Global temperature drop"
    ],
    "comparisons": [
      {
        "event": "K-Pg extinction (66 million years ago)",
        "energy": "100 billion+ megatons",
        "damage": "75% of all species extinct"
      }
    ]
  }
}
```

### Endpoint: Calculate Impact Energy
```
POST /api/simulations/energy-calculation
Content-Type: application/json

{
  "diameterKm": 1.5,
  "velocityKmS": 20
}
```

**Response:**
```json
{
  "energy": {
    "megatons": 15000,
    "joules": "6.28e+16",
    "hiroshimaBombs": 1000000,
    "magnitude": "Extinction-Level"
  },
  "explanation": "An asteroid of 1.5km diameter traveling at 20km/s would impact with approximately 15000 megatons of energy..."
}
```

### Endpoint: Calculate Crater Size
```
POST /api/simulations/crater-size
Content-Type: application/json

{
  "diameterKm": 1.5
}
```

### Endpoint: Calculate Affected Area
```
POST /api/simulations/affected-area
Content-Type: application/json

{
  "diameterKm": 1.5
}
```

### Endpoint: Get Impact Probability
```
GET /api/simulations/asteroids/:asteroidId/impact-probability
```

### Endpoint: Get Regional Effects
```
POST /api/simulations/regional-effects
Content-Type: application/json

{
  "diameterKm": 1.5
}
```

### Endpoint: Get Global Effects
```
POST /api/simulations/global-effects
Content-Type: application/json

{
  "diameterKm": 1.5
}
```

### Endpoint: Historical Comparisons
```
GET /api/simulations/asteroids/:asteroidId/historical-comparisons
```

### Endpoint: Compare Multiple Scenarios
```
POST /api/simulations/compare
Content-Type: application/json

{
  "asteroidDiameters": [0.1, 1, 10, 100]
}
```

---

## LABEL DEFINITIONS

### Available Gamified Labels

1. **Speed Demon** (🔴 Red #FF6B6B)
   - Criteria: Velocity > 25 km/s
   - Meaning: Moving at extreme velocity

2. **Close-Call** (🟠 Orange #FF8C42)
   - Criteria: Miss distance < 0.01 AU
   - Meaning: Making a very close approach to Earth

3. **Gentle Giant** (🔵 Teal #4ECDC4)
   - Criteria: Diameter > 1000 km, Risk < 30%
   - Meaning: Large size but poses minimal threat

4. **Silent Flyer** (🟢 Light Teal #95E1D3)
   - Criteria: Diameter > 500 km, Velocity < 15 km/s
   - Meaning: Large asteroid with slow approach

5. **Hazard Alert** (🔴 Dark Red #E74C3C)
   - Criteria: ML Risk Score > 70%
   - Meaning: High risk score - requires monitoring

6. **Swift Visitor** (🟡 Gold #F39C12)
   - Criteria: Velocity > 30 km/s, Risk < 40%
   - Meaning: Fast-moving but low-risk asteroid

7. **Tiny Tumbler** (🟢 Light Green #A8E6CF)
   - Criteria: Diameter < 50 km
   - Meaning: Relatively small asteroid

8. **Ancient Wanderer** (🟠 Brown #DDA15E)
   - Criteria: Orbital eccentricity > 0.8
   - Meaning: Highly eccentric orbit - unusual trajectory

---

## IMPLEMENTATION STATUS

✅ **GAMIFIED LABELS** - FULLY IMPLEMENTED
- All 8 label categories defined
- Dynamic label generation based on asteroid properties
- Batch update capability
- Statistics and filtering

✅ **AI SUMMARIES** - FULLY IMPLEMENTED
- Educational markdown summaries
- 7-day cache with TTL expiry
- Size, speed, distance comparisons
- Educational disclaimers

✅ **CROWD WATCH VOTING** - FULLY IMPLEMENTED
- Community voting system (upvote/downvote)
- One vote per user per asteroid
- Trending calculations
- Wilson score interval for statistical accuracy

✅ **WHAT-IF SIMULATIONS** - FULLY IMPLEMENTED
- Impact energy calculations
- Crater size predictions
- Affected area calculations
- Regional and global effects
- Historical event comparisons
- Educational disclaimers on all simulations

---

## ERROR HANDLING

All endpoints return consistent error responses:

```json
{
  "error": "Descriptive error message"
}
```

HTTP Status Codes:
- `200` - Success
- `400` - Bad request (missing/invalid parameters)
- `401` - Unauthorized (authentication required)
- `404` - Not found (asteroid/resource doesn't exist)
- `500` - Server error

---

## TESTING RECOMMENDATIONS

1. **Test Label Generation:**
   - POST `/api/gamification/batch-regenerate-labels`
   - GET `/api/gamification/statistics`

2. **Test Summaries:**
   - POST `/api/summaries/batch-generate`
   - GET `/api/summaries/asteroids/:id`

3. **Test Crowd Watch:**
   - POST `/api/crowd-watch/vote` (with different vote types)
   - GET `/api/crowd-watch/trending`

4. **Test Simulations:**
   - GET `/api/simulations/what-if/:asteroidId`
   - POST `/api/simulations/compare`

---

**Last Updated:** February 8, 2026
**API Version:** 1.0
**Status:** Production Ready ✅
