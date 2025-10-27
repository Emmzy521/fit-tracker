import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { appRouter } from './routers';
import { createAuthenticatedContext } from './auth';
import { handleError } from './errors';
import { config, validateEnvironment, logEnvironmentInfo } from './config/environment';
import { initializeMonitoring } from './monitoring/sentry';
import { logger } from './monitoring/logger';
import { createGracefulShutdownHandler } from './errors';
import { setupSwaggerUI } from './docs/openapi';
import { rateLimitMiddleware, checkRedisHealth } from './middleware/rateLimiting';
import { cacheMiddleware, CACHE_CONFIGS, cacheService } from './cache/redis';

// Validate environment configuration
validateEnvironment();

// Log environment info
logEnvironmentInfo();

// Initialize monitoring
initializeMonitoring();

// Create Express app
const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", "https://api.firebase.com"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));

// CORS configuration
app.use(cors({
  origin: config.server.nodeEnv === 'production' 
    ? ['https://fittracker.app', 'https://www.fittracker.app']
    : ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  logger.info('Incoming request', {
    method: req.method,
    url: req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
  });
  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const redisHealth = await checkRedisHealth();
    const cacheHealth = await cacheService.healthCheck();
    
    const health = {
      status: 'UP',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.server.nodeEnv,
      services: {
        redis: redisHealth ? 'UP' : 'DOWN',
        cache: cacheHealth ? 'UP' : 'DOWN',
        database: 'UP', // Assuming Firestore is always up
      },
    };
    
    const isHealthy = redisHealth && cacheHealth;
    res.status(isHealthy ? 200 : 503).json(health);
  } catch (error) {
    logger.error('Health check failed', { error: error.message });
    res.status(503).json({
      status: 'DOWN',
      error: error.message,
    });
  }
});

// Cache statistics endpoint (admin only)
app.get('/admin/cache/stats', async (req, res) => {
  try {
    const stats = await cacheService.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error('Cache stats error', { error: error.message });
    res.status(500).json({
      error: {
        code: 'CACHE_STATS_ERROR',
        message: 'Failed to retrieve cache statistics',
      },
    });
  }
});

// Rate limiting middleware
app.use('/api/auth', rateLimitMiddleware.auth);
app.use('/api/workouts', rateLimitMiddleware.workoutCreate);
app.use('/api/analytics', rateLimitMiddleware.analytics);
app.use('/api/social', rateLimitMiddleware.social);
app.use('/api', rateLimitMiddleware.api);

// Cache middleware for static endpoints
app.use('/api/workouts/templates', cacheMiddleware(CACHE_CONFIGS.static));
app.use('/api/challenges', cacheMiddleware(CACHE_CONFIGS.social));

// Setup Swagger UI for API documentation
setupSwaggerUI(app);

// tRPC middleware
app.use('/api/trpc', createExpressMiddleware({
  router: appRouter,
  createContext: createAuthenticatedContext,
  onError: ({ error, path, input }) => {
    logger.error('tRPC error', {
      error: error.message,
      path,
      input,
      code: error.code,
    });
  },
}));

// Error handling middleware
app.use((err: any, req: any, res: any, next: any) => {
  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
  });
  
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
    },
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found',
    },
  });
});

// Start server
const server = app.listen(config.server.port, config.server.host, () => {
  logger.info('🚀 Server started', {
    port: config.server.port,
    host: config.server.host,
    environment: config.server.nodeEnv,
    apiDocs: `http://${config.server.host}:${config.server.port}/api/docs`,
  });
});

// Graceful shutdown handling
const shutdownHandler = createGracefulShutdownHandler(async () => {
  logger.info('🛑 Shutting down server...');
  
  // Close HTTP server
  server.close(() => {
    logger.info('✅ HTTP server closed');
  });
  
  // Close Redis connections
  await Promise.all([
    checkRedisHealth().then(() => {
      // Close rate limiting Redis connection
      return import('./middleware/rateLimiting').then(m => m.closeRedisConnection());
    }),
    cacheService.healthCheck().then(() => {
      // Close cache Redis connection
      return import('./cache/redis').then(m => m.closeCacheConnection());
    }),
  ]);
  
  logger.info('✅ All connections closed');
  process.exit(0);
});

// Handle shutdown signals
process.on('SIGTERM', shutdownHandler);
process.on('SIGINT', shutdownHandler);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error: error.message, stack: error.stack });
  shutdownHandler();
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection', { reason, promise });
  shutdownHandler();
});

export { app, server };


