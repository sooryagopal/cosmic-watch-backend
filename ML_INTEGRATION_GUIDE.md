# ML Integration Guide

## 🎯 Quick Start: Using the ML System

### Step 1: Train the Model

Once you have imported asteroids from NASA, train the ML model:

```bash
curl -X POST http://localhost:5000/api/ml/train \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

**Response:**
```json
{
  "message": "✅ Model trained successfully",
  "training": {
    "samplesUsed": 156,
    "trainingDate": "2024-02-07T12:34:56Z",
    "featureImportance": {
      "missDistance": "32.1%",
      "estimatedDiameterMax": "28.5%",
      "relativeVelocity": "24.3%",
      "isPotentiallyHazardous": "8.7%",
      "daysUntilApproach": "6.4%"
    }
  }
}
```

### Step 2: Get ML Prediction for an Asteroid

```bash
curl -X POST http://localhost:5000/api/ml/predict/ASTEROID_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "asteroidId": "507b735d9e2c14c8c73d5145",
  "asteroidName": "2023 DA",
  "mlPrediction": {
    "riskScore": 28,
    "riskLabel": "LOW",
    "confidence": 0.95,
    "features": {
      "diameter": 45,
      "missDistance": 500000,
      "velocity": 8,
      "hazardous": false,
      "closeApproachDate": "2024-03-15T00:00:00Z"
    }
  },
  "interpretation": "This asteroid poses a LOW risk..."
}
```

### Step 3: Batch Predict Multiple Asteroids

```bash
curl -X POST http://localhost:5000/api/ml/predict-batch \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "asteroidIds": [
      "507b735d9e2c14c8c73d5145",
      "507b735d9e2c14c8c73d5146",
      "507b735d9e2c14c8c73d5147"
    ]
  }'
```

---

## 📊 API Reference

### Training Endpoints

#### POST /api/ml/train
Train the model on all asteroid data in the database

**Authentication:** Required (Bearer JWT)

**Request Body:** None

**Response:**
```json
{
  "message": "✅ Model trained successfully",
  "training": {
    "samplesUsed": number,
    "trainingDate": "ISO8601 string",
    "featureNames": ["estimatedDiameterMax", ...],
    "featureImportance": { ... }
  },
  "samplePredictions": [ ... ],
  "explanation": "string"
}
```

---

### Prediction Endpoints

#### POST /api/ml/predict/:asteroidId
Predict risk for a single asteroid

**Authentication:** Required (Bearer JWT)

**Parameters:**
- `asteroidId` (URL param): MongoDB ObjectId of asteroid

**Response:**
```json
{
  "asteroidId": "string",
  "asteroidName": "string",
  "mlPrediction": {
    "riskScore": number (0-100),
    "riskLabel": "LOW" | "MEDIUM" | "HIGH",
    "confidence": number (0.75-0.95),
    "features": { ... }
  },
  "interpretation": "string"
}
```

**Error Responses:**
- `404`: Asteroid not found
- `500`: Prediction failed

---

#### POST /api/ml/predict-batch
Predict risks for multiple asteroids

**Authentication:** Required (Bearer JWT)

**Request Body:**
```json
{
  "asteroidIds": ["id1", "id2", "id3"]
}
```

**Response:**
```json
{
  "total": number,
  "predictions": [
    {
      "asteroidId": "string",
      "asteroidName": "string",
      "riskScore": number,
      "riskLabel": "string",
      "confidence": number,
      "interpretation": "string"
    }
  ]
}
```

---

#### GET /api/ml/model-info
Get information about the trained model

**Authentication:** Required (Bearer JWT)

**Response (If trained):**
```json
{
  "trained": true,
  "samplesUsed": number,
  "trainingDate": "ISO8601 string",
  "featureNames": [...],
  "featureImportance": { ... }
}
```

**Response (If not trained):**
```json
{
  "trained": false,
  "message": "No model trained yet. Call POST /ml/train to train."
}
```

---

#### GET /api/ml/explanation
Get ML model explanation (no authentication required)

**Response:**
```json
{
  "modelType": "Decision Tree Ensemble",
  "explanation": "## ML Risk Analysis Engine\n\n### Model Type..."
}
```

---

## 🧪 Testing with Postman

A complete Postman collection is available with all ML endpoints pre-configured.

### Import Collection

1. Open Postman
2. Click **Import** → **File**
3. Select `Cosmic_Watch_API.postman_collection.json`
4. All endpoints will be automatically configured

### ML Endpoints in Collection

```
Cosmic Watch API
├── Authentication
│   ├── Register
│   └── Login
├── Machine Learning
│   ├── Train Model
│   ├── Predict Single Asteroid
│   ├── Predict Batch
│   ├── Get Model Info
│   └── Get ML Explanation
└── ... [other endpoints]
```

---

## 🔄 Integration with Other Features

### Dashboard Integration

The dashboard automatically displays ML risk scores:

```bash
GET /api/dashboard/summary
```

Returns:
```json
{
  "totalNEOs": 156,
  "hazardousCount": 12,
  "highRiskCount": 3,  // Uses mlRiskLabel
  "mediumRiskCount": 8,
  "lowRiskCount": 145,
  "closestApproach": { ... },
  "highestMlRisk": { ... }
}
```

### Alert Integration

Alerts can be triggered based on ML risk scores:

```javascript
// In alertService.js
const mlRiskLabel = asteroid.mlRiskLabel || asteroid.riskLevel;

