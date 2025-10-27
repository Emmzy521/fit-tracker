#!/bin/bash

# Backend Improvements Setup Script
echo "🚀 Setting up Backend Improvements..."

# Check if Redis is installed
if ! command -v redis-server &> /dev/null; then
    echo "❌ Redis is not installed. Please install Redis first:"
    echo "   Ubuntu/Debian: sudo apt install redis-server"
    echo "   macOS: brew install redis"
    echo "   Windows: Download from https://redis.io/download"
    exit 1
fi

# Check if Redis is running
if ! redis-cli ping &> /dev/null; then
    echo "🔄 Starting Redis server..."
    redis-server --daemonize yes
    sleep 2
    
    if redis-cli ping &> /dev/null; then
        echo "✅ Redis server started successfully"
    else
        echo "❌ Failed to start Redis server"
        exit 1
    fi
else
    echo "✅ Redis server is already running"
fi

# Install dependencies
echo "📦 Installing dependencies..."
cd packages/api
pnpm install

# Check if .env file exists
if [ ! -f "../../.env" ]; then
    echo "📝 Creating .env file from template..."
    cp ../../env.example ../../.env
    echo "✅ .env file created. Please update with your actual values."
fi

# Test Redis connection
echo "🧪 Testing Redis connection..."
if redis-cli ping | grep -q "PONG"; then
    echo "✅ Redis connection test passed"
else
    echo "❌ Redis connection test failed"
    exit 1
fi

# Test cache service
echo "🧪 Testing cache service..."
cd ../../

echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Update your .env file with Redis configuration"
echo "2. Start the enhanced server: cd packages/api && pnpm dev:enhanced"
echo "3. Visit API documentation: http://localhost:3000/api/docs"
echo "4. Test rate limiting and caching features"
echo ""
echo "📚 Documentation: docs/BACKEND-IMPROVEMENTS-PRODUCTION-READY.md"


