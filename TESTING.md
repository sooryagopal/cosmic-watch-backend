# API Testing Guide

Quick reference for testing all endpoints during demo.

## 1. Start the Server

```bash
npm install
npm start
```

Server runs on `http://localhost:5000`

## 2. Authentication Flow

### Register User
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "demo_user",
    "email": "demo@example.com",
    "password": "Demo123!@",
    "passwordConfirm": "Demo123!@"
  }'
```

**Expected Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "_id": "...",
    "username": "demo_user",
    "email": "demo@example.com",
    "token": "eyJhbGc..."
  }
}
```

### Login
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@example.com",
    "password": "Demo123!@"
  }'
```

**Save the token for next requests:**
```bash
TOKEN="<token_from_response>"
```

---

## 3. Asteroid Endpoints

### Get Asteroid Feed (No Auth Required)
```bash
curl "http://localhost:5000/asteroids/feed?days=7"
```

### Get All Asteroids
```bash
curl "http://localhost:5000/asteroids/all?limit=20&skip=0"
```

### Get Asteroids by Risk Level
```bash
# High risk asteroids
curl "http://localhost:5000/asteroids/risk/HIGH?limit=10"

# Medium risk
curl "http://localhost:5000/asteroids/risk/MEDIUM?limit=10"

# Low risk
curl "http://localhost:5000/asteroids/risk/LOW?limit=10"
```

### Get Specific Asteroid with Risk Assessment
```bash
# First, get an asteroid ID from /asteroids/all
curl "http://localhost:5000/asteroids/{ASTEROID_ID}"
```

---

## 4. Watchlist Endpoints (Requires Auth)

### Add to Watchlist
```bash
curl -X POST http://localhost:5000/watchlist \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "asteroidId": "{ASTEROID_ID}"
  }'
```

### Get User's Watchlist
```bash
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/watchlist?limit=100"
```

### Remove from Watchlist
```bash
curl -X DELETE http://localhost:5000/watchlist/{WATCHLIST_ITEM_ID} \
  -H "Authorization: Bearer $TOKEN"
```

### Clear Entire Watchlist
```bash
curl -X DELETE http://localhost:5000/watchlist \
  -H "Authorization: Bearer $TOKEN"
```

---

## 5. Health Check

```bash
curl http://localhost:5000/health
```

**Response:**
```json
{
  "status": "Server is running"
}
```

---

## 6. Common Testing Scenarios

### Scenario 1: Complete User Flow
```bash
# 1. Register
REGISTER=$(curl -s -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "user'$(date +%s)'",
    "email": "user'$(date +%s)'@test.com",
    "password": "Test123!",
    "passwordConfirm": "Test123!"
  }')

TOKEN=$(echo $REGISTER | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "Token: $TOKEN"

# 2. Fetch asteroids
ASTEROIDS=$(curl -s "http://localhost:5000/asteroids/all?limit=5")
ASTEROID_ID=$(echo $ASTEROIDS | grep -o '"_id":"[^"]*"' | head -1 | cut -d'"' -f4)
echo "Asteroid ID: $ASTEROID_ID"

# 3. Add to watchlist
curl -s -X POST http://localhost:5000/watchlist \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"asteroidId\": \"$ASTEROID_ID\"}"

# 4. Get watchlist
curl -s -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/watchlist"
```

### Scenario 2: Risk Analysis Demo
```bash
# Get high-risk asteroids
curl -s "http://localhost:5000/asteroids/risk/HIGH?limit=5" | jq '.'

# Get medium-risk asteroids  
curl -s "http://localhost:5000/asteroids/risk/MEDIUM?limit=5" | jq '.'

# Get low-risk asteroids
curl -s "http://localhost:5000/asteroids/risk/LOW?limit=5" | jq '.'
```

### Scenario 3: Authentication Demo
```bash
# 1. Try without token (should fail)
curl -X POST http://localhost:5000/watchlist \
  -H "Content-Type: application/json" \
  -d '{"asteroidId": "test"}'
# Response: {"error":"No token provided"}

# 2. Login and use token
RESPONSE=$(curl -s -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "demo@example.com", "password": "Demo123!@"}')
TOKEN=$(echo $RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)

# 3. Now works with token
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/watchlist"
```

---

## 7. Error Testing

### Invalid Email Format
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "user",
    "email": "invalid-email",
    "password": "pass",
    "passwordConfirm": "pass"
  }'
```

### Password Mismatch
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "user",
    "email": "user@test.com",
    "password": "pass123",
    "passwordConfirm": "different123"
  }'
```

### Duplicate Email
```bash
# Register same email twice
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "user1",
    "email": "same@test.com",
    "password": "pass",
    "passwordConfirm": "pass"
  }'

# Try again (should fail)
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "user2",
    "email": "same@test.com",
    "password": "pass",
    "passwordConfirm": "pass"
  }'
```

### Invalid Token
```bash
curl -H "Authorization: Bearer invalid_token" \
  "http://localhost:5000/watchlist"
# Response: {"error":"Invalid or expired token"}
```

---

## 8. Performance Tips

- Asteroid feed fetching: ~2-3s (depends on NASA API)
- All other endpoints: <200ms
- Cached data reused if NASA API fails
- Database queries are indexed for fast access

---

## 9. Using Postman/Thunder Client

Import this collection for quick testing:

```json
{
  "info": {
    "name": "Asteroid Backend",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Register",
      "request": {
        "method": "POST",
        "url": "http://localhost:5000/auth/register",
        "body": {
          "mode": "raw",
          "raw": "{\"username\":\"user\",\"email\":\"user@test.com\",\"password\":\"pass\",\"passwordConfirm\":\"pass\"}"
        }
      }
    },
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "url": "http://localhost:5000/auth/login",
        "body": {
          "mode": "raw",
          "raw": "{\"email\":\"user@test.com\",\"password\":\"pass\"}"
        }
      }
    },
    {
      "name": "Get Feed",
      "request": {
        "method": "GET",
        "url": "http://localhost:5000/asteroids/feed?days=7"
      }
    },
    {
      "name": "Get Watchlist",
      "request": {
        "method": "GET",
        "url": "http://localhost:5000/watchlist",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer YOUR_TOKEN"
          }
        ]
      }
    }
  ]
}
```

---

## 10. Demo Checklist

- [ ] Server starts without errors
- [ ] `/health` endpoint responds
- [ ] User registration works
- [ ] User login returns valid token
- [ ] Asteroid feed fetches successfully
- [ ] Can add asteroid to watchlist (with auth)
- [ ] Can view watchlist
- [ ] Risk levels display correctly (LOW/MEDIUM/HIGH)
- [ ] Authentication required for watchlist operations
- [ ] Error messages are clear

---

**Demo is ready when all checks pass!**
