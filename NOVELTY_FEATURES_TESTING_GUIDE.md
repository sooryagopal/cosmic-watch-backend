# NOVELTY FEATURES - TESTING GUIDE

**Purpose:** Step-by-step guide to test all 4 novelty features in the Cosmic Watch system  
**Estimated Time:** 15-20 minutes for full test coverage  

---

## PRE-TEST REQUIREMENTS

✅ Backend server running: `npm start` on port 5000  
✅ MongoDB connected and running  
✅ Sample data seeded (contains asteroids)  
✅ Postman installed (optional but recommended)  
✅ API base URL: `http://localhost:5000/api`  

---

## TEST SETUP

### Get an Asteroid ID
First, retrieve an asteroid ID to use in tests:

```bash
curl http://localhost:5000/api/asteroids | jq '.[0]._id'
```

**Save this ID as:** `ASTEROID_ID`

---

## TEST SUITE 1: GAMIFIED LABELS

### 1.1 Regenerate Labels for All Asteroids
```bash
curl -X POST http://localhost:5000/api/gamification/batch-regenerate-labels
```

**Expected Response:**
```json
{
  "success": true,
  "asteroidCount": 5,
  "message": "Labels regenerated for 5 asteroids"
}
```

**Verification:** ✅ No error, message indicates number of asteroids

### 1.2 Get All Available Labels
```bash
curl http://localhost:5000/api/gamification/labels
```

**Expected Response:**
```json
{
  "totalLabels": 8,
  "labels": [
    {
      "label": "Speed Demon",
      "count": 2,
      "color": "#FF6B6B",
      "description": "Moving at extreme velocity (>25 km/s)"
    },
    ...
  ]
}
```

**Verification:**
- ✅ totalLabels == 8
- ✅ Each label has color and description
- ✅ Count > 0 for at least some labels

### 1.3 Get Labels for Specific Asteroid
```bash
curl http://localhost:5000/api/gamification/asteroids/ASTEROID_ID/labels
```

**Expected Response:**
```json
{
  "asteroidId": "ASTEROID_ID",
  "asteroidName": "2021 QX",
  "labels": ["Speed Demon", "Close-Call"],
  "labelDetails": [...]
}
```

**Verification:**
- ✅ Asteroid found
- ✅ Labels array populated
- ✅ Label details include color and description

### 1.4 Get Asteroids by Specific Label
```bash
curl http://localhost:5000/api/gamification/labels/Speed%20Demon
```

**Expected Response:**
```json
{
  "label": "Speed Demon",
  "count": 2,
  "asteroids": [...]
}
```

**Verification:**
- ✅ Returns asteroids with that label
- ✅ Count matches asteroids array length

### 1.5 Get Label Statistics
```bash
curl http://localhost:5000/api/gamification/statistics
```

**Expected Response:**
```json
{
  "totalLabels": 8,
  "statistics": [
    {
      "label": "Speed Demon",
      "count": 2,
      "avgRiskScore": "45.50",
      "color": "#FF6B6B",
      "description": "..."
    },
    ...
  ]
}
```

**Verification:**
- ✅ 8 labels total
- ✅ Statistics sorted by count
- ✅ avgRiskScore calculated

---

## TEST SUITE 2: AI SUMMARIES

### 2.1 Generate Summaries for All Asteroids
```bash
curl -X POST http://localhost:5000/api/summaries/batch-generate
```

**Expected Response:**
```json
{
  "success": true,
  "asteroidCount": 5,
  "message": "Summaries generated/refreshed for 5 asteroids"
}
```

**Verification:** ✅ All asteroids processed

### 2.2 Get Summary for Specific Asteroid
```bash
curl http://localhost:5000/api/summaries/asteroids/ASTEROID_ID
```

**Expected Response:**
```json
{
  "asteroidId": "ASTEROID_ID",
  "asteroidName": "2021 QX",
  "summary": "# Asteroid: 2021 QX\n\n## Size\n...",
  "cachedAt": "2025-02-08T...",
  "expiresAt": "2025-02-15T...",
  "isFresh": true
}
```

**Verification:**
- ✅ Summary is markdown formatted
- ✅ Contains sections for Size, Speed, Approach
- ✅ expiresAt is 7 days from cachedAt
- ✅ isFresh == true

### 2.3 Get Summary with Force Refresh
```bash
curl "http://localhost:5000/api/summaries/asteroids/ASTEROID_ID?forceRefresh=true"
```

**Expected Response:**
Same as 2.2 but with updated timestamp

**Verification:**
- ✅ cachedAt updates to current time
- ✅ Content regenerated
- ✅ New expiresAt calculated

