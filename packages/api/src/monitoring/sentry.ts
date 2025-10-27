import * as Sentry from '@sentry/node';
import { config } from '../config/environment';
import { getEnvironmentConfig } from '../config';
import { logger } from './logger';

// Initialize Sentry
export function initializeSentry(): void {
  const envConfig = getEnvironmentConfig();
  
  if (!envConfig.monitoring.enableSentry || !config.monitoring.sentryDsn) {
    logger.info('Sentry monitoring disabled');
    return;
  }

  Sentry.init({
    dsn: config.monitoring.sentryDsn,
    environment: config.monitoring.sentryEnvironment,
    tracesSampleRate: envConfig.monitoring.sentry.tracesSampleRate,
    profilesSampleRate: envConfig.monitoring.sentry.profilesSampleRate,
    
    // Performance monitoring
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.Express({ app: undefined }),
    ],
    
    // Error filtering
    beforeSend(event, hint) {
      // Filter out certain errors in development
      if (config.server.isDevelopment) {
        const error = hint.originalException;
        if (error instanceof Error) {
          // Filter out common development errors
          if (error.message.includes('ECONNREFUSED')) {
            return null;
          }
        }
      }
      
      return event;
    },
    
    // User context
    beforeSendTransaction(event) {
      // Add custom transaction data
      return event;
    },
  });

  logger.info('Sentry monitoring initialized', {
    environment: config.monitoring.sentryEnvironment,
    tracesSampleRate: envConfig.monitoring.sentry.tracesSampleRate,
  });
}

// Sentry helpers
export const sentry = {
  // Capture exceptions
  captureException: (error: Error, context?: Record<string, any>) => {
    Sentry.withScope((scope) => {
      if (context) {
        Object.entries(context).forEach(([key, value]) => {
          scope.setContext(key, value);
        });
      }
      Sentry.captureException(error);
    });
  },

  // Capture messages
  captureMessage: (message: string, level: Sentry.SeverityLevel = 'info', context?: Record<string, any>) => {
    Sentry.withScope((scope) => {
      if (context) {
        Object.entries(context).forEach(([key, value]) => {
          scope.setContext(key, value);
        });
      }
      Sentry.captureMessage(message, level);
    });
  },

  // Set user context
  setUser: (user: { id: string; email?: string; username?: string }) => {
    Sentry.setUser(user);
  },

  // Set tags
  setTag: (key: string, value: string) => {
    Sentry.setTag(key, value);
  },

  // Set context
  setContext: (key: string, context: Record<string, any>) => {
    Sentry.setContext(key, context);
  },

  // Start transaction
  startTransaction: (name: string, op: string) => {
    return Sentry.startTransaction({ name, op });
  },

  // Add breadcrumb
  addBreadcrumb: (breadcrumb: Sentry.Breadcrumb) => {
    Sentry.addBreadcrumb(breadcrumb);
  },
};

// Performance monitoring with Sentry
export class SentryPerformanceMonitor {
  static async measureAsync<T>(
    operation: string,
    fn: () => Promise<T>,
    context?: Record<string, any>
  ): Promise<T> {
    const transaction = Sentry.startTransaction({
      name: operation,
      op: 'function',
    });

    try {
      const result = await fn();
      transaction.setStatus('ok');
      return result;
    } catch (error) {
      transaction.setStatus('internal_error');
      Sentry.captureException(error as Error, {
        contexts: {
          operation: {
            name: operation,
            ...context,
          },
        },
      });
      throw error;
    } finally {
      transaction.finish();
    }
  }

  static measure<T>(
    operation: string,
    fn: () => T,
    context?: Record<string, any>
  ): T {
    const transaction = Sentry.startTransaction({
      name: operation,
      op: 'function',
    });

    try {
      const result = fn();
      transaction.setStatus('ok');
      return result;
    } catch (error) {
      transaction.setStatus('internal_error');
      Sentry.captureException(error as Error, {
        contexts: {
          operation: {
            name: operation,
            ...context,
          },
        },
      });
      throw error;
    } finally {
      transaction.finish();
    }
  }
}

// Database operation monitoring
export function monitorDatabaseOperation<T>(
  operation: string,
  collection: string,
  fn: () => Promise<T>
): Promise<T> {
  return SentryPerformanceMonitor.measureAsync(
    `db.${operation}`,
    async () => {
      const startTime = Date.now();
      try {
        const result = await fn();
        const duration = Date.now() - startTime;
        
        // Log successful operation
        logger.info('Database operation completed', {
          operation,
          collection,
          duration: `${duration}ms`,
          success: true,
        });
        
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        
        // Log failed operation
        logger.error('Database operation failed', {
          operation,
          collection,
          duration: `${duration}ms`,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
        
        // Capture in Sentry
        sentry.captureException(error as Error, {
          operation,
          collection,
          duration,
        });
        
        throw error;
      }
    },
    { collection }
  );
}

// API endpoint monitoring
export function monitorApiEndpoint<T>(
  endpoint: string,
  method: string,
  fn: () => Promise<T>
): Promise<T> {
  return SentryPerformanceMonitor.measureAsync(
    `api.${method.toLowerCase()}.${endpoint}`,
    async () => {
      const startTime = Date.now();
      try {
        const result = await fn();
        const duration = Date.now() - startTime;
        
        // Log successful API call
        logger.info('API endpoint completed', {
          endpoint,
          method,
          duration: `${duration}ms`,
          success: true,
        });
        
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        
        // Log failed API call
        logger.error('API endpoint failed', {
          endpoint,
          method,
          duration: `${duration}ms`,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
        
        // Capture in Sentry
        sentry.captureException(error as Error, {
          endpoint,
          method,
          duration,
        });
        
        throw error;
      }
    },
    { endpoint, method }
  );
}

// Error boundary for async operations
export function withErrorBoundary<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  context?: Record<string, any>
) {
  return async (...args: T): Promise<R> => {
    try {
      return await fn(...args);
    } catch (error) {
      sentry.captureException(error as Error, context);
      throw error;
    }
  };
}

// Request monitoring middleware
export function createSentryMiddleware() {
  return (req: any, res: any, next: any) => {
    // Set user context if available
    if (req.user) {
      sentry.setUser({
        id: req.user.id,
        email: req.user.email,
        username: req.user.displayName,
      });
    }

    // Set request context
    sentry.setContext('request', {
      method: req.method,
      url: req.url,
      userAgent: req.headers['user-agent'],
      ip: req.ip,
      requestId: req.requestId,
    });

    // Add breadcrumb
    sentry.addBreadcrumb({
      category: 'http',
      message: `${req.method} ${req.url}`,
      level: 'info',
      data: {
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
      },
    });

    next();
  };
}

// Error handling middleware
export function createSentryErrorMiddleware() {
  return (error: Error, req: any, res: any, next: any) => {
    // Capture error in Sentry
    sentry.captureException(error, {
      request: {
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: req.body,
      },
      user: req.user ? {
        id: req.user.id,
        email: req.user.email,
      } : undefined,
    });

    next(error);
  };
}

// Initialize monitoring
export function initializeMonitoring(): void {
  initializeSentry();
  
  logger.info('Monitoring system initialized', {
    sentry: !!config.monitoring.sentryDsn,
    environment: config.monitoring.sentryEnvironment,
  });
}
