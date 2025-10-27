import Redis from 'ioredis';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../monitoring/logger';

// Redis client for rate limiting
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

// Rate limiting strategies
export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum requests per window
  skipSuccessfulRequests?: boolean; // Don't count successful requests
  skipFailedRequests?: boolean; // Don't count failed requests
  keyGenerator?: (req: Request) => string; // Custom key generator
  onLimitReached?: (req: Request, res: Response) => void; // Custom handler
}

// Default rate limit configurations
export const RATE_LIMITS = {
  // Authentication endpoints - stricter limits
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 attempts per 15 minutes
    skipSuccessfulRequests: true,
  },
  
  // General API endpoints
  api: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100, // 100 requests per 15 minutes
  },
  
  // Workout creation - moderate limits
  workoutCreate: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 20, // 20 workouts per hour
  },
  
  // Analytics endpoints - higher limits
  analytics: {
    windowMs: 5 * 60 * 1000, // 5 minutes
    maxRequests: 50, // 50 requests per 5 minutes
  },
  
  // Social features - moderate limits
  social: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 30, // 30 social actions per minute
  },
} as const;

// Advanced rate limiting middleware
export function createRateLimit(config: RateLimitConfig) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Generate rate limit key
      const key = config.keyGenerator ? 
        config.keyGenerator(req) : 
        `rate_limit:${req.ip}:${req.path}`;
      
      // Get current request count
      const current = await redis.get(key);
      const count = current ? parseInt(current) : 0;
      
      // Check if limit exceeded
      if (count >= config.maxRequests) {
        // Set rate limit headers
        res.set({
          'X-RateLimit-Limit': config.maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(Date.now() + config.windowMs).toISOString(),
          'Retry-After': Math.ceil(config.windowMs / 1000).toString(),
        });
        
        // Log rate limit exceeded
        logger.warn('Rate limit exceeded', {
          ip: req.ip,
          path: req.path,
          method: req.method,
          userAgent: req.get('User-Agent'),
          count,
          limit: config.maxRequests,
        });
        
        // Call custom handler if provided
        if (config.onLimitReached) {
          config.onLimitReached(req, res);
        } else {
          res.status(429).json({
            error: {
              code: 'RATE_LIMIT_EXCEEDED',
              message: 'Too many requests. Please try again later.',
              retryAfter: Math.ceil(config.windowMs / 1000),
            },
          });
        }
        return;
      }
      
      // Increment counter
      const pipeline = redis.pipeline();
      pipeline.incr(key);
      pipeline.expire(key, Math.ceil(config.windowMs / 1000));
      await pipeline.exec();
      
      // Set rate limit headers
      res.set({
        'X-RateLimit-Limit': config.maxRequests.toString(),
        'X-RateLimit-Remaining': (config.maxRequests - count - 1).toString(),
        'X-RateLimit-Reset': new Date(Date.now() + config.windowMs).toISOString(),
      });
      
      next();
    } catch (error) {
      logger.error('Rate limiting error', { error: error.message });
      // Fail open - allow request if Redis is down
      next();
    }
  };
}

// User-based rate limiting (requires authentication)
export function createUserRateLimit(config: RateLimitConfig) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Extract user ID from request (assuming it's added by auth middleware)
      const userId = (req as any).user?.uid;
      if (!userId) {
        return res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required for user-based rate limiting',
          },
        });
      }
      
      // Generate user-specific key
      const key = `user_rate_limit:${userId}:${req.path}`;
      
      // Get current request count
      const current = await redis.get(key);
      const count = current ? parseInt(current) : 0;
      
      // Check if limit exceeded
      if (count >= config.maxRequests) {
        res.set({
          'X-RateLimit-Limit': config.maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(Date.now() + config.windowMs).toISOString(),
          'Retry-After': Math.ceil(config.windowMs / 1000).toString(),
        });
        
        logger.warn('User rate limit exceeded', {
          userId,
          path: req.path,
          method: req.method,
          count,
          limit: config.maxRequests,
        });
        
        res.status(429).json({
          error: {
            code: 'USER_RATE_LIMIT_EXCEEDED',
            message: 'User rate limit exceeded. Please try again later.',
            retryAfter: Math.ceil(config.windowMs / 1000),
          },
        });
        return;
      }
      
      // Increment counter
      const pipeline = redis.pipeline();
      pipeline.incr(key);
      pipeline.expire(key, Math.ceil(config.windowMs / 1000));
      await pipeline.exec();
      
      // Set rate limit headers
      res.set({
        'X-RateLimit-Limit': config.maxRequests.toString(),
        'X-RateLimit-Remaining': (config.maxRequests - count - 1).toString(),
        'X-RateLimit-Reset': new Date(Date.now() + config.windowMs).toISOString(),
      });
      
      next();
    } catch (error) {
      logger.error('User rate limiting error', { error: error.message });
      next();
    }
  };
}