### 2.4 Get Batch Summaries
```bash
curl -X POST http://localhost:5000/api/summaries/batch \
  -H "Content-Type: application/json" \
  -d '{"asteroidIds": ["ASTEROID_ID"]}'
```

**Expected Response:**
```json
{
  "count": 1,
  "summaries": [
    {
      "asteroidId": "ASTEROID_ID",
      "asteroidName": "2021 QX",
      "summary": "...",
      "cachedAt": "...",
      "expiresAt": "..."
    }
  ]
}
```

**Verification:** ✅ Returns summaries for requested IDs

### 2.5 Get Summary Statistics
```bash
curl http://localhost:5000/api/summaries/statistics
```

**Expected Response:**
```json
{
  "totalAsteroids": 5,
  "cacheStatistics": {
    "cached": 5,
    "expired": 0,
    "pending": 0,
    "cacheHitRate": "100.00"
  }
}
```

**Verification:**
- ✅ totalAsteroids matches database
- ✅ cached + expired + pending == totalAsteroids
- ✅ cacheHitRate is percentage

---

## TEST SUITE 3: CROWD WATCH VOTING

### 3.1 Add Upvote
```bash
curl -X POST http://localhost:5000/api/crowd-watch/vote \
  -H "Content-Type: application/json" \
  -d '{
    "asteroidId": "ASTEROID_ID",
    "userId": "user_test_1",
    "voteType": "UPVOTE"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "asteroidId": "ASTEROID_ID",
  "userId": "user_test_1",
  "voteType": "UPVOTE",
  "upvotes": 1,
  "downvotes": 0,
  "communityScore": 1
}
```

**Verification:**
- ✅ Vote recorded
- ✅ Counts updated
- ✅ communityScore = upvotes - downvotes

### 3.2 Change Vote to Downvote
```bash
curl -X POST http://localhost:5000/api/crowd-watch/vote \
  -H "Content-Type: application/json" \
  -d '{
    "asteroidId": "ASTEROID_ID",
    "userId": "user_test_1",
    "voteType": "DOWNVOTE"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "voteType": "DOWNVOTE",
  "upvotes": 0,
  "downvotes": 1,
  "communityScore": -1
}
```

**Verification:**
- ✅ Previous vote replaced
- ✅ One vote per user enforced
- ✅ Counts updated correctly

### 3.3 Add Multiple Votes
```bash
# User 2 upvotes
curl -X POST http://localhost:5000/api/crowd-watch/vote \
  -H "Content-Type: application/json" \
  -d '{"asteroidId": "ASTEROID_ID", "userId": "user_test_2", "voteType": "UPVOTE"}'

# User 3 upvotes
curl -X POST http://localhost:5000/api/crowd-watch/vote \
  -H "Content-Type: application/json" \
  -d '{"asteroidId": "ASTEROID_ID", "userId": "user_test_3", "voteType": "UPVOTE"}'
```

**Verification:** ✅ Multiple votes accepted

### 3.4 Get Vote Counts
```bash
curl http://localhost:5000/api/crowd-watch/asteroids/ASTEROID_ID/votes
```

**Expected Response:**
```json
{
  "asteroidId": "ASTEROID_ID",
  "asteroidName": "2021 QX",
  "upvotes": 2,
  "downvotes": 1,
  "communityScore": 1,
  "totalVotes": 3
}
```

**Verification:**
- ✅ Counts match total votes added
- ✅ communityScore = 2 - 1

### 3.5 Get Trending Asteroids
```bash
curl "http://localhost:5000/api/crowd-watch/trending?limit=10&days=7"
```

**Expected Response:**
```json
{
  "timeframe": "Last 7 days",
  "count": 1,
  "asteroids": [
    {
      "name": "2021 QX",
      "mlRiskScore": 65,
      "communityVotes": {
        "upvotes": 2,
        "downvotes": 1,
        "communityScore": 1,
        "totalVotes": 3
      }
    }
  ]
}
```

**Verification:**
- ✅ Asteroids sorted by community score
- ✅ Only recent votes included
- ✅ Vote counts match previous test

### 3.6 Get User Vote History
```bash
curl "http://localhost:5000/api/crowd-watch/user/votes?userId=user_test_1"
```

**Expected Response:**
```json
{
  "userId": "user_test_1",
  "voteCount": 1,
  "votes": [
    {
      "asteroidId": "ASTEROID_ID",
      "asteroidId_details": {
        "name": "2021 QX",
        "mlRiskScore": 65
      },
      "voteType": "DOWNVOTE",
      "votedAt": "2025-02-08T..."
    }
  ]
}
```

**Verification:**
- ✅ Shows user's vote history
- ✅ Latest vote shown
- ✅ Vote type is current

