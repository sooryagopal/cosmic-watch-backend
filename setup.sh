#!/bin/bash
# Quick setup script for asteroid-backend

echo "🚀 Setting up Asteroid Backend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env with your settings:"
    echo "   - MONGODB_URI"
    echo "   - JWT_SECRET"
    echo "   - NASA_API_KEY"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env with your configuration"
echo "2. Run: npm start (production) or npm run dev (development)"
echo "3. API will be available at http://localhost:5000"
echo ""
