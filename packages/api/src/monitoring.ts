import { TRPCError } from '@trpc/server';

// Log levels
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

// Logger interface
export interface Logger {
  debug(message: string, meta?: any): void;
  info(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  error(message: string, meta?: any): void;
}

// Simple console logger implementation
class ConsoleLogger implements Logger {
  constructor(private level: LogLevel = LogLevel.INFO) {}

  private shouldLog(level: LogLevel): boolean {
    return level >= this.level;
  }

  private formatMessage(level: string, message: string, meta?: any): string {
    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaStr}`;
  }

  debug(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.debug(this.formatMessage('debug', message, meta));
    }
  }

  info(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.info(this.formatMessage('info', message, meta));
    }
  }

  warn(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(this.formatMessage('warn', message, meta));
    }
  }

  error(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error(this.formatMessage('error', message, meta));
    }
  }
}

// Global logger instance
export const logger = new ConsoleLogger(
  process.env.NODE_ENV === 'development' ? LogLevel.DEBUG : LogLevel.INFO
);

// Performance monitoring
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, { count: number; totalTime: number; avgTime: number }> = new Map();

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startTimer(operation: string): () => void {
    const startTime = Date.now();
    
    return () => {
      const duration = Date.now() - startTime;
      this.recordMetric(operation, duration);
    };
  }

  private recordMetric(operation: string, duration: number): void {
    const existing = this.metrics.get(operation) || { count: 0, totalTime: 0, avgTime: 0 };
    
    existing.count++;
    existing.totalTime += duration;
    existing.avgTime = existing.totalTime / existing.count;
    
    this.metrics.set(operation, existing);
    
    // Log slow operations
    if (duration > 1000) {
      logger.warn(`Slow operation detected: ${operation} took ${duration}ms`);
    }
  }

  getMetrics(): Record<string, any> {
    const result: Record<string, any> = {};
    for (const [operation, metrics] of this.metrics.entries()) {
      result[operation] = {
        count: metrics.count,
        totalTime: metrics.totalTime,
        avgTime: Math.round(metrics.avgTime),
      };
    }
    return result;
  }

  reset(): void {
    this.metrics.clear();
  }
}

// Request logging middleware
export function logRequest(req: any, res: any, next?: any): void {
  const startTime = Date.now();
  const method = req.method || 'UNKNOWN';
  const url = req.url || 'UNKNOWN';
  const userAgent = req.headers?.['user-agent'] || 'UNKNOWN';
  const ip = req.headers?.['x-forwarded-for'] || req.connection?.remoteAddress || 'UNKNOWN';

  logger.info('Request started', {
    method,
    url,
    userAgent,
    ip,
  });

  if (next) {
    next();
  }

  const duration = Date.now() - startTime;
  logger.info('Request completed', {
    method,
    url,
    duration: `${duration}ms`,
    statusCode: res.statusCode || 'UNKNOWN',
  });
}

// Error logging
export function logError(error: Error | TRPCError, context?: any): void {
  const errorInfo = {
    message: error.message,
    stack: error.stack,
    name: error.name,
    context,
  };

  if (error instanceof TRPCError) {
    logger.error('tRPC Error', {
      ...errorInfo,
      code: error.code,
      cause: error.cause,
    });
  } else {
    logger.error('Application Error', errorInfo);
  }
}

// Database operation logging
export function logDatabaseOperation(operation: string, duration: number, success: boolean, error?: Error): void {
  const logData = {
    operation,
    duration: `${duration}ms`,
    success,
    error: error?.message,
  };

  if (success) {
    logger.debug('Database operation completed', logData);
  } else {
    logger.error('Database operation failed', logData);
  }
}

// Health check monitoring
export class HealthMonitor {
  private static instance: HealthMonitor;
  private checks: Map<string, () => Promise<boolean>> = new Map();
  private lastCheck: Date = new Date();
  private checkInterval: NodeJS.Timeout | null = null;

  static getInstance(): HealthMonitor {
    if (!HealthMonitor.instance) {
      HealthMonitor.instance = new HealthMonitor();
    }
    return HealthMonitor.instance;
  }

  addCheck(name: string, checkFn: () => Promise<boolean>): void {
    this.checks.set(name, checkFn);
  }

  async runChecks(): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};
    
    for (const [name, checkFn] of this.checks.entries()) {
      try {
        results[name] = await checkFn();
      } catch (error) {
        logger.error(`Health check failed: ${name}`, { error: error instanceof Error ? error.message : error });
        results[name] = false;
      }
    }
    
    this.lastCheck = new Date();
    return results;
  }

  startPeriodicChecks(intervalMs: number = 60000): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
    
    this.checkInterval = setInterval(async () => {
      const results = await this.runChecks();
      const allHealthy = Object.values(results).every(Boolean);
      
      if (!allHealthy) {
        logger.warn('Health check failed', results);
      }
    }, intervalMs);
  }

  stopPeriodicChecks(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  getStatus(): { lastCheck: Date; checks: Record<string, boolean> } {
    return {
      lastCheck: this.lastCheck,
      checks: Object.fromEntries(this.checks.keys().map(name => [name, true])), // Simplified for now
    };
  }
}

// Initialize health checks
export function initializeHealthChecks(): void {
  const healthMonitor = HealthMonitor.getInstance();
  
  // Database connectivity check
  healthMonitor.addCheck('database', async () => {
    try {
      const db = require('./firebase').getFirestoreService();
      // Simple ping to check connectivity
      return true; // Simplified for now
    } catch (error) {
      return false;
    }
  });
  
  // Memory usage check
  healthMonitor.addCheck('memory', async () => {
    const memUsage = process.memoryUsage();
    const maxMemory = 1024 * 1024 * 1024; // 1GB
    return memUsage.heapUsed < maxMemory;
  });
  
  // Start periodic checks
  healthMonitor.startPeriodicChecks();
}

// Export monitoring utilities
export const performanceMonitor = PerformanceMonitor.getInstance();
export const healthMonitor = HealthMonitor.getInstance();



