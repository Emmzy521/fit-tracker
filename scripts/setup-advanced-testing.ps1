# Advanced Testing Setup Script for Windows PowerShell
# This script sets up Visual Regression Testing, Mutation Testing, and Performance Testing

param(
    [switch]$SkipDependencies,
    [switch]$SkipGlobalInstalls
)

Write-Host "🧪 Setting up Advanced Testing Suite..." -ForegroundColor Blue

# Function to print colored output
function Write-Status {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Check if we're in the right directory
if (-not (Test-Path "package.json")) {
    Write-Error "Please run this script from the project root directory"
    exit 1
}

# Check if pnpm is installed
try {
    $pnpmVersion = pnpm --version
    Write-Success "pnpm version $pnpmVersion found"
} catch {
    Write-Error "pnpm is not installed. Please install pnpm first."
    exit 1
}

# Install dependencies
if (-not $SkipDependencies) {
    Write-Status "Installing testing dependencies..."
    pnpm install
    Write-Success "Dependencies installed successfully!"
} else {
    Write-Warning "Skipping dependency installation"
}

# Create reports directories
Write-Status "Creating report directories..."
$directories = @(
    "reports/performance",
    "reports/mutation/html",
    "reports/visual-regression"
)

foreach ($dir in $directories) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
}

Write-Success "Report directories created!"

# Install global packages
if (-not $SkipGlobalInstalls) {
    # Check if Chromatic CLI is installed globally
    try {
        $chromaticVersion = chromatic --version
        Write-Success "Chromatic CLI version $chromaticVersion already installed!"
    } catch {
        Write-Warning "Chromatic CLI not found. Installing globally..."
        npm install -g chromatic
        Write-Success "Chromatic CLI installed!"
    }

    # Check if Artillery is installed globally
    try {
        $artilleryVersion = artillery --version
        Write-Success "Artillery CLI version $artilleryVersion already installed!"
    } catch {
        Write-Warning "Artillery CLI not found. Installing globally..."
        npm install -g artillery
        Write-Success "Artillery CLI installed!"
    }
} else {
    Write-Warning "Skipping global package installation"
}

# Create environment file if it doesn't exist
if (-not (Test-Path ".env.local")) {
    Write-Status "Creating .env.local file..."
    $envContent = @"
# Testing Configuration
TEST_URL=http://localhost:3000
CHROMATIC_PROJECT_TOKEN=your_chromatic_token_here

# Performance Testing
PERFORMANCE_THRESHOLD_PERFORMANCE=90
PERFORMANCE_THRESHOLD_ACCESSIBILITY=90
PERFORMANCE_THRESHOLD_BEST_PRACTICES=90
PERFORMANCE_THRESHOLD_SEO=90
PERFORMANCE_THRESHOLD_FCP=2000
PERFORMANCE_THRESHOLD_LCP=4000
PERFORMANCE_THRESHOLD_FID=100
PERFORMANCE_THRESHOLD_CLS=0.1

# Mutation Testing
MUTATION_THRESHOLD_HIGH=80
MUTATION_THRESHOLD_LOW=60
MUTATION_THRESHOLD_BREAK=50
"@
    $envContent | Out-File -FilePath ".env.local" -Encoding UTF8
    Write-Success ".env.local file created!"
    Write-Warning "Please update CHROMATIC_PROJECT_TOKEN in .env.local with your actual token"
} else {
    Write-Success ".env.local file already exists!"
}

# Test Storybook build
Write-Status "Testing Storybook build..."
try {
    pnpm storybook:build
    Write-Success "Storybook build successful!"
} catch {
    Write-Error "Storybook build failed. Please check the configuration."
    exit 1
}

# Test Stryker configuration
Write-Status "Testing Stryker configuration..."
try {
    pnpm test:mutation --dry-run
    Write-Success "Stryker configuration is valid!"
} catch {
    Write-Warning "Stryker configuration test failed. This is normal on first run."
}

# Test performance testing setup
Write-Status "Testing performance testing setup..."
try {
    node tests/performance/run-performance-tests.js --help
    Write-Success "Performance testing setup is valid!"
} catch {
    Write-Warning "Performance testing setup test failed. This is normal if the app isn't running."
}

Write-Success "Advanced Testing Suite setup completed! 🎉"

Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Update CHROMATIC_PROJECT_TOKEN in .env.local"
Write-Host "2. Start your development server: pnpm dev"
Write-Host "3. Run visual regression tests: pnpm test:visual"
Write-Host "4. Run mutation tests: pnpm test:mutation"
Write-Host "5. Run performance tests: pnpm test:performance"
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "- Visual Regression: docs/ADVANCED-TESTING-IMPLEMENTATION.md"
Write-Host "- Storybook: http://localhost:6006 (when running pnpm storybook)"
Write-Host "- Reports: reports/ directory"
Write-Host ""
Write-Host "🚀 Happy Testing!" -ForegroundColor Green
