import { TRPCError } from '@trpc/server';
import { logger } from './monitoring/logger';
import { sentry } from './monitoring/sentry';

// Custom error types
export class DatabaseError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: Error,
    public context?: Record<string, any>
  ) {
    super(message);
    this.name = 'DatabaseError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public field?: string, public value?: any) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends Error {
  constructor(message: string = 'Authentication required', public code?: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends Error {
  constructor(message: string = 'Insufficient permissions', public resource?: string) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export class RateLimitError extends Error {
  constructor(
    message: string = 'Rate limit exceeded',
    public retryAfter?: number,
    public limit?: number
  ) {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class BusinessLogicError extends Error {
  constructor(message: string, public code: string, public context?: Record<string, any>) {
    super(message);
    this.name = 'BusinessLogicError';
  }
}

export class ExternalServiceError extends Error {
  constructor(
    message: string,
    public service: string,
    public statusCode?: number,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'ExternalServiceError';
  }
}

export class ConfigurationError extends Error {
  constructor(message: string, public configKey?: string) {
    super(message);
    this.name = 'ConfigurationError';
  }
}

// Error handling utilities
export function handleDatabaseError(error: unknown): never {
  logger.error('Database error occurred', { error });

  if (error instanceof DatabaseError) {
    // Log the error with context
    logger.error('Database operation failed', {
      code: error.code,
      message: error.message,
      context: error.context,
      originalError: error.originalError?.message,
    });

    // Capture in Sentry
    sentry.captureException(error, {
      tags: { errorType: 'database', errorCode: error.code },
      contexts: { database: error.context },
    });

    // Map to appropriate tRPC error
    switch (error.code) {
      case 'permission-denied':
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Insufficient permissions to access this resource',
        });
      case 'not-found':
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Resource not found',
        });
      case 'already-exists':
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Resource already exists',
        });
      case 'invalid-argument':
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Invalid request data',
        });
      case 'resource-exhausted':
        throw new TRPCError({
          code: 'TOO_MANY_REQUESTS',
          message: 'Rate limit exceeded. Please try again later.',
        });
      case 'unavailable':
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Service temporarily unavailable. Please try again later.',
        });
      default:
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'An unexpected database error occurred',
        });
    }
  }

  if (error instanceof Error) {
    // Firebase-specific error handling
    if (error.message.includes('permission-denied')) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Insufficient permissions to access this resource',
      });
    }

    if (error.message.includes('not-found')) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Resource not found',
      });
    }

    if (error.message.includes('already-exists')) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'Resource already exists',
      });
    }

    if (error.message.includes('invalid-argument')) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Invalid request data',
      });
    }

    if (error.message.includes('resource-exhausted')) {
      throw new TRPCError({
        code: 'TOO_MANY_REQUESTS',
        message: 'Rate limit exceeded. Please try again later.',
      });
    }

    if (error.message.includes('unavailable')) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Service temporarily unavailable. Please try again later.',
      });
    }
  }

  // Generic database error
  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred while accessing the database',
  });
}

export function handleValidationError(error: unknown): never {
  logger.warn('Validation error occurred', { error });

  if (error instanceof ValidationError) {
    logger.warn('Input validation failed', {
      field: error.field,
      value: error.value,
      message: error.message,
    });

    sentry.captureMessage('Validation error', 'warning', {
      field: error.field,
      value: error.value,
      message: error.message,
    });

    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: error.message,
    });
  }

  if (error instanceof Error) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: error.message,
    });
  }

  throw new TRPCError({
    code: 'BAD_REQUEST',
    message: 'Invalid request data',
  });
}

export function handleAuthenticationError(error: unknown): never {
  logger.warn('Authentication error occurred', { error });

  if (error instanceof AuthenticationError) {
    logger.warn('Authentication failed', {
      code: error.code,
      message: error.message,
    });

    sentry.captureMessage('Authentication error', 'warning', {
      code: error.code,
      message: error.message,
    });

    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: error.message,
    });
  }

  throw new TRPCError({
    code: 'UNAUTHORIZED',
    message: 'Authentication required',
  });
}

export function handleAuthorizationError(error: unknown): never {
  logger.warn('Authorization error occurred', { error });

  if (error instanceof AuthorizationError) {
    logger.warn('Authorization failed', {
      resource: error.resource,
      message: error.message,
    });

    sentry.captureMessage('Authorization error', 'warning', {
      resource: error.resource,
      message: error.message,
    });

    throw new TRPCError({
      code: 'FORBIDDEN',
      message: error.message,
    });
  }

  throw new TRPCError({
    code: 'FORBIDDEN',
    message: 'Insufficient permissions',
  });
}

export function handleRateLimitError(error: unknown): never {
  logger.warn('Rate limit exceeded', { error });

  if (error instanceof RateLimitError) {
    logger.warn('Rate limit exceeded', {
      retryAfter: error.retryAfter,
      limit: error.limit,
      message: error.message,
    });

    sentry.captureMessage('Rate limit exceeded', 'warning', {
      retryAfter: error.retryAfter,
      limit: error.limit,
    });

    throw new TRPCError({
      code: 'TOO_MANY_REQUESTS',
      message: error.message,
    });
  }

  throw new TRPCError({
    code: 'TOO_MANY_REQUESTS',
    message: 'Rate limit exceeded',
  });
}

export function handleBusinessLogicError(error: unknown): never {
  logger.error('Business logic error occurred', { error });

  if (error instanceof BusinessLogicError) {
    logger.error('Business logic violation', {
      code: error.code,
      context: error.context,
      message: error.message,
    });

    sentry.captureException(error, {
      tags: { errorType: 'business_logic', errorCode: error.code },
      contexts: { businessLogic: error.context },
    });

    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: error.message,
    });
  }

  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected business logic error occurred',
  });
}

