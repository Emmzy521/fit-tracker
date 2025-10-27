import Redis from 'ioredis';
import { logger } from '../monitoring/logger';

// Redis client for caching
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  // Connection pool settings
  family: 4,
  keepAlive: true,
  connectTimeout: 10000,
  commandTimeout: 5000,
});

// Cache configuration
export interface CacheConfig {
  ttl: number; // Time to live in seconds
  prefix: string; // Key prefix
  serialize?: boolean; // Whether to serialize/deserialize data
}

// Default cache configurations
export const CACHE_CONFIGS = {
  // User data - longer TTL
  user: {
    ttl: 30 * 60, // 30 minutes
    prefix: 'user:',
    serialize: true,
  },
  
  // Workout data - moderate TTL
  workout: {
    ttl: 15 * 60, // 15 minutes
    prefix: 'workout:',
    serialize: true,
  },
  
  // Analytics - shorter TTL for real-time data
  analytics: {
    ttl: 5 * 60, // 5 minutes
    prefix: 'analytics:',
    serialize: true,
  },
  
  // Social data - moderate TTL
  social: {
    ttl: 10 * 60, // 10 minutes
    prefix: 'social:',
    serialize: true,
  },
  
  // Static data - longer TTL
  static: {
    ttl: 60 * 60, // 1 hour
    prefix: 'static:',
    serialize: true,
  },
  
  // Session data - shorter TTL
  session: {
    ttl: 2 * 60, // 2 minutes
    prefix: 'session:',
    serialize: true,
  },
} as const;

// Cache key generators
export class CacheKeyGenerator {
  static user(userId: string): string {
    return `user:${userId}`;
  }
  
  static userProfile(userId: string): string {
    return `user:${userId}:profile`;
  }
  
  static userWorkouts(userId: string, limit?: number, offset?: number): string {
    return `user:${userId}:workouts:${limit || 20}:${offset || 0}`;
  }
  
  static workout(workoutId: string): string {
    return `workout:${workoutId}`;
  }
  
  static workoutTemplates(category?: string): string {
    return `workout:templates${category ? `:${category}` : ''}`;
  }
  
  static userAnalytics(userId: string, period: string): string {
    return `analytics:${userId}:${period}`;
  }
  
  static socialFeed(userId: string, limit?: number): string {
    return `social:feed:${userId}:${limit || 20}`;
  }
  
  static socialPost(postId: string): string {
    return `social:post:${postId}`;
  }
  
  static challenges(active?: boolean): string {
    return `challenges${active !== undefined ? `:${active}` : ''}`;
  }
  
  static leaderboard(type: string, period: string): string {
    return `leaderboard:${type}:${period}`;
  }
}

// Advanced caching service
export class CacheService {
  private static instance: CacheService;
  
