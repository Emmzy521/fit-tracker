# CI/CD Pipeline Documentation

This document describes the comprehensive CI/CD pipeline setup for the Fitness Tracker application.

## 🚀 Pipeline Overview

Our CI/CD pipeline includes:
- **Code Quality Checks** - Linting, type checking, formatting
- **Automated Testing** - Unit tests, component tests, E2E tests
- **Security Scanning** - Dependency audit, vulnerability scanning
- **Performance Testing** - Lighthouse CI for performance metrics
- **Preview Deployments** - Automatic preview deployments for PRs
- **Production Deployments** - Automated production deployments
- **Dependency Management** - Automated dependency updates

## 📋 Pipeline Jobs

### 1. Code Quality (`quality`)
- **Triggers**: Every push and PR
- **Tools**: ESLint, TypeScript, Biome
- **Cache**: PNPM store cache for faster builds
- **Duration**: ~2-3 minutes

### 2. Unit & Component Tests (`test`)
- **Triggers**: After quality checks pass
- **Tools**: Vitest, Testing Library, MSW
- **Coverage**: Minimum 70% coverage required
- **Reports**: Codecov integration with PR comments
- **Duration**: ~3-5 minutes

### 3. E2E Tests (`e2e`)
- **Triggers**: After quality checks pass
- **Tools**: Playwright
- **Browsers**: Chrome, Firefox, Safari, Mobile
- **Artifacts**: Test reports, videos, traces
- **Duration**: ~8-12 minutes

### 4. Build (`build`)
- **Triggers**: After all tests pass
- **Tools**: Turborepo, Vite
- **Artifacts**: Build outputs for deployment
- **Duration**: ~2-4 minutes

### 5. Preview Deployment (`preview`)
- **Triggers**: PRs only
- **Platform**: Vercel Preview
- **Features**: Automatic PR comments with preview links
- **Duration**: ~3-5 minutes

### 6. Production Deployment (`deploy-production`)
- **Triggers**: Main branch pushes
- **Platforms**: Vercel (frontend), Firebase (backend)
- **Features**: Slack notifications, rollback capability
- **Duration**: ~5-8 minutes

### 7. Security Scanning (`security`)
- **Triggers**: Every push and PR
- **Tools**: PNPM audit, Snyk
- **Reports**: SARIF format for GitHub Security tab
- **Duration**: ~2-3 minutes

### 8. Performance Testing (`performance`)
- **Triggers**: Main branch only
- **Tools**: Lighthouse CI
- **Metrics**: Performance, Accessibility, Best Practices, SEO
- **Thresholds**: Performance ≥80%, Accessibility ≥90%
- **Duration**: ~4-6 minutes

## 🔧 Configuration Files

### GitHub Actions
- `.github/workflows/ci.yml` - Main CI/CD pipeline
- `.github/workflows/security.yml` - Security and dependency management

### Testing
- `apps/web/vitest.config.ts` - Vitest configuration
- `apps/web/playwright.config.ts` - Playwright E2E configuration
- `apps/web/src/test/setup.ts` - Test setup and mocks
- `apps/web/src/test/mocks/server.ts` - MSW API mocking

### Deployment
- `vercel.json` - Vercel deployment configuration
- `firebase.json` - Firebase deployment configuration
- `firestore.rules` - Firestore security rules
- `firestore.indexes.json` - Firestore database indexes

### Performance
- `.lighthouserc.json` - Lighthouse CI configuration

## 🛠️ Required Secrets

### GitHub Secrets
```bash
# Vercel
VERCEL_TOKEN=your_vercel_token
VERCEL_ORG_ID=your_org_id
VERCEL_PROJECT_ID=your_project_id

# Firebase
FIREBASE_SERVICE_ACCOUNT=your_service_account_json
FIREBASE_PROJECT_ID=your_project_id

# Security
SNYK_TOKEN=your_snyk_token

# Notifications
SLACK_WEBHOOK=your_slack_webhook_url
```

### Environment Variables
```bash
# Copy from env.example
cp env.example .env.local
# Fill in your actual values
```

## 📊 Coverage Requirements

