# Cosmic Watch - Mission Control Backend API Documentation

**Version:** 2.0.0  
**Base URL:** `http://localhost:5000/api`  
**Status:** Production Ready

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Asteroids](#asteroids)
3. [Dashboard](#dashboard)
4. [Alerts & Notifications](#alerts--notifications)
5. [Orbits & Visualization](#orbits--visualization)
6. [Preferences](#preferences)
7. [Watchlist](#watchlist)
8. [Error Handling](#error-handling)

---

## Authentication

### Register User
**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "username": "spacewatcher",
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "spacewatcher",
    "email": "user@example.com"
  }
}
```

---

### Login User
**POST** `/auth/login`

Authenticate and get JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "spacewatcher",
    "email": "user@example.com"
  }
}
```

---

## Asteroids

### Get Asteroid Feed
**GET** `/asteroids/feed`

Get today's close approach asteroids from NASA.

**Parameters:**
- `date` (optional): Date in YYYY-MM-DD format

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "433 Eros",
      "nasaId": "2433",
      "diameter": 8400,
      "velocityKmsPerSec": 23.5,
      "missDistance": 225000000,
      "closeApproachDate": "2024-02-14",
      "isPotentiallyHazardous": false,
      "riskScore": 35,
      "riskLevel": "LOW"
    }
  ],
  "count": 50
}
```

---

### Get All Asteroids
**GET** `/asteroids/all`

Get all asteroids in the database with pagination.

**Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)
- `sortBy` (optional): Sort field (riskScore, diameter, missDistance)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "99942 Apophis",
      "nasaId": "99942",
      "riskScore": 78,
      "riskLevel": "HIGH",
      "isPotentiallyHazardous": true
    }
  ],
  "pagination": {
    "total": 2847,
    "page": 1,
    "limit": 20,
    "pages": 143
  }
}
```

---

### Get Asteroid by Risk Level
**GET** `/asteroids/risk/:level`

Get asteroids filtered by risk level (LOW, MEDIUM, HIGH).

**Parameters:**
- `level`: LOW, MEDIUM, or HIGH

**Response:**
```json
{
  "success": true,
  "data": [...],
  "count": 42
}
```

---

### Get Asteroid Details
**GET** `/asteroids/:asteroidId/detail`

Get comprehensive details for a specific asteroid.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "99942 Apophis",
    "nasaId": "99942",
    "physical": {
      "diameter": {
        "meters": 370,
        "kilometers": "0.37",
        "miles": "0.23"
      },
      "isPotentiallyHazardous": true
    },
    "orbital": {
      "velocity": {
        "kmsPerSec": 18.6,
        "kmPerHour": "66960",
        "milesPerHour": "41607"
      },
      "missDistance": {
        "kilometers": 31500000,
        "miles": "19568850",
        "earthRadii": "4942.35",
        "lunarDistances": "81.986"
      }
    },
    "riskAnalysis": {
      "score": 72,
      "level": "HIGH",
      "components": {
        "size": "29.60",
        "velocity": "27.90",
        "proximity": "5.40",
        "hazardFlag": 10
      }
    }
  }
}
```

---

## Dashboard

### Get Global Summary
**GET** `/dashboard/summary` (Auth Required)

Get overall dashboard summary.

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalNEOs": 2847,
      "hazardousCount": 312,
      "hazardousPercentage": "10.96",
      "watchlistItems": 5,
      "unreadAlerts": 3,
      "nextCloseApproach": {
        "name": "2023 BR",
        "closeApproachDate": "2024-01-15",
        "missDistance": 4500000,
        "riskScore": 62
      }
    },
    "riskAnalysis": {
      "distribution": [
        {
          "range": "LOW (0-30)",
          "count": 1924,
          "sampleAsteroids": ["2023 AR", "2023 BN", "2023 CO"]
        }
      ],
      "topRiskyAsteroids": [...],
      "averageRiskScore": 42
    },
    "alerts": {
      "unreadCount": 3,
      "criticalCount": 1
    },
    "trending": {
      "newAsteroidsThisWeek": 23,
      "highRiskDiscoveriesThisMonth": 8
    }
  }
}
```

---

### Get User Dashboard
**GET** `/dashboard/user` (Auth Required)

Get personalized user dashboard.

**Response:**
```json
{
  "success": true,
  "data": {
    "watchlist": {
      "count": 5,
      "items": [...],
      "highRiskCount": 2
    },
    "recentAlerts": [...],
    "upcomingApproaches": [...],
    "lastUpdated": "2024-01-10T14:23:45.000Z"
  }
}
```