  static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }
  
  // Basic cache operations
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await redis.get(key);
      if (!value) return null;
      
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error('Cache get error', { key, error: error.message });
      return null;
    }
  }
  
  async set<T>(key: string, value: T, ttl?: number): Promise<boolean> {
    try {
      const serialized = JSON.stringify(value);
      if (ttl) {
        await redis.setex(key, ttl, serialized);
      } else {
        await redis.set(key, serialized);
      }
      return true;
    } catch (error) {
      logger.error('Cache set error', { key, error: error.message });
      return false;
    }
  }
  
  async del(key: string): Promise<boolean> {
    try {
      await redis.del(key);
      return true;
    } catch (error) {
      logger.error('Cache delete error', { key, error: error.message });
      return false;
    }
  }
  
  async exists(key: string): Promise<boolean> {
    try {
      const result = await redis.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Cache exists error', { key, error: error.message });
      return false;
    }
  }
  
  // Advanced cache operations
  async getOrSet<T>(
    key: string,
    fetcher: () => Promise<T>,
    config: CacheConfig
  ): Promise<T> {
    try {
      // Try to get from cache first
      const cached = await this.get<T>(key);
      if (cached !== null) {
        logger.debug('Cache hit', { key });
        return cached;
      }
      
      // Cache miss - fetch data
      logger.debug('Cache miss', { key });
      const data = await fetcher();
      
      // Store in cache
      await this.set(key, data, config.ttl);
      
      return data;
    } catch (error) {
      logger.error('Cache getOrSet error', { key, error: error.message });
      // Fallback to direct fetch
      return await fetcher();
    }
  }
  
  // Batch operations
  async mget<T>(keys: string[]): Promise<(T | null)[]> {
    try {
      const values = await redis.mget(...keys);
      return values.map(value => value ? JSON.parse(value) as T : null);
    } catch (error) {
      logger.error('Cache mget error', { keys, error: error.message });
      return keys.map(() => null);
    }
  }
  
  async mset<T>(keyValuePairs: Array<{ key: string; value: T; ttl?: number }>): Promise<boolean> {
    try {
      const pipeline = redis.pipeline();
      
      for (const { key, value, ttl } of keyValuePairs) {
        const serialized = JSON.stringify(value);
        if (ttl) {
          pipeline.setex(key, ttl, serialized);
        } else {
          pipeline.set(key, serialized);
        }
      }
      
      await pipeline.exec();
      return true;
    } catch (error) {
      logger.error('Cache mset error', { error: error.message });
      return false;
    }
  }
  
  // Pattern-based operations
  async getKeys(pattern: string): Promise<string[]> {
    try {
      return await redis.keys(pattern);
    } catch (error) {
      logger.error('Cache getKeys error', { pattern, error: error.message });
      return [];
    }
  }
  
  async delPattern(pattern: string): Promise<number> {
    try {
      const keys = await this.getKeys(pattern);
      if (keys.length === 0) return 0;
      
      return await redis.del(...keys);
    } catch (error) {
      logger.error('Cache delPattern error', { pattern, error: error.message });
      return 0;
    }
  }
  
  // Cache warming
  async warmCache<T>(
    keys: string[],
    fetcher: (key: string) => Promise<T>,
    config: CacheConfig
  ): Promise<void> {
    try {
      const pipeline = redis.pipeline();
      
      for (const key of keys) {
        const data = await fetcher(key);
        const serialized = JSON.stringify(data);
        pipeline.setex(key, config.ttl, serialized);
      }
      
      await pipeline.exec();
      logger.info('Cache warmed successfully', { keyCount: keys.length });
    } catch (error) {
      logger.error('Cache warming error', { error: error.message });
    }
  }
  
  // Cache invalidation strategies
  async invalidateUser(userId: string): Promise<void> {
    try {
      const patterns = [
        `user:${userId}*`,
        `workout:*:${userId}`,
        `analytics:${userId}*`,
        `social:feed:${userId}*`,
      ];
      
      for (const pattern of patterns) {
        await this.delPattern(pattern);
      }
      
      logger.info('User cache invalidated', { userId });
    } catch (error) {
      logger.error('User cache invalidation error', { userId, error: error.message });
    }
  }
  
  async invalidateWorkout(workoutId: string): Promise<void> {
    try {
      const patterns = [
        `workout:${workoutId}`,
        `workout:templates*`,
        `analytics:*:workouts*`,
      ];
      
      for (const pattern of patterns) {
        await this.delPattern(pattern);
      }
      
      logger.info('Workout cache invalidated', { workoutId });
    } catch (error) {
      logger.error('Workout cache invalidation error', { workoutId, error: error.message });
    }
  }
  
  // Cache statistics
  async getStats(): Promise<{
    memory: any;
    keyspace: any;
    info: any;
  }> {
    try {
      const [memory, keyspace, info] = await Promise.all([
        redis.memory('usage'),
        redis.info('keyspace'),
        redis.info('stats'),
      ]);
      
      return { memory, keyspace, info };
    } catch (error) {
      logger.error('Cache stats error', { error: error.message });
      return { memory: null, keyspace: null, info: null };
    }
  }
  
  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      await redis.ping();
      return true;
    } catch (error) {
      logger.error('Cache health check failed', { error: error.message });
      return false;
    }
  }
}

// Cache decorator for functions
export function cached<T extends (...args: any[]) => Promise<any>>(
  keyGenerator: (...args: Parameters<T>) => string,
  config: CacheConfig
) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = async function (...args: Parameters<T>) {
      const cacheService = CacheService.getInstance();
      const key = keyGenerator(...args);
      
      return await cacheService.getOrSet(
        key,
        () => method.apply(this, args),
        config
      );
    };
    
    return descriptor;
  };
}

// Cache middleware for Express
export function cacheMiddleware(config: CacheConfig) {
  return async (req: any, res: any, next: any) => {
    const cacheService = CacheService.getInstance();
    const key = `${config.prefix}${req.path}:${JSON.stringify(req.query)}`;
    
    try {
      const cached = await cacheService.get(key);
      if (cached) {
        res.set('X-Cache', 'HIT');
        return res.json(cached);
      }
      
      // Store original res.json
      const originalJson = res.json;
      res.json = function (data: any) {
        // Cache the response
        cacheService.set(key, data, config.ttl);
        res.set('X-Cache', 'MISS');
        return originalJson.call(this, data);
      };
      
      next();
    } catch (error) {
      logger.error('Cache middleware error', { error: error.message });
      next();
    }
  };
}

// Export singleton instance
export const cacheService = CacheService.getInstance();

// Graceful shutdown
export async function closeCacheConnection(): Promise<void> {
  try {
    await redis.quit();
    logger.info('Cache connection closed gracefully');
  } catch (error) {
    logger.error('Error closing cache connection', { error: error.message });
  }
}


