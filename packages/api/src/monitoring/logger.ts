import winston from 'winston';
import { config } from '../config/environment';
import { getEnvironmentConfig } from '../config';

// Custom log levels
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

// Custom log colors
const logColors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  debug: 'blue',
};

// Add colors to winston
winston.addColors(logColors);

// Create logger instance
function createLogger() {
  const envConfig = getEnvironmentConfig();
  
  const logger = winston.createLogger({
    levels: logLevels,
    level: envConfig.logging.level,
    format: winston.format.combine(
      winston.format.timestamp({
        format: 'YYYY-MM-DD HH:mm:ss',
      }),
      winston.format.errors({ stack: true }),
      winston.format.json(),
    ),
    defaultMeta: {
      service: 'fitness-tracker-api',
      environment: config.server.nodeEnv,
      version: process.env.npm_package_version || '1.0.0',
    },
    transports: [],
  });

  // Add console transport for development
  if (envConfig.logging.enableConsole) {
    const consoleFormat = envConfig.logging.format === 'simple' 
      ? winston.format.combine(
          winston.format.colorize(),
          winston.format.simple(),
        )
      : winston.format.json();
    
    logger.add(new winston.transports.Console({
      format: consoleFormat,
    }));
  }

  // Add file transport for production
  if (envConfig.logging.enableFile) {
    logger.add(new winston.transports.File({
      filename: envConfig.logging.filePath,
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
      format: winston.format.json(),
    }));
  }

  return logger;
}

// Create logger instance
export const logger = createLogger();

// Structured logging helpers
export const loggers = {
  // Request logging
  request: (req: any, res: any, duration: number) => {
    logger.info('HTTP Request', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.headers['user-agent'],
      ip: req.ip,
      userId: req.user?.id,
    });
  },

  // Error logging
  error: (error: Error, context?: Record<string, any>) => {
    logger.error('Application Error', {
      message: error.message,
      stack: error.stack,
      ...context,
    });
  },

  // Database operation logging
  database: (operation: string, collection: string, duration: number, success: boolean, error?: Error) => {
    const level = success ? 'info' : 'error';
    logger[level]('Database Operation', {
      operation,
      collection,
      duration: `${duration}ms`,
      success,
      error: error?.message,
    });
  },

  // Authentication logging
  auth: (event: string, userId?: string, success: boolean = true, details?: Record<string, any>) => {
    const level = success ? 'info' : 'warn';
    logger[level]('Authentication Event', {
      event,
      userId,
      success,
      ...details,
    });
  },

  // Business logic logging
  business: (event: string, userId: string, details?: Record<string, any>) => {
    logger.info('Business Event', {
      event,
      userId,
      ...details,
    });
  },

  // Performance logging
  performance: (operation: string, duration: number, details?: Record<string, any>) => {
    logger.info('Performance Metric', {
      operation,
      duration: `${duration}ms`,
      ...details,
    });
  },

  // Security logging
  security: (event: string, severity: 'low' | 'medium' | 'high' | 'critical', details?: Record<string, any>) => {
    const level = severity === 'critical' || severity === 'high' ? 'error' : 'warn';
    logger[level]('Security Event', {
      event,
      severity,
      ...details,
    });
  },
};

// Performance monitoring
export class PerformanceMonitor {
  private static timers = new Map<string, number>();

  static startTimer(operation: string): void {
    this.timers.set(operation, Date.now());
  }

  static endTimer(operation: string, details?: Record<string, any>): number {
    const startTime = this.timers.get(operation);
    if (!startTime) {
      logger.warn('Timer not found', { operation });
      return 0;
    }

    const duration = Date.now() - startTime;
    this.timers.delete(operation);
    
    loggers.performance(operation, duration, details);
    return duration;
  }