if (mlRiskLabel === 'HIGH') {
  // Create critical alert
}
```

### Watchlist Integration

Users can track ML risk scores for their watchlist asteroids:

```bash
GET /api/watchlist
```

Each asteroid includes:
```json
{
  "asteroidId": "...",
  "name": "...",
  "mlRiskScore": 75,
  "mlRiskLabel": "HIGH",
  "mlConfidence": 0.95
}
```

---

## 📈 Understanding Risk Scores

### Risk Score Ranges

| Range | Label | Meaning | Action |
|-------|-------|---------|--------|
| 0-34 | LOW | Safe distance, small size, or slow moving | Monitor |
| 35-64 | MEDIUM | Requires monitoring and attention | Plan |
| 65-100 | HIGH | Large, fast, or close approach | Alert |

### Confidence Scores

| Confidence | Meaning |
|-----------|---------|
| 0.95 | Very high confidence (extreme scores) |
| 0.85 | High confidence (clear categories) |
| 0.75 | Moderate confidence (borderline cases) |

---

## 🛠️ Advanced Usage

### Training on Custom Data

You can programmatically train the model:

```javascript
const mlService = require('./services/mlService');

const customData = [
  {
    estimatedDiameterMax: 250,
    missDistance: 125000,
    relativeVelocity: 15,
    isPotentiallyHazardous: false,
    closeApproachDate: new Date()
  },
  // ... more asteroids
];

const stats = mlService.train(customData);
console.log('Feature Importance:', stats.featureImportance);
```

### Making Predictions Programmatically

```javascript
const mlService = require('./services/mlService');

const asteroid = {
  estimatedDiameterMax: 500,
  missDistance: 50000,
  relativeVelocity: 25,
  isPotentiallyHazardous: true,
  closeApproachDate: new Date()
};

const prediction = mlService.predict(asteroid);
console.log(`Risk: ${prediction.riskLabel} (Score: ${prediction.riskScore})`);
```

### Batch Predictions

```javascript
const predictions = mlService.batchPredict([asteroid1, asteroid2, asteroid3]);
predictions.forEach(pred => {
  console.log(`${pred.asteroidId}: ${pred.riskLabel}`);
});
```

---

## 🐛 Troubleshooting

### Model Not Trained
**Problem:** `No model trained yet` error

**Solution:**
```bash
1. Make sure asteroids are imported from NASA
2. Call POST /api/ml/train
3. Check response for training status
```

### Prediction Failures
**Problem:** Prediction endpoint returns 500 error

**Solution:**
```bash
1. Verify asteroid exists: GET /api/asteroids/:asteroidId
2. Check ML service logs
3. Ensure all required fields are present
```

### Model File Corrupted
**Problem:** Model won't load on startup

**Solution:**
```bash
1. Delete src/ml/trained_model.json
2. Server will start with default parameters
3. Retrain model: POST /api/ml/train
```

---

## 📚 Related Documentation

- [ML_DOCUMENTATION.md](./ML_DOCUMENTATION.md) - Detailed model architecture
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - All API endpoints
- [README.md](./README.md) - Project setup and overview
- [QUICKSTART.md](./QUICKSTART.md) - 5-minute quick start guide

---

## ✨ Key Features

✅ **Explainable AI** - Every prediction traceable to decision rules  
✅ **Fast Training** - < 1 second on typical dataset  
✅ **Batch Processing** - Handle 1000s of asteroids at once  
✅ **Persistent Model** - Saved to disk, loads on startup  
✅ **Feature Importance** - Understand what matters most  
✅ **Confidence Scoring** - Know how sure we are  
✅ **Zero Dependencies** - Pure JavaScript, no external ML services  

---

**Last Updated:** February 7, 2026  
**ML Version:** 1.0  
**Status:** Production Ready ✅