---

### Get Risk Distribution
**GET** `/dashboard/risk-distribution`

Get risk distribution across all asteroids.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "range": "LOW (0-30)",
      "count": 1924,
      "sampleAsteroids": [...]
    },
    {
      "range": "MEDIUM (30-50)",
      "count": 654,
      "sampleAsteroids": [...]
    }
  ]
}
```

---

### Get Top Risky Asteroids
**GET** `/dashboard/top-risky`

Get the riskiest asteroids.

**Parameters:**
- `limit` (optional): Number of results (default: 10, max: 50)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "name": "99942 Apophis",
      "riskScore": 78,
      "diameter": 370,
      "missDistance": 31500000
    }
  ],
  "count": 10
}
```

---

### Get Statistics
**GET** `/dashboard/stats` (Auth Required)

Get detailed dashboard statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "database": {
      "totalNEOs": 2847,
      "hazardousCount": 312,
      "hazardousPercentage": "10.96",
      "averageRiskScore": 42
    },
    "recent": {
      "newAsteroidsThisWeek": 23,
      "newHighRiskThisMonth": 8
    },
    "user": {
      "watchlistItems": 5
    }
  }
}
```

---

## Alerts & Notifications

### Get User Alerts
**GET** `/alerts` (Auth Required)

Get alerts with filtering and pagination.

**Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `onlyUnread` (optional): true/false
- `alertType` (optional): HIGH_RISK, CLOSE_APPROACH, NEW_DISCOVERY, WATCHLIST_UPDATE
- `severity` (optional): LOW, MEDIUM, HIGH, CRITICAL

**Response:**
```json
{
  "success": true,
  "data": {
    "alerts": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "asteroidName": "99942 Apophis",
        "alertType": "HIGH_RISK",
        "severity": "HIGH",
        "message": "⚠️ Asteroid Apophis has a risk score of 78/100",
        "isRead": false,
        "isDismissed": false,
        "createdAt": "2024-01-10T14:23:45.000Z"
      }
    ],
    "pagination": {
      "total": 42,
      "page": 1,
      "limit": 10,
      "pages": 5
    }
  }
}
```

---

### Mark Alert as Read
**POST** `/alerts/:id/read` (Auth Required)

Mark a specific alert as read.

**Response:**
```json
{
  "success": true,
  "message": "Alert marked as read",
  "data": { /* alert object */ }
}
```

---

### Dismiss Alert
**POST** `/alerts/:id/dismiss` (Auth Required)

Dismiss an alert.

**Response:**
```json
{
  "success": true,
  "message": "Alert dismissed",
  "data": { /* alert object */ }
}
```

---

### Get Alert Statistics
**GET** `/alerts/stats` (Auth Required)

Get alert statistics for the user.

**Response:**
```json
{
  "success": true,
  "data": {
    "byType": [
      { "_id": "HIGH_RISK", "count": 5 },
      { "_id": "CLOSE_APPROACH", "count": 3 }
    ],
    "bySeverity": [
      { "_id": "CRITICAL", "count": 2 },
      { "_id": "HIGH", "count": 4 }
    ],
    "unreadCount": 6,
    "totalCount": 42
  }
}
```

---

## Orbits & Visualization

### Get Orbit Data
**GET** `/orbits/:asteroidId` (Auth Required)

Get orbital parameters and visualization data for an asteroid.

**Response:**
```json
{
  "success": true,
  "data": {
    "basic": {
      "name": "99942 Apophis",
      "nasaId": "99942",
      "diameter": 370,
      "isPotentiallyHazardous": true
    },
    "orbital": {
      "semiMajorAxis": 1.098,
      "eccentricity": 0.191,
      "inclination": 3.339,
      "orbitalPeriod": 0.998,
      "relativeVelocity": 18.6
    },
    "approaches": [
      {
        "date": "2024-04-13",
        "missDistanceKm": 31500000,
        "missDistanceEarthRadii": "4942.35",
        "velocityKmsPerSec": 18.6,
        "isCritical": false
      }
    ],
    "riskProfile": { /* detailed risk analysis */ },
    "visualization": { /* 3D visualization parameters */ }
  }
}
```

---

### Get 3D Visualization Data
**GET** `/orbits/:asteroidId/visualization` (Auth Required)

Get 3D visualization parameters.

**Response:**
```json
{
  "success": true,
  "data": {
    "3dModel": {
      "type": "sphere",
      "radius": 37,
      "color": "#FF4500"
    },
    "orbit": {
      "semiMajorAxis": 109.8,
      "eccentricity": 0.191,
      "inclination": 3.339,
      "color": "#FF4500"
    },
    "approach": {
      "date": "2024-04-13",
      "distanceKm": 31500000,
      "dangerZone": false
    }
  }
}
```

---

### Get Risk Profile
**GET** `/orbits/:asteroidId/risk-profile` (Auth Required)

Get detailed risk profile.

**Response:**
```json
{
  "success": true,
  "data": {
    "overallRisk": {
      "score": 72,
      "level": "HIGH",
      "percentage": 72
    },
    "components": {
      "sizeRisk": 14.8,
      "velocityRisk": 27.9,
      "proximityRisk": 5.4,
      "hazardRisk": 10
    },
    "classification": {
      "isPotentiallyHazardous": true,
      "diameter": 370,
      "diameterCategory": "SMALL",
      "velocityCategory": "NORMAL"
    }
  }
}
```

---

## Preferences

### Get User Preferences
**GET** `/preferences` (Auth Required)

Get user's alert and notification preferences.

**Response:**
```json
{
  "success": true,
  "data": {
    "alertSettings": {
      "enableHighRiskAlerts": true,
      "enableCloseApproachAlerts": true,
      "enableNewDiscoveryAlerts": false,
      "enableWatchlistAlerts": true
    },
    "thresholds": {
      "riskScoreThreshold": 50,
      "missDistanceThreshold": 6371,
      "daysThreshold": 30,
      "diameterThreshold": 100
    },
    "notificationPreferences": {
      "email": false,
      "push": true,
      "inApp": true
    },
    "dashboard": {
      "defaultView": "SUMMARY",
      "itemsPerPage": 10,
      "sortBy": "RISK_SCORE"
    },
    "dataPreferences": {
      "useMetricSystem": true,
      "timezone": "UTC"
    }
  }
}
```

---

### Update Preferences
**PUT** `/preferences` (Auth Required)

Update user preferences.

**Request Body:**
```json
{
  "alertSettings": {
    "enableHighRiskAlerts": true
  },
  "thresholds": {
    "riskScoreThreshold": 60
  }
}
```

---

### Update Alert Thresholds
**PUT** `/preferences/thresholds` (Auth Required)

Update alert thresholds.

**Request Body:**
```json
{
  "riskScoreThreshold": 60,
  "missDistanceThreshold": 8000,
  "daysThreshold": 45,
  "diameterThreshold": 150
}
```

---

### Update Alert Settings
**PUT** `/preferences/alerts` (Auth Required)

Update alert notification settings.

**Request Body:**
```json
{
  "enableHighRiskAlerts": true,
  "enableCloseApproachAlerts": true,
  "enableNewDiscoveryAlerts": false,
  "enableWatchlistAlerts": true
}
```

---

## Watchlist

### Add to Watchlist
**POST** `/watchlist` (Auth Required)

Add an asteroid to watchlist.

**Request Body:**
```json
{
  "asteroidId": "507f1f77bcf86cd799439011"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Asteroid added to watchlist",
  "data": { /* watchlist item */ }
}
```

---

### Get Watchlist
**GET** `/watchlist` (Auth Required)

Get user's watchlist.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "asteroidId": "507f1f77bcf86cd799439012",
      "asteroidName": "99942 Apophis",
      "riskScore": 78,
      "addedAt": "2024-01-10T14:23:45.000Z"
    }
  ],
  "count": 5
}
```

---

### Remove from Watchlist
**DELETE** `/watchlist/:watchlistId` (Auth Required)

Remove asteroid from watchlist.

**Response:**
```json
{
  "success": true,
  "message": "Asteroid removed from watchlist"
}
```

---

## Error Handling

All endpoints return consistent error responses:

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Invalid input parameters"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Authentication required"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Resource not found"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Server error occurred"
}
```

---

## Common Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Server Error |

---

## Authentication Headers

All protected endpoints require:

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

---

## Rate Limiting

Currently no rate limiting. Future versions will implement:
- 100 requests per minute per user
- 1000 requests per hour per user

---

## Pagination

Endpoints supporting pagination include:

```json
{
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "pages": 5
  }
}
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