### Minimum Coverage Thresholds
- **Branches**: 70%
- **Functions**: 70%
- **Lines**: 70%
- **Statements**: 70%

### Coverage Reports
- **Codecov**: Automatic PR comments
- **HTML Reports**: Available in CI artifacts
- **LCOV**: For IDE integration

## 🚀 Deployment Environments

### Preview Environment
- **URL**: `https://fitness-tracker-git-{branch}-{org}.vercel.app`
- **Triggers**: Every PR
- **Features**: 
  - Automatic PR comments with preview links
  - Isolated environment per PR
  - Automatic cleanup after PR merge/close

### Production Environment
- **Frontend**: `https://fitness-tracker.vercel.app`
- **Backend**: Firebase Functions
- **Triggers**: Main branch pushes
- **Features**:
  - Zero-downtime deployments
  - Automatic rollback on failure
  - Slack notifications

## 🔒 Security Features

### Dependency Scanning
- **PNPM Audit**: Checks for known vulnerabilities
- **Snyk**: Advanced security scanning
- **License Compliance**: Ensures compatible licenses
- **Dependency Review**: GitHub's dependency review action

### Code Security
- **ESLint Security Rules**: Catches security anti-patterns
- **TypeScript Strict Mode**: Prevents type-related vulnerabilities
- **Firestore Rules**: Database-level security

## 📈 Performance Monitoring

### Lighthouse Metrics
- **Performance**: ≥80% (First Contentful Paint <2s)
- **Accessibility**: ≥90%
- **Best Practices**: ≥90%
- **SEO**: ≥80%

### Performance Budgets
- **Largest Contentful Paint**: <2.5s
- **Cumulative Layout Shift**: <0.1
- **Total Blocking Time**: <300ms

## 🐛 Debugging Failed Pipelines

### Common Issues

1. **Test Failures**
   ```bash
   # Run tests locally
   pnpm test
   pnpm test:e2e
   ```

2. **Build Failures**
   ```bash
   # Check build locally
   pnpm build
   ```

3. **Deployment Failures**
   - Check Vercel/Firebase logs
   - Verify secrets are correctly set
   - Check environment variables

4. **Coverage Failures**
   ```bash
   # Check coverage locally
   pnpm test:coverage
   ```

### Artifacts
- **Test Reports**: Available in GitHub Actions artifacts
- **Coverage Reports**: HTML reports in CI artifacts
- **E2E Videos**: Failed test recordings
- **Lighthouse Reports**: Performance analysis

## 🔄 Dependency Updates

### Automated Updates
- **Schedule**: Every Monday at 9 AM UTC
- **Process**: 
  1. Updates all dependencies to latest versions
  2. Runs security audit and fixes vulnerabilities
  3. Creates PR with changes
  4. Runs full CI pipeline on PR

### Manual Updates
```bash
# Update specific package
pnpm update package-name

# Update all dependencies
pnpm update --interactive --latest

# Check for security issues
pnpm audit --fix
```

## 📝 Best Practices

### Commit Messages
- Use conventional commits: `feat:`, `fix:`, `chore:`, etc.
- Include scope when relevant: `feat(workouts): add new exercise type`

### Branch Naming
- Feature branches: `feature/description`
- Bug fixes: `fix/description`
- Chores: `chore/description`

### PR Guidelines
- Include tests for new features
- Update documentation
- Ensure all CI checks pass
- Request review from team members

## 🆘 Troubleshooting

### Pipeline Not Running
1. Check if workflows are enabled in repository settings
2. Verify branch protection rules
3. Check if secrets are properly configured

### Tests Failing in CI but Passing Locally
1. Check environment differences
2. Verify test data and mocks
3. Check for race conditions in tests

### Deployment Issues
1. Verify all required secrets are set
2. Check deployment platform logs
3. Ensure environment variables are correct

## 📚 Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Vercel Deployment Guide](https://vercel.com/docs)
- [Firebase Deployment Guide](https://firebase.google.com/docs/hosting)
- [Playwright Testing](https://playwright.dev/)
- [Vitest Documentation](https://vitest.dev/)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
