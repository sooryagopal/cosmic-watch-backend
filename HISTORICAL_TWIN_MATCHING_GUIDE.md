# Historical Twin Matching - Integration Guide

## Overview

The Historical Twin Matching feature compares current asteroids with a database of verified safe-pass NEOs, providing confidence and reassurance through historical context.

## Quick Start

### 1. Backend Integration (Already Complete)
The historical twin service is fully integrated:
- Service: `src/services/historicalTwinService.js`
- Controller: `src/controllers/historicalTwinController.js`
- Routes: `src/routes/historicalTwinRoutes.js`
- App Registration: Added to `src/app.js`

### 2. Frontend Integration

Create a new component:

```tsx
// components/HistoricalTwin.tsx
'use client';

import { useEffect, useState } from 'react';

interface HistoricalTwin {
  twin: any;
  confidence: number;
  metrics: {
    diameterMatch: number;
    velocityMatch: number;
    missDistanceMatch: number;
  };
  reassurance: string;
  siblings: any[];
}

export default function HistoricalTwin({ asteroidId }: { asteroidId: string }) {
  const [twin, setTwin] = useState<HistoricalTwin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTwin = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/asteroids/${asteroidId}/historical-twin`
        );
        const data = await res.json();
        setTwin(data.historicalMatch);
      } catch (error) {
        console.error('Error fetching historical twin:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTwin();
  }, [asteroidId]);

  if (loading) return <div>Loading historical data...</div>;
  if (!twin) return <div>No historical match found</div>;

  return (
    <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-gray-900">
          🔄 Historical Twin: {twin.twin.name}
        </h3>
        <p className="text-sm text-gray-600">
          Passed safely on {twin.twin.passDate}
        </p>
      </div>

      {/* Confidence Meter */}
      <div className="mb-4">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-semibold">Match Confidence</span>
          <span className="text-sm font-bold text-indigo-600">{twin.confidence}%</span>
        </div>
        <div className="w-full bg-gray-300 rounded-full h-3">
          <div
            className="bg-indigo-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${twin.confidence}%` }}
          />
        </div>
      </div>

      {/* Similarity Metrics */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-sm font-semibold text-gray-700">Size Match</div>
          <div className="text-2xl font-bold text-blue-600">
            {twin.metrics.diameterMatch}%
          </div>
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-gray-700">Velocity Match</div>
          <div className="text-2xl font-bold text-green-600">
            {twin.metrics.velocityMatch}%
          </div>
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-gray-700">Distance Match</div>
          <div className="text-2xl font-bold text-purple-600">
            {twin.metrics.missDistanceMatch}%
          </div>
        </div>
      </div>

      {/* Reassurance Message */}
      <div className="bg-white p-4 rounded-lg border-l-4 border-green-500 mb-4">
        <p className="text-sm text-gray-700 italic">"{twin.reassurance}"</p>
      </div>

      {/* Sibling Matches */}
      {twin.siblings && twin.siblings.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-300">
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Other Similar Asteroids</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            {twin.siblings.map((sibling: any) => (
              <li key={sibling.name}>
                • {sibling.name} ({sibling.similarity}% match)
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
```

### 3. Use in Pages

Add to asteroid detail page:

```tsx
import HistoricalTwin from '@/components/HistoricalTwin';

export default function AsteroidDetail({ id }: { id: string }) {
  return (
    <div className="space-y-6">
      {/* ... other components ... */}
      <HistoricalTwin asteroidId={id} />
    </div>
  );
}
```

## API Endpoints Reference

### Get Historical Twin Match
```bash
GET /api/asteroids/:asteroidId/historical-twin

Response:
{
  asteroidId: "2026-XY9",
  historicalMatch: {
    twin: {
      id: "hist_2020-ql2",
      name: "2020 QL2",
      diameter: 1.4,
      velocity: 18.3,
      missDistance: 5200000,
      passDate: "2020-08-27",
      hasCollided: false
    },
    confidence: 82,
    metrics: {
      diameterMatch: 65,
      velocityMatch: 82,
      missDistanceMatch: 100
    },
    siblings: [
      { name: "2021-GH7", similarity: 78 },
      { name: "2023-FW14", similarity: 75 }
    ],
    reassurance: "This asteroid shows strong similarity (82% match) to 2020 QL2...",
    summary: "Similar to 2020 QL2 from 2020: ~1.40km diameter (current: 0.85km)..."
  }
}
```

### Get Twin Statistics
```bash
GET /api/asteroids/:asteroidId/twin-statistics

Response:
{
  asteroidId: "2026-XY9",
  statisticalTwins: {
    sizeTwins: [
      { name: "2020 QL2", diameter: 1.4, year: "2020" },
      { name: "2022 AP7", diameter: 1.6, year: "2022" }
    ],
    velocityTwins: [
      { name: "2021 QS", velocity: 23.7, year: "2021" }
    ],
    proximityTwins: [
      { name: "2020 QL2", missDistance: 5200000, year: "2020" }
    ]
  }
}
```

### Compare Multiple Asteroids
```bash
POST /api/asteroids/compare-with-historical

Request Body:
{
  asteroids: [
    { name: "2026-XY9", diameter: 0.85, velocity: 22.1, missDistance: 5200000 },
    { name: "2026-AB10", diameter: 1.2, velocity: 18.5, missDistance: 3800000 }
  ]
}

Response:
{
  comparisons: [
    { asteroidName: "2026-XY9", historicalMatch: {...} },
    { asteroidName: "2026-AB10", historicalMatch: {...} }
  ],
  summary: {
    totalCompared: 2,
    averageConfidence: 80
  }
}
```

### Get Database Summary
```bash
GET /api/asteroids/historical-database/summary

Response:
{
  historicalDatabase: {
    totalAsteroids: 6,
    diameterRange: {
      min: "0.60",
      max: "1.60",
      average: "1.08"
    },
    velocityRange: {
      min: "18.3",
      max: "25.1",
      average: "21.85"
    },
    safePassCount: 6,
    yearRange: { earliest: 2019, latest: 2023 },
    description: "Historical database contains verified near-Earth objects..."
  }
}
```

## How Similarity Matching Works

### Algorithm Overview
The system calculates similarity on three dimensions:

1. **Diameter Similarity (40% weight)**
   - Compares asteroid sizes
   - Threshold: ±30% variance = 100% match
   - Example: 0.85km vs 1.4km = 65% match

2. **Velocity Similarity (35% weight)**
   - Compares relative speeds
   - Threshold: ±30% variance = 100% match
   - Example: 22.1 km/s vs 18.3 km/s = 82% match

3. **Miss-Distance Similarity (25% weight)**
   - Compares Earth approach distances
   - Threshold: ±40% variance = 100% match
   - Example: 5.2M km vs 5.2M km = 100% match

### Overall Confidence Calculation
```
Overall = (Diameter × 0.40) + (Velocity × 0.35) + (Distance × 0.25)
```

Example:
```
Overall = (65% × 0.40) + (82% × 0.35) + (100% × 0.25)
        = 26% + 28.7% + 25%
        = 79.7% → 80% confidence
```

## Reassurance Messaging Logic

Messages are generated based on:
1. **Confidence Level**: Higher confidence = stronger reassurance
2. **Safe History**: All matched asteroids have safe passage history
3. **Educational Framing**: Non-alarmist, data-driven language

### Message Templates
```
High Confidence (≥85%):
"With very high similarity metrics, we can be confident in our safety assessment."

Medium Confidence (70-84%):
"The characteristics are quite similar, providing good historical context."

Lower Confidence (<70%):
"While characteristics differ somewhat, historical comparisons remain valuable."

Safe Pass History:
"All historically similar asteroids passed without incident, adding to our confidence
in impact assessments."
```

## Historical Database

Current database includes 6 verified safe-pass NEOs:

| Name | Diameter | Velocity | Year | Status |
|------|----------|----------|------|--------|
| 2023 FW14 | 1.2 km | 21.4 km/s | 2023 | ✅ Safe |
| 2022 AP7 | 1.6 km | 22.5 km/s | 2022 | ✅ Safe |
| 2021 GH7 | 0.8 km | 25.1 km/s | 2021 | ✅ Safe |
| 2021 QS | 0.95 km | 23.7 km/s | 2021 | ✅ Safe |
| 2020 QL2 | 1.4 km | 18.3 km/s | 2020 | ✅ Safe |
| 2019 LD2 | 0.6 km | 19.8 km/s | 2019 | ✅ Safe |

### Adding More Historical Data
To expand the database, edit `historicalTwinService.js`:

```javascript
static HISTORICAL_NEOS = [
  {
    id: 'hist_2024_xx1',
    name: '2024-XX1',
    diameter: 0.9,
    velocity: 20.5,
    missDistance: 6000000,
    passDate: '2024-06-15',
    hasCollided: false,
  },
  // ... more entries
];
```

## Key Features

✅ **Confidence Scoring**: 0-100% match confidence  
✅ **Multi-Metric Analysis**: Size, velocity, proximity  
✅ **Safe History**: All asteroids have safe pass history  
✅ **Reassurance Messaging**: Calm, educational language  
✅ **Sibling Matching**: Find similar asteroids  
✅ **Batch Processing**: Compare multiple asteroids  
✅ **Database Summary**: View database statistics  

## Testing

### Manual Testing
```bash
# Test API endpoint
curl "http://localhost:5001/api/asteroids/2026-XY9/historical-twin"

# Compare multiple asteroids
curl -X POST "http://localhost:5001/api/asteroids/compare-with-historical" \
  -H "Content-Type: application/json" \
  -d '{
    "asteroids": [
      { "name": "2026-XY9", "diameter": 0.85, "velocity": 22.1, "missDistance": 5200000 }
    ]
  }'

# Get database summary
curl "http://localhost:5001/api/asteroids/historical-database/summary"
```

### Postman Testing
Import the Postman collection and use the "Historical Twin Matching" folder.

## Troubleshooting

**Q: Why is confidence low?**
A: Asteroid characteristics differ significantly from historical database. Add more diverse historical data for better matches.

**Q: Can I customize reassurance messages?**
A: Yes, edit the `buildReassuranceMessage()` function in `historicalTwinService.js`.

**Q: How do I add more historical asteroids?**
A: Edit the `HISTORICAL_NEOS` array in `historicalTwinService.js` and restart the server.

---

**Integration Status:** ✅ COMPLETE  
**Last Updated:** February 8, 2026  
**Maintained By:** AI Systems Team