### 3.7 Get Global Statistics
```bash
curl http://localhost:5000/api/crowd-watch/statistics
```

**Expected Response:**
```json
{
  "totalVotes": 3,
  "upvotes": 2,
  "downvotes": 1,
  "uniqueVoters": 3,
  "asteroidsWithVotes": 1,
  "topVotedAsteroids": [...]
}
```

**Verification:**
- ✅ Totals match votes added
- ✅ Top asteroids ranked by votes
- ✅ Unique voters counted correctly

### 3.8 Remove Vote
```bash
curl -X DELETE "http://localhost:5000/api/crowd-watch/asteroids/ASTEROID_ID/vote?userId=user_test_1"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Vote removed",
  "asteroidId": "ASTEROID_ID"
}
```

**Verification:**
- ✅ Vote removed
- ✅ Verify with GET votes - downvotes should be 0

---

## TEST SUITE 4: WHAT-IF SIMULATIONS

### 4.1 Get Full Impact Scenario
```bash
curl http://localhost:5000/api/simulations/what-if/ASTEROID_ID
```

**Expected Response:**
```json
{
  "asteroidId": "ASTEROID_ID",
  "asteroidName": "2021 QX",
  "scenario": {
    "disclaimer": "⚠️ EDUCATIONAL SIMULATION ONLY...",
    "asteroidName": "2021 QX",
    "diameter": 1.5,
    "velocity": 20,
    "energy": {
      "megatons": 15000,
      "joules": "6.28e+16",
      "hiroshimaBombs": 1000000,
      "magnitude": "Extinction-Level"
    },
    "impactType": "Large Impact...",
    "craterSize": {
      "diameter": "22.5",
      "depth": "7.5"
    },
    "affectedArea": {...},
    "regionalEffects": [...],
    "globalEffects": [...],
    "comparisons": [...]
  }
}
```

**Verification:**
- ✅ Contains all scenario sections
- ✅ Disclaimer present
- ✅ Energy calculations realistic
- ✅ Crater size calculated
- ✅ Effects listed

### 4.2 Calculate Impact Energy
```bash
curl -X POST http://localhost:5000/api/simulations/energy-calculation \
  -H "Content-Type: application/json" \
  -d '{"diameterKm": 1.5, "velocityKmS": 20}'
```

**Expected Response:**
```json
{
  "input": {
    "diameterKm": 1.5,
    "velocityKmS": 20
  },
  "energy": {
    "megatons": 15000,
    "joules": "6.28e+16",
    "hiroshimaBombs": 1000000,
    "magnitude": "Extinction-Level"
  },
  "explanation": "An asteroid of 1.5km diameter traveling at 20km/s would impact with approximately 15000 megatons of energy..."
}
```

**Verification:**
- ✅ Energy calculated
- ✅ Joules in scientific notation
- ✅ Hiroshima comparison provided
- ✅ Magnitude classified
- ✅ Explanation includes numbers

### 4.3 Calculate Crater Size
```bash
curl -X POST http://localhost:5000/api/simulations/crater-size \
  -H "Content-Type: application/json" \
  -d '{"diameterKm": 1.5}'
```

**Expected Response:**
```json
{
  "input": {"diameterKm": 1.5},
  "crater": {
    "diameter": "22.5",
    "diameterUnit": "km",
    "depth": "7.5",
    "depthUnit": "km",
    "volume": "990.5",
    "volumeUnit": "km³",
    "estimateNote": "Simplified crater model..."
  },
  "explanation": "An asteroid of 1.5km would create a crater approximately 22.5km in diameter..."
}
```

**Verification:**
- ✅ Crater diameter ~15x asteroid diameter
- ✅ Depth ~1/3 of diameter
- ✅ Volume calculated
- ✅ Units included

### 4.4 Calculate Affected Area
```bash
curl -X POST http://localhost:5000/api/simulations/affected-area \
  -H "Content-Type: application/json" \
  -d '{"diameterKm": 1.5}'
```

**Expected Response:**
```json
{
  "input": {"diameterKm": 1.5},
  "area": {
    "blastRadius": "215.4",
    "blastRadiusUnit": "km",
    "affectedArea": "145867.2",
    "affectedAreaUnit": "km²",
    "affectedAreaDescription": "Country size"
  },
  "explanation": "An asteroid of 1.5km would have a blast radius of approximately 215.4km..."
}
```

**Verification:**
- ✅ Blast radius calculated
- ✅ Area in km²
- ✅ Human-readable description
- ✅ Calculation realistic

### 4.5 Get Impact Probability
```bash
curl http://localhost:5000/api/simulations/asteroids/ASTEROID_ID/impact-probability
```

