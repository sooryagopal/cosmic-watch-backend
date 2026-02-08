#!/bin/bash
# IMMEDIATE START COMMANDS
# Copy and paste these into your terminal to start the backend

# Step 1: Navigate to project
cd c:\IITBBS\asteroid-backend

# Step 2: Install dependencies
npm install

# Step 3: Setup environment (Windows: copy instead of cp)
copy .env.example .env

# Step 4: Edit .env file with:
# - MONGODB_URI: mongodb://localhost:27017/asteroid-tracker
# - JWT_SECRET: my-secret-key-12345
# - NASA_API_KEY: DEMO_KEY
# (Open .env in your editor and add these values)

# Step 5: Start the server
npm start

# Expected output:
# Server running on port 5000
# Environment: development

# Step 6: Test in another terminal
curl http://localhost:5000/health

# Should return:
# {"status":"Server is running"}

# Step 7: Try an API call
curl "http://localhost:5000/asteroids/feed?days=7"

# 🎉 Backend is running!
