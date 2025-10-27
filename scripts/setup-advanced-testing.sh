#!/bin/bash

# Advanced Testing Setup Script
# This script sets up Visual Regression Testing, Mutation Testing, and Performance Testing

set -e

echo "🧪 Setting up Advanced Testing Suite..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "Please run this script from the project root directory"
    exit 1
fi

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    print_error "pnpm is not installed. Please install pnpm first."
    exit 1
fi

print_status "Installing testing dependencies..."

# Install all testing dependencies
pnpm install

print_success "Dependencies installed successfully!"

# Create reports directories
print_status "Creating report directories..."
mkdir -p reports/performance
mkdir -p reports/mutation/html
mkdir -p reports/visual-regression

print_success "Report directories created!"

# Check if Chromatic CLI is installed globally
if ! command -v chromatic &> /dev/null; then
    print_warning "Chromatic CLI not found. Installing globally..."
    npm install -g chromatic
    print_success "Chromatic CLI installed!"
else
    print_success "Chromatic CLI already installed!"
fi

# Check if Artillery is installed globally
if ! command -v artillery &> /dev/null; then
    print_warning "Artillery CLI not found. Installing globally..."
    npm install -g artillery
    print_success "Artillery CLI installed!"
else
    print_success "Artillery CLI already installed!"
fi

# Create environment file if it doesn't exist
if [ ! -f ".env.local" ]; then
    print_status "Creating .env.local file..."
    cat > .env.local << EOF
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
EOF
    print_success ".env.local file created!"
    print_warning "Please update CHROMATIC_PROJECT_TOKEN in .env.local with your actual token"
else
    print_success ".env.local file already exists!"
fi

# Test Storybook build
print_status "Testing Storybook build..."
if pnpm storybook:build; then
    print_success "Storybook build successful!"
else
    print_error "Storybook build failed. Please check the configuration."
    exit 1
fi

# Test Stryker configuration
print_status "Testing Stryker configuration..."
if pnpm test:mutation --dry-run; then
    print_success "Stryker configuration is valid!"
else
    print_warning "Stryker configuration test failed. This is normal on first run."
fi

# Test performance testing setup
print_status "Testing performance testing setup..."
if node tests/performance/run-performance-tests.js --help; then
    print_success "Performance testing setup is valid!"
else
    print_warning "Performance testing setup test failed. This is normal if the app isn't running."
fi

print_success "Advanced Testing Suite setup completed! 🎉"

echo ""
echo "📋 Next Steps:"
echo "1. Update CHROMATIC_PROJECT_TOKEN in .env.local"
echo "2. Start your development server: pnpm dev"
echo "3. Run visual regression tests: pnpm test:visual"
echo "4. Run mutation tests: pnpm test:mutation"
echo "5. Run performance tests: pnpm test:performance"
echo ""
echo "📚 Documentation:"
echo "- Visual Regression: docs/ADVANCED-TESTING-IMPLEMENTATION.md"
echo "- Storybook: http://localhost:6006 (when running pnpm storybook)"
echo "- Reports: reports/ directory"
echo ""
echo "🚀 Happy Testing!"
