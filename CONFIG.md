# Environment Configuration Reference

This document explains all environment variables needed for the asteroid backend.

## Required Variables

### Database Configuration

**MONGODB_URI**
- Description: MongoDB connection string
- Default: `mongodb://localhost:27017/asteroid-tracker`
- Example with Atlas: `mongodb+srv://username:password@cluster0.mongodb.net/asteroid-tracker?retryWrites=true&w=majority`
- Required: Yes (but has fallback)

### JWT Configuration

**JWT_SECRET**
- Description: Secret key for signing JWT tokens
- Default: None (will fail if not set)
- Example: `my-super-secret-key-change-in-production-12345`
- Required: Yes
- ⚠️ Must be changed in production!

**JWT_EXPIRE**
- Description: JWT token expiration time
- Default: `7d`
- Examples: `7d`, `24h`, `1w`, `30d`
- Required: No

### NASA API Configuration

**NASA_API_KEY**
- Description: Your NASA API key from https://api.nasa.gov
- Default: `DEMO_KEY` (limited requests)
- Example: `abcdef1234567890xyz`
- Required: No (but get real key for production)
- Note: Free tier allows 1000 requests per hour

**NASA_API_BASE_URL**
- Description: NASA API base URL
- Default: `https://api.nasa.gov`
- Required: No

### Server Configuration

**PORT**
- Description: Port for the server to listen on
- Default: `5000`
- Example: `3000`, `8080`, `5000`
- Required: No

**NODE_ENV**
- Description: Environment mode
- Default: `development`
- Options: `development`, `production`
- Required: No
- Note: Used for logging and error handling

---

## Quick Setup Templates

### Development (Local MongoDB)
```env
MONGODB_URI=mongodb://localhost:27017/asteroid-tracker
JWT_SECRET=dev-secret-key-12345
NASA_API_KEY=DEMO_KEY
PORT=5000
NODE_ENV=development
```

### Development (MongoDB Atlas)
```env
MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/asteroid-tracker?retryWrites=true&w=majority
JWT_SECRET=dev-secret-key-12345
NASA_API_KEY=DEMO_KEY
PORT=5000
NODE_ENV=development
```

### Production (Recommended)
```env
MONGODB_URI=mongodb+srv://prod_user:prod_password@cluster0.mongodb.net/asteroid-tracker?retryWrites=true&w=majority
JWT_SECRET=generate-a-random-secure-string-32-chars-minimum
NASA_API_KEY=your-real-nasa-api-key-here
PORT=5000
NODE_ENV=production
```

### Demo Mode (No Database Required)
```env
# If MONGODB_URI is unreachable, backend runs in demo mode
MONGODB_URI=mongodb://unreachable:27017/asteroid-tracker
JWT_SECRET=demo-key-for-testing
NASA_API_KEY=DEMO_KEY
PORT=5000
NODE_ENV=development
```

---

## Getting NASA API Key

1. Visit https://api.nasa.gov
2. Fill in the form:
   - First Name: Your name
   - Last Name: Your name
   - Email: Your email
3. Accept terms
4. Copy the API key (or use DEMO_KEY for testing)
5. Add to `.env` file

API Key Limits:
- Free tier: 1000 requests/hour
- No credit card required
- Unlimited accounts allowed

---

## MongoDB Setup Options

### Option 1: Local MongoDB

**Install MongoDB:**
- Windows: Download from https://www.mongodb.com/try/download/community
- Mac: `brew install mongodb-community`
- Linux: `sudo apt-get install mongodb`

**Start MongoDB:**
```bash
# Windows
mongod

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

**Connection String:**
```
mongodb://localhost:27017/asteroid-tracker
```

---

### Option 2: MongoDB Atlas (Cloud)

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create cluster
3. Create database user:
   - Username: `asteroid_user`
   - Password: (generate secure password)
4. Whitelist IP: Allow `0.0.0.0/0` for demo (restrict in production)
5. Get connection string:
   - Connection > Connect your application
   - Copy MongoDB Driver connection string
   - Replace `<username>` and `<password>`

**Connection String Example:**
```
mongodb+srv://asteroid_user:password123@cluster0.mongodb.net/asteroid-tracker?retryWrites=true&w=majority
```

---

## Generating Secure JWT Secret

Use this command to generate a random secret:

### Windows (PowerShell)
```powershell
[System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((Get-Random -InputObject (0..9) -Count 32) -join '')) | out-null; Get-Random -InputObject (0..9;'a'..'z';'A'..'Z';'!@#$%^&*') -Count 32 | join ''
```

### Mac/Linux
```bash
openssl rand -base64 32
# or
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

---

## Verify Configuration

After setting up `.env`, run:

```bash
node -e "require('dotenv').config(); console.log('MONGODB_URI:', process.env.MONGODB_URI ? '✓' : '✗'); console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✓' : '✗'); console.log('NASA_API_KEY:', process.env.NASA_API_KEY ? '✓' : '✗');"
```

Or check with npm:
```bash
npm start
# Should log configuration on startup
```

---

## Troubleshooting

### MongoDB Connection Failed
```
❌ MongoDB connection failed: ...
Note: Using in-memory fallback for demo purposes
```
**Solution:** Check MONGODB_URI, ensure MongoDB is running

### JWT Errors
```
Error: Invalid or expired token
```
**Solution:** Verify JWT_SECRET is set, token hasn't expired

### NASA API Rate Limit
```
Error: NASA API rate limit exceeded
```
**Solution:** Get real API key from NASA, or wait 1 hour for demo key reset

### PORT Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Change PORT in .env or kill process using port 5000

---

## Environment Variables Checklist

Required for production:
- [ ] MONGODB_URI (valid connection string)
- [ ] JWT_SECRET (minimum 32 characters)
- [ ] NASA_API_KEY (from https://api.nasa.gov)
- [ ] PORT (set appropriate port)
- [ ] NODE_ENV (set to 'production')

Optional:
- [ ] JWT_EXPIRE (default 7d)
- [ ] NASA_API_BASE_URL (default NASA endpoint)

---

## Security Notes

⚠️ **Important:**
1. Never commit `.env` file to git
2. `.env.example` contains only examples
3. Generate unique JWT_SECRET for each environment
4. Rotate JWT_SECRET periodically in production
5. Use HTTPS in production
6. Restrict MongoDB IP whitelist to your servers
7. Use strong passwords for database

---

Last Updated: February 2026