export function handleExternalServiceError(error: unknown): never {
  logger.error('External service error occurred', { error });

  if (error instanceof ExternalServiceError) {
    logger.error('External service call failed', {
      service: error.service,
      statusCode: error.statusCode,
      message: error.message,
      originalError: error.originalError?.message,
    });

    sentry.captureException(error, {
      tags: { errorType: 'external_service', service: error.service },
      contexts: {
        externalService: {
          service: error.service,
          statusCode: error.statusCode,
        },
      },
    });

    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: `External service ${error.service} is temporarily unavailable`,
    });
  }

  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'External service error',
  });
}

export function handleConfigurationError(error: unknown): never {
  logger.error('Configuration error occurred', { error });

  if (error instanceof ConfigurationError) {
    logger.error('Configuration issue', {
      configKey: error.configKey,
      message: error.message,
    });

    sentry.captureException(error, {
      tags: { errorType: 'configuration', configKey: error.configKey },
    });

    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Configuration error',
    });
  }

  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Configuration error',
  });
}

// Generic error handler
export function handleError(error: unknown): never {
  logger.error('Unhandled error occurred', { error });

  if (error instanceof TRPCError) {
    throw error;
  }

  if (error instanceof DatabaseError) {
    handleDatabaseError(error.originalError || error);
  }

  if (error instanceof ValidationError) {
    handleValidationError(error);
  }

  if (error instanceof AuthenticationError) {
    handleAuthenticationError(error);
  }

  if (error instanceof AuthorizationError) {
    handleAuthorizationError(error);
  }

  if (error instanceof RateLimitError) {
    handleRateLimitError(error);
  }

  if (error instanceof BusinessLogicError) {
    handleBusinessLogicError(error);
  }

  if (error instanceof ExternalServiceError) {
    handleExternalServiceError(error);
  }

  if (error instanceof ConfigurationError) {
    handleConfigurationError(error);
  }

  // Capture unknown errors in Sentry
  if (error instanceof Error) {
    sentry.captureException(error, {
      tags: { errorType: 'unknown' },
    });
  }

  // Fallback to generic error
  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred',
  });
}

// Async error wrapper with retry logic
export function asyncHandler<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  options: {
    maxRetries?: number;
    retryDelay?: number;
    retryCondition?: (error: Error) => boolean;
  } = {}
) {
  const { maxRetries = 3, retryDelay = 1000, retryCondition } = options;

  return async (...args: T): Promise<R> => {
    let lastError: Error;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn(...args);
      } catch (error) {
        lastError = error as Error;
        
        // Don't retry on the last attempt
        if (attempt === maxRetries) {
          break;
        }
        
        // Check if we should retry this error
        if (retryCondition && !retryCondition(lastError)) {
          break;
        }
        
        // Log retry attempt
        logger.warn('Retrying operation', {
          attempt: attempt + 1,
          maxRetries,
          error: lastError.message,
        });
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, attempt)));
      }
    }
    
    handleError(lastError!);
  };
}

// Circuit breaker pattern for external services
export class CircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

  constructor(
    private threshold: number = 5,
    private timeout: number = 60000, // 1 minute
    private resetTimeout: number = 30000 // 30 seconds
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.resetTimeout) {
        this.state = 'HALF_OPEN';
      } else {
        throw new ExternalServiceError('Circuit breaker is OPEN');
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  private onFailure(): void {
    this.failures++;
    this.lastFailureTime = Date.now();
    
    if (this.failures >= this.threshold) {
      this.state = 'OPEN';
      logger.warn('Circuit breaker opened', {
        failures: this.failures,
        threshold: this.threshold,
      });
    }
  }

  getState(): string {
    return this.state;
  }

  getFailures(): number {
    return this.failures;
  }
}

// Retry with exponential backoff
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    baseDelay?: number;
    maxDelay?: number;
    retryCondition?: (error: Error) => boolean;
  } = {}
): Promise<T> {
  const { maxRetries = 3, baseDelay = 1000, maxDelay = 10000, retryCondition } = options;
  
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxRetries) {
        break;
      }
      
      if (retryCondition && !retryCondition(lastError)) {
        break;
      }
      
      const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
      const jitter = Math.random() * 0.1 * delay; // Add 10% jitter
      
      logger.warn('Retrying with exponential backoff', {
        attempt: attempt + 1,
        maxRetries,
        delay: delay + jitter,
        error: lastError.message,
      });
      
      await new Promise(resolve => setTimeout(resolve, delay + jitter));
    }
  }
  
  throw lastError!;
}

// Timeout wrapper
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage = 'Operation timed out'
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
    }),
  ]);
}

// Graceful shutdown handler
export function createGracefulShutdownHandler(
  cleanupFunctions: (() => Promise<void>)[] = []
) {
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, starting graceful shutdown`);
    
    try {
      // Run cleanup functions
      await Promise.all(cleanupFunctions.map(cleanup => cleanup()));
      
      logger.info('Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      logger.error('Error during graceful shutdown', { error });
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  
  return shutdown;
}

// Validation helpers
export function validateUserId(userId: string): void {
  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    throw new ValidationError('Invalid user ID');
  }
}

export function validateDocumentId(docId: string): void {
  if (!docId || typeof docId !== 'string' || docId.trim().length === 0) {
    throw new ValidationError('Invalid document ID');
  }
}

export function validatePaginationParams(limit?: number, offset?: number): void {
  if (limit !== undefined && (limit < 1 || limit > 100)) {
    throw new ValidationError('Limit must be between 1 and 100');
  }
  if (offset !== undefined && offset < 0) {
    throw new ValidationError('Offset must be non-negative');
  }
}


