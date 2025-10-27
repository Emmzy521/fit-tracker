import { TRPCError } from '@trpc/server';
import { getAuth } from 'firebase-admin/auth';
import { DecodedIdToken } from 'firebase-admin/auth';

// User interface for authenticated context
export interface AuthenticatedUser {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  emailVerified: boolean;
}

// Authentication middleware
export async function verifyFirebaseToken(token: string): Promise<AuthenticatedUser> {
  try {
    const auth = getAuth();
    const decodedToken: DecodedIdToken = await auth.verifyIdToken(token);
    
    return {
      id: decodedToken.uid,
      email: decodedToken.email || '',
      displayName: decodedToken.name || '',
      photoURL: decodedToken.picture,
      emailVerified: decodedToken.email_verified || false,
    };
  } catch (error) {
    console.error('Token verification failed:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('expired')) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Token has expired. Please sign in again.',
        });
      }
      
      if (error.message.includes('invalid')) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid token. Please sign in again.',
        });
      }
    }
    
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Authentication failed',
    });
  }
}

// Extract token from request headers
export function extractTokenFromHeaders(headers: Record<string, string | string[] | undefined>): string | null {
  const authorization = headers.authorization;
  
  if (!authorization) {
    return null;
  }
  
  if (typeof authorization === 'string') {
    // Handle "Bearer <token>" format
    const parts = authorization.split(' ');
    if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
      return parts[1];
    }
    
    // Handle direct token
    return authorization;
  }
  
  // Handle array of authorization headers
  if (Array.isArray(authorization) && authorization.length > 0) {
    const firstAuth = authorization[0];
    if (typeof firstAuth === 'string') {
      const parts = firstAuth.split(' ');
      if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
        return parts[1];
      }
      return firstAuth;
    }
  }
  
  return null;
}

// Create authenticated context
export async function createAuthenticatedContext(
  headers: Record<string, string | string[] | undefined>
): Promise<{ user: AuthenticatedUser } | null> {
  const token = extractTokenFromHeaders(headers);
  
  if (!token) {
    return null;
  }
  
  try {
    const user = await verifyFirebaseToken(token);
    return { user };
  } catch (error) {
    // If token verification fails, return null instead of throwing
    // This allows for optional authentication
    console.warn('Token verification failed:', error);
    return null;
  }
}

// User validation helpers
export function validateUserAccess(userId: string, resourceUserId: string): void {
  if (userId !== resourceUserId) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'You can only access your own resources',
    });
  }
}

export function validateUserExists(user: AuthenticatedUser): void {
  if (!user.id || !user.email) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Invalid user data',
    });
  }
}

export function validateEmailVerified(user: AuthenticatedUser): void {
  if (!user.emailVerified) {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Please verify your email address before accessing this feature',
    });
  }
}

// Rate limiting helpers (basic implementation)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(
  userId: string, 
  maxRequests: number = 100, 
  windowMs: number = 60000 // 1 minute
): void {
  const now = Date.now();
  const key = `rate_limit_${userId}`;
  const current = rateLimitMap.get(key);
  
  if (!current || now > current.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return;
  }
  
  if (current.count >= maxRequests) {
    throw new TRPCError({
      code: 'TOO_MANY_REQUESTS',
      message: `Rate limit exceeded. Maximum ${maxRequests} requests per minute.`,
    });
  }
  
  current.count++;
}

// Clean up expired rate limit entries
export function cleanupRateLimit(): void {
  const now = Date.now();
  for (const [key, value] of rateLimitMap.entries()) {
    if (now > value.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}

// Run cleanup every 5 minutes
setInterval(cleanupRateLimit, 5 * 60 * 1000);



