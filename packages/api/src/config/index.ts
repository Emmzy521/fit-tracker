import { config } from './environment';

// Database configuration based on environment
export const databaseConfig = {
  development: {
    // Use Firebase emulator for development
    useEmulator: true,
    emulatorHost: 'localhost',
    emulatorPort: 8080,
    // Connection pooling
    maxConnections: 10,
    connectionTimeout: 30000,
    // Retry configuration
    maxRetries: 3,
    retryDelay: 1000,
  },
  
  test: {
    // Use Firebase emulator for testing
    useEmulator: true,
    emulatorHost: 'localhost',
    emulatorPort: 8080,
    // Faster timeouts for tests
    maxConnections: 5,
    connectionTimeout: 10000,
    maxRetries: 1,
    retryDelay: 100,
  },
  
  production: {
    // Use production Firebase
    useEmulator: false,
    // Production connection settings
    maxConnections: 50,
    connectionTimeout: 60000,
    maxRetries: 5,
    retryDelay: 2000,
  },
} as const;

// Cache configuration
export const cacheConfig = {
  development: {
    // Use in-memory cache for development
    type: 'memory' as const,
    ttl: 300, // 5 minutes
    maxSize: 1000,
  },
  
  test: {
    // Use in-memory cache for tests
    type: 'memory' as const,
    ttl: 60, // 1 minute
    maxSize: 100,
  },
  
  production: {
    // Use Redis for production
    type: 'redis' as const,
    ttl: 300, // 5 minutes
    maxSize: 10000,
    redis: {
      url: config.redis.url,
      password: config.redis.password,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
    },
  },
} as const;

// Logging configuration
export const loggingConfig = {
  development: {
    level: 'debug' as const,
    format: 'simple' as const,
    enableConsole: true,
    enableFile: false,
  },
  
  test: {
    level: 'error' as const,
    format: 'json' as const,
    enableConsole: false,
    enableFile: false,
  },
  
  production: {
    level: config.logging.level,
    format: config.logging.format,
    enableConsole: true,
    enableFile: true,
    filePath: '/var/log/fitness-tracker/api.log',
    maxFileSize: '10MB',
    maxFiles: 5,
  },
} as const;

// Rate limiting configuration
export const rateLimitConfig = {
  development: {
    windowMs: 60000, // 1 minute
    maxRequests: 1000, // More lenient for development
    skipSuccessfulRequests: true,
  },
  
  test: {
    windowMs: 60000,
    maxRequests: 10000, // Very lenient for tests
    skipSuccessfulRequests: true,
  },
  
  production: {
    windowMs: config.rateLimit.windowMs,
    maxRequests: config.rateLimit.maxRequests,
    skipSuccessfulRequests: false,
  },
} as const;

// Security configuration
export const securityConfig = {
  development: {
    corsOrigin: ['http://localhost:3000', 'http://localhost:5173'],
    corsCredentials: true,
    enableHelmet: false, // Disable for development
    enableRateLimit: false,
  },
  
  test: {
    corsOrigin: ['http://localhost:3000'],
    corsCredentials: true,
    enableHelmet: false,
    enableRateLimit: false,
  },
  
  production: {
    corsOrigin: config.security.corsOrigin === '*' ? '*' : config.security.corsOrigin.split(','),
    corsCredentials: config.security.corsCredentials,
    enableHelmet: true,
    enableRateLimit: true,
  },
} as const;

// Monitoring configuration
export const monitoringConfig = {
  development: {
    enableSentry: false,
    enableMetrics: false,
    enableHealthChecks: true,
  },
  
  test: {
    enableSentry: false,
    enableMetrics: false,
    enableHealthChecks: false,
  },
  
  production: {
    enableSentry: !!config.monitoring.sentryDsn,
    enableMetrics: true,
    enableHealthChecks: true,
    sentry: {
      dsn: config.monitoring.sentryDsn,
      environment: config.monitoring.sentryEnvironment,
      tracesSampleRate: 0.1,
      profilesSampleRate: 0.1,
    },
  },
} as const;

// Get configuration for current environment
export function getEnvironmentConfig() {
  const env = config.server.nodeEnv;
  
  return {
    database: databaseConfig[env],
    cache: cacheConfig[env],
    logging: loggingConfig[env],
    rateLimit: rateLimitConfig[env],
    security: securityConfig[env],
    monitoring: monitoringConfig[env],
  };
}

// Configuration validation
export function validateConfiguration(): void {
  const envConfig = getEnvironmentConfig();
  
  // Validate required configurations
  if (config.server.isProduction) {
    if (!config.firebase.projectId) {
      throw new Error('FIREBASE_PROJECT_ID is required in production');
    }
    
    if (!config.jwt.secret || config.jwt.secret.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters in production');
    }
    
    if (envConfig.monitoring.enableSentry && !config.monitoring.sentryDsn) {
      throw new Error('SENTRY_DSN is required when Sentry is enabled');
    }
  }
  
  console.log('✅ Configuration validation passed');
}

// Export all configurations
export {
  databaseConfig,
  cacheConfig,
  loggingConfig,
  rateLimitConfig,
  securityConfig,
  monitoringConfig,
};