**Expected Response:**
```json
{
  "asteroidId": "ASTEROID_ID",
  "asteroidName": "2021 QX",
  "missDistance": "0.005261 AU",
  "missDistanceKm": 787163,
  "probability": {
    "probability": "LOW",
    "description": "Close approach but well outside impact zone"
  },
  "disclaimer": "⚠️ This is an educational assessment only."
}
```

**Verification:**
- ✅ Miss distance shown in AU
- ✅ Probability assessed
- ✅ Disclaimer included

### 4.6 Get Regional Effects
```bash
curl -X POST http://localhost:5000/api/simulations/regional-effects \
  -H "Content-Type: application/json" \
  -d '{"diameterKm": 1.5}'
```

**Expected Response:**
```json
{
  "input": {"diameterKm": 1.5},
  "regionalEffects": [
    "Widespread blast effects up to 50+ km from impact",
    "Forest fires and vegetation damage",
    "Pressure waves destroy buildings",
    "Tsunamis if ocean impact (100+ meter waves)"
  ],
  "note": "These are simplified educational effects..."
}
```

**Verification:** ✅ Lists realistic regional consequences

### 4.7 Get Global Effects
```bash
curl -X POST http://localhost:5000/api/simulations/global-effects \
  -H "Content-Type: application/json" \
  -d '{"diameterKm": 10}'
```

**Expected Response:**
```json
{
  "input": {"diameterKm": 10},
  "globalEffects": [
    "Dust injection into stratosphere",
    "Global temperature drop (dust winter effect)",
    "Agricultural disruption and famine risk",
    "Year-long global darkness possible",
    "Mass extinction of large fauna",
    "Widespread ecosystem collapse",
    "Societal disruption and potential collapse"
  ],
  "note": "These are simplified educational effects..."
}
```

**Verification:** ✅ Lists global consequences for large asteroid

### 4.8 Get Historical Comparisons
```bash
curl http://localhost:5000/api/simulations/asteroids/ASTEROID_ID/historical-comparisons
```

**Expected Response:**
```json
{
  "asteroidId": "ASTEROID_ID",
  "asteroidName": "2021 QX",
  "diameterKm": 1.5,
  "comparisons": [
    {
      "event": "Large extinction event (historical)",
      "diameter": 1,
      "energy": "100,000+ megatons",
      "damage": "Regional civilization collapse"
    }
  ]
}
```

**Verification:** ✅ Shows similar historical events

### 4.9 Compare Scenarios
```bash
curl -X POST http://localhost:5000/api/simulations/compare \
  -H "Content-Type: application/json" \
  -d '{"asteroidDiameters": [0.1, 1, 10]}'
```

**Expected Response:**
```json
{
  "scenarios": [
    {
      "diameterKm": 0.1,
      "energy": {...},
      "crater": {...},
      "area": {...},
      "regionalEffects": [...]
    },
    ...
  ],
  "disclaimer": "⚠️ EDUCATIONAL SIMULATION ONLY..."
}
```

**Verification:**
- ✅ Multiple scenarios compared
- ✅ Each with full calculations
- ✅ Disclaimer present

---

## COMPREHENSIVE VALIDATION CHECKLIST

### Feature 1: Gamified Labels
- [ ] Labels regenerate correctly
- [ ] All 8 labels present
- [ ] Label colors are hex codes
- [ ] Statistics accurate
- [ ] Filtering by label works
- [ ] Batch operations complete successfully

### Feature 2: AI Summaries
- [ ] Summaries generated in markdown
- [ ] Cache duration is 7 days
- [ ] Force refresh updates timestamp
- [ ] Batch summaries work
- [ ] Statistics show cache hit rate
- [ ] Expired cache cleanup works

### Feature 3: CrowdWatch Voting
- [ ] Votes accepted (UPVOTE, DOWNVOTE)
- [ ] One vote per user enforced
- [ ] Vote replacement works
- [ ] Vote counts accurate
- [ ] Trending sorted by score
- [ ] User history retrieved
- [ ] Global statistics correct

### Feature 4: What-If Simulations
- [ ] Full scenario generated
- [ ] Energy calculations accurate
- [ ] Crater size realistic
- [ ] Affected area calculated
- [ ] Effects listed appropriately
- [ ] Historical comparisons provided
- [ ] Disclaimers present on all outputs

---

## SUMMARY

All 4 novelty features should:
1. ✅ Return HTTP 200 on success
2. ✅ Include all required fields
3. ✅ Have proper error handling
4. ✅ Include educational disclaimers (where applicable)
5. ✅ Perform efficiently even with multiple requests

**Expected Test Duration:** 15-20 minutes  
**Success Criteria:** All endpoints respond correctly with valid data  

---

*Test Guide Created: February 8, 2026*  
*Status: Ready for Testing ✅*
