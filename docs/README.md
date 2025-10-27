# Fitness Tracker

A comprehensive fitness tracking application built with modern web technologies.

## Features

- 🏋️ Workout tracking and management
- 📊 Progress analytics and insights
- 🎯 Goal setting and tracking
- 👥 Social features and challenges
- 📱 Progressive Web App (PWA)
- 🔐 Secure authentication with MFA
- 📈 Real-time data synchronization

## Tech Stack

- **Frontend**: React 18 + Vite 5 + TypeScript
- **UI**: shadcn/ui + Tailwind CSS
- **State**: TanStack Query v5 + Zustand
- **API**: tRPC v11 + GraphQL Gateway
- **Backend**: Firebase (Auth, Firestore, Storage, Functions)
- **Build**: Turborepo + PNPM workspaces
- **Testing**: Vitest + Testing Library + Playwright

## Getting Started

### Prerequisites

- Node.js 20+
- PNPM 8+
- Firebase CLI

### Installation

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local

# Start development servers
pnpm dev
```

### Project Structure

```
fitness-tracker/
├── apps/
│   └── web/                 # React + Vite frontend
├── packages/
│   ├── ui/                  # Shared UI components
│   ├── database/            # Database schemas and utilities
│   ├── api/                 # tRPC router definitions
│   └── config/              # Shared configuration
├── tools/
│   ├── storybook/           # Component development
│   └── playwright/          # E2E testing
└── docs/                    # Documentation
```

## Development

```bash
# Start all apps in development mode
pnpm dev

# Build all packages
pnpm build

# Run linting
pnpm lint

# Run tests
pnpm test

# Run E2E tests
pnpm test:e2e
```

## Deployment

The application is deployed on:
- **Frontend**: Vercel
- **Backend**: Firebase Functions
- **CDN**: Cloudflare

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details