// Adaptive rate limiting based on user behavior
export function createAdaptiveRateLimit(baseConfig: RateLimitConfig) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.uid;
      if (!userId) {
        return res.status(401).json({
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required for adaptive rate limiting',
          },
        });
      }
      
      // Get user's trust score
      const trustScoreKey = `user_trust_score:${userId}`;
      const trustScore = await redis.get(trustScoreKey);
      const score = trustScore ? parseFloat(trustScore) : 1.0; // Default score of 1.0
      
      // Adjust rate limit based on trust score
      const adjustedMaxRequests = Math.floor(baseConfig.maxRequests * score);
      const adjustedWindowMs = Math.floor(baseConfig.windowMs / score);
      
      const key = `adaptive_rate_limit:${userId}:${req.path}`;
      
      // Get current request count
      const current = await redis.get(key);
      const count = current ? parseInt(current) : 0;
      
      // Check if limit exceeded
      if (count >= adjustedMaxRequests) {
        res.set({
          'X-RateLimit-Limit': adjustedMaxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(Date.now() + adjustedWindowMs).toISOString(),
          'Retry-After': Math.ceil(adjustedWindowMs / 1000).toString(),
          'X-RateLimit-Trust-Score': score.toString(),
        });
        
        logger.warn('Adaptive rate limit exceeded', {
          userId,
          path: req.path,
          count,
          limit: adjustedMaxRequests,
          trustScore: score,
        });
        
        res.status(429).json({
          error: {
            code: 'ADAPTIVE_RATE_LIMIT_EXCEEDED',
            message: 'Rate limit exceeded based on user behavior patterns.',
            retryAfter: Math.ceil(adjustedWindowMs / 1000),
            trustScore: score,
          },
        });
        return;
      }
      
      // Increment counter
      const pipeline = redis.pipeline();
      pipeline.incr(key);
      pipeline.expire(key, Math.ceil(adjustedWindowMs / 1000));
      await pipeline.exec();
      
      // Set rate limit headers
      res.set({
        'X-RateLimit-Limit': adjustedMaxRequests.toString(),
        'X-RateLimit-Remaining': (adjustedMaxRequests - count - 1).toString(),
        'X-RateLimit-Reset': new Date(Date.now() + adjustedWindowMs).toISOString(),
        'X-RateLimit-Trust-Score': score.toString(),
      });
      
      next();
    } catch (error) {
      logger.error('Adaptive rate limiting error', { error: error.message });
      next();
    }
  };
}

// Trust score management
export class TrustScoreManager {
  static async updateTrustScore(userId: string, action: 'positive' | 'negative', weight: number = 0.1) {
    try {
      const key = `user_trust_score:${userId}`;
      const currentScore = await redis.get(key);
      const score = currentScore ? parseFloat(currentScore) : 1.0;
      
      let newScore: number;
      if (action === 'positive') {
        newScore = Math.min(score + weight, 2.0); // Max score of 2.0
      } else {
        newScore = Math.max(score - weight, 0.1); // Min score of 0.1
      }
      
      await redis.setex(key, 30 * 24 * 60 * 60, newScore.toString()); // 30 days TTL
      
      logger.info('Trust score updated', {
        userId,
        action,
        weight,
        oldScore: score,
        newScore,
      });
      
      return newScore;
    } catch (error) {
      logger.error('Failed to update trust score', { error: error.message });
      return 1.0;
    }
  }
  
  static async getTrustScore(userId: string): Promise<number> {
    try {
      const key = `user_trust_score:${userId}`;
      const score = await redis.get(key);
      return score ? parseFloat(score) : 1.0;
    } catch (error) {
      logger.error('Failed to get trust score', { error: error.message });
      return 1.0;
    }
  }
}

// Rate limit middleware for different endpoint types
export const rateLimitMiddleware = {
  auth: createRateLimit(RATE_LIMITS.auth),
  api: createRateLimit(RATE_LIMITS.api),
  workoutCreate: createUserRateLimit(RATE_LIMITS.workoutCreate),
  analytics: createUserRateLimit(RATE_LIMITS.analytics),
  social: createUserRateLimit(RATE_LIMITS.social),
  adaptive: createAdaptiveRateLimit(RATE_LIMITS.api),
};

// Health check for Redis connection
export async function checkRedisHealth(): Promise<boolean> {
  try {
    await redis.ping();
    return true;
  } catch (error) {
    logger.error('Redis health check failed', { error: error.message });
    return false;
  }
}

// Graceful shutdown
export async function closeRedisConnection(): Promise<void> {
  try {
    await redis.quit();
    logger.info('Redis connection closed gracefully');
  } catch (error) {
    logger.error('Error closing Redis connection', { error: error.message });
  }
}


