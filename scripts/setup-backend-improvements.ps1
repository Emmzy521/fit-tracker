# Backend Improvements Setup Script (PowerShell)
Write-Host "🚀 Setting up Backend Improvements..." -ForegroundColor Green

# Check if Redis is installed (Windows)
try {
    $redisVersion = redis-cli --version 2>$null
    if ($redisVersion) {
        Write-Host "✅ Redis is installed" -ForegroundColor Green
    } else {
        throw "Redis not found"
    }
} catch {
    Write-Host "❌ Redis is not installed. Please install Redis first:" -ForegroundColor Red
    Write-Host "   Download from: https://github.com/microsoftarchive/redis/releases" -ForegroundColor Yellow
    Write-Host "   Or use Docker: docker run -d -p 6379:6379 redis:alpine" -ForegroundColor Yellow
    exit 1
}

# Check if Redis is running
try {
    $pingResult = redis-cli ping 2>$null
    if ($pingResult -eq "PONG") {
        Write-Host "✅ Redis server is already running" -ForegroundColor Green
    } else {
        throw "Redis not responding"
    }
} catch {
    Write-Host "❌ Redis server is not running. Please start Redis:" -ForegroundColor Red
    Write-Host "   Windows: redis-server" -ForegroundColor Yellow
    Write-Host "   Docker: docker run -d -p 6379:6379 redis:alpine" -ForegroundColor Yellow
    exit 1
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Blue
Set-Location packages/api
pnpm install

# Check if .env file exists
if (-not (Test-Path "../../.env")) {
    Write-Host "📝 Creating .env file from template..." -ForegroundColor Blue
    Copy-Item "../../env.example" "../../.env"
    Write-Host "✅ .env file created. Please update with your actual values." -ForegroundColor Green
}

# Test Redis connection
Write-Host "🧪 Testing Redis connection..." -ForegroundColor Blue
try {
    $testResult = redis-cli ping 2>$null
    if ($testResult -eq "PONG") {
        Write-Host "✅ Redis connection test passed" -ForegroundColor Green
    } else {
        throw "Connection failed"
    }
} catch {
    Write-Host "❌ Redis connection test failed" -ForegroundColor Red
    exit 1
}

Set-Location ../../

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "🎯 Next steps:" -ForegroundColor Cyan
Write-Host "1. Update your .env file with Redis configuration" -ForegroundColor White
Write-Host "2. Start the enhanced server: cd packages/api && pnpm dev:enhanced" -ForegroundColor White
Write-Host "3. Visit API documentation: http://localhost:3000/api/docs" -ForegroundColor White
Write-Host "4. Test rate limiting and caching features" -ForegroundColor White
Write-Host ""
Write-Host "📚 Documentation: docs/BACKEND-IMPROVEMENTS-PRODUCTION-READY.md" -ForegroundColor Cyan


