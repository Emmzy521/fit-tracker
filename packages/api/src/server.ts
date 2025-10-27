import { createHTTPServer } from '@trpc/server/adapters/standalone';
import { appRouter } from './routers';
import { getFirestoreService } from './firebase';
import { createAuthenticatedContext } from './auth';
import { handleError } from './errors';
import { config, validateEnvironment, logEnvironmentInfo } from './config/environment';
import { initializeMonitoring } from './monitoring/sentry';
import { logger } from './monitoring/logger';
import { createGracefulShutdownHandler } from './errors';

// Validate environment configuration
validateEnvironment();

// Log environment info
logEnvironmentInfo();

// Initialize monitoring
initializeMonitoring();

// Enhanced in-memory cache implementation
class MemoryCache {
  private cache = new Map<string, { value: any; expires: number }>();

  async get(key: string): Promise<any> {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expires) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  async set(key: string, value: any, ttl: number = 300): Promise<void> {
    this.cache.set(key, {
      value,
      expires: Date.now() + (ttl * 1000),
    });
  }

  async invalidate(pattern: string): Promise<void> {
    const regex = new RegExp(pattern.replace('*', '.*'));
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  async clear(): Promise<void> {
    this.cache.clear();
  }

  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Create tRPC context
async function createContext({ req }: { req: any }) {
  try {
    const db = getFirestoreService();
    const cache = new MemoryCache();
    
    // Extract headers from request
    const headers = req.headers || {};
    
    // Create authenticated context
    const authContext = await createAuthenticatedContext(headers);
    
    if (!authContext) {
      throw new Error('Authentication required');
    }
    
    return {
      user: authContext.user,
      db,
      cache,
    };
  } catch (error) {
    logger.error('Context creation failed', { error });
    handleError(error);
  }
}

// Create HTTP server
const server = createHTTPServer({
  router: appRouter,
  createContext,
  onError: ({ error, path, input }) => {
    logger.error('tRPC Error', {
      error: error.message,
      path,
      input,
      stack: error.stack,
    });
  },
});

// Start server
const port = config.server.port;
const host = config.server.host;

server.listen(port, host, () => {
  logger.info(`🚀 Server running on http://${host}:${port}`, {
    environment: config.server.nodeEnv,
    port,
    host,
  });
});

// Graceful shutdown
const shutdown = createGracefulShutdownHandler([
  async () => {
    logger.info('Closing HTTP server...');
    // Server doesn't have a close method in this implementation
    // In a real implementation, you'd close the server here
  },
]);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { error });
  shutdown('SIGTERM');
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', { reason, promise });
  shutdown('SIGTERM');
});

export { server };