  static async measureAsync<T>(
    operation: string,
    fn: () => Promise<T>,
    details?: Record<string, any>
  ): Promise<T> {
    this.startTimer(operation);
    try {
      const result = await fn();
      this.endTimer(operation, { ...details, success: true });
      return result;
    } catch (error) {
      this.endTimer(operation, { ...details, success: false, error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  static measure<T>(
    operation: string,
    fn: () => T,
    details?: Record<string, any>
  ): T {
    this.startTimer(operation);
    try {
      const result = fn();
      this.endTimer(operation, { ...details, success: true });
      return result;
    } catch (error) {
      this.endTimer(operation, { ...details, success: false, error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }
}

// Health check monitoring
export class HealthMonitor {
  private static checks = new Map<string, () => Promise<boolean>>();

  static registerCheck(name: string, checkFn: () => Promise<boolean>): void {
    this.checks.set(name, checkFn);
  }

  static async runHealthChecks(): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    
    for (const [name, checkFn] of this.checks) {
      try {
        results[name] = await checkFn();
      } catch (error) {
        logger.error('Health check failed', { check: name, error: error instanceof Error ? error.message : 'Unknown error' });
        results[name] = false;
      }
    }
    
    return results;
  }

  static async getHealthStatus(): Promise<{
    status: 'healthy' | 'unhealthy';
    checks: Record<string, boolean>;
    timestamp: string;
  }> {
    const checks = await this.runHealthChecks();
    const allHealthy = Object.values(checks).every(Boolean);
    
    return {
      status: allHealthy ? 'healthy' : 'unhealthy',
      checks,
      timestamp: new Date().toISOString(),
    };
  }
}

// Metrics collection
export class MetricsCollector {
  private static metrics = new Map<string, number>();

  static increment(metric: string, value: number = 1): void {
    const current = this.metrics.get(metric) || 0;
    this.metrics.set(metric, current + value);
  }

  static set(metric: string, value: number): void {
    this.metrics.set(metric, value);
  }

  static get(metric: string): number {
    return this.metrics.get(metric) || 0;
  }

  static getAll(): Record<string, number> {
    return Object.fromEntries(this.metrics);
  }

  static reset(): void {
    this.metrics.clear();
  }

  static async exportMetrics(): Promise<Record<string, number>> {
    const metrics = this.getAll();
    
    // Log metrics
    logger.info('Metrics Export', { metrics });
    
    // Reset metrics after export
    this.reset();
    
    return metrics;
  }
}

// Request ID middleware
export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Logging middleware for Express/tRPC
export function createLoggingMiddleware() {
  return (req: any, res: any, next: any) => {
    const requestId = generateRequestId();
    const startTime = Date.now();
    
    // Add request ID to request object
    req.requestId = requestId;
    
    // Log request start
    logger.info('Request Started', {
      requestId,
      method: req.method,
      url: req.url,
      userAgent: req.headers['user-agent'],
      ip: req.ip,
    });
    
    // Override res.end to log response
    const originalEnd = res.end;
    res.end = function(chunk?: any, encoding?: any) {
      const duration = Date.now() - startTime;
      loggers.request(req, res, duration);
      originalEnd.call(this, chunk, encoding);
    };
    
    next();
  };
}

// Error logging middleware
export function createErrorLoggingMiddleware() {
  return (error: Error, req: any, res: any, next: any) => {
    loggers.error(error, {
      requestId: req.requestId,
      method: req.method,
      url: req.url,
      userId: req.user?.id,
    });
    
    next(error);
  };
}

// Initialize monitoring
export function initializeMonitoring(): void {
  const envConfig = getEnvironmentConfig();
  
  if (envConfig.monitoring.enableHealthChecks) {
    // Register basic health checks
    HealthMonitor.registerCheck('database', async () => {
      try {
        // This would be implemented with actual database check
        return true;
      } catch {
        return false;
      }
    });
    
    HealthMonitor.registerCheck('redis', async () => {
      try {
        // This would be implemented with actual Redis check
        return true;
      } catch {
        return false;
      }
    });
  }
  
  logger.info('Monitoring initialized', {
    environment: config.server.nodeEnv,
    healthChecks: envConfig.monitoring.enableHealthChecks,
    metrics: envConfig.monitoring.enableMetrics,
  });
}

export default logger;
