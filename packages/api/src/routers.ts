import { initTRPC, TRPCError } from '@trpc/server';
import { z } from 'zod';
import { 
  createWorkoutSchema, 
  updateWorkoutSchema, 
  createGoalSchema, 
  updateGoalSchema,
  createChallengeSchema,
  updateChallengeSchema,
  createSocialPostSchema,
  updateSocialPostSchema,
  FirestoreService,
  Workout,
  Goal,
  Challenge,
  SocialPost,
} from '@fitness-tracker/database';
import { getFirestoreService } from './firebase';
import { handleError, validateUserId, validateDocumentId, validatePaginationParams } from './errors';
import { AuthenticatedUser, validateUserAccess, validateUserExists, checkRateLimit } from './auth';

// Context interface
export interface Context {
  user: AuthenticatedUser;
  db: FirestoreService;
  cache: {
    get: (key: string) => Promise<any>;
    set: (key: string, value: any, ttl?: number) => Promise<void>;
    invalidate: (pattern: string) => Promise<void>;
  };
}

// Initialize tRPC
const t = initTRPC.context<Context>().create();

// Base router and procedure helpers
export const router = t.router;
export const publicProcedure = t.procedure;

// Protected procedure that requires authentication
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in to access this resource',
    });
  }
  return next({
    ctx: {
      ...ctx,
      user: ctx.user, // Type assertion for authenticated user
    },
  });
});

// Workout router
export const workoutRouter = router({
  create: protectedProcedure
    .input(createWorkoutSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const workoutId = await ctx.db.createWorkout(ctx.user.id, input);
        await ctx.cache.invalidate(`workouts:${ctx.user.id}`);
        return { id: workoutId, ...input };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create workout',
        });
      }
    }),

  getById: protectedProcedure
    .input(z.string().min(1))
    .query(async ({ input, ctx }) => {
      const cached = await ctx.cache.get(`workout:${input}`);
      if (cached) return cached;

      const workout = await ctx.db.getWorkout(input);
      if (!workout) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workout not found',
        });
      }

      // Check if user owns this workout or if it's public
      if (workout.userId !== ctx.user.id && !workout.isPublic) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You do not have permission to view this workout',
        });
      }

      await ctx.cache.set(`workout:${input}`, workout, 300); // 5min cache
      return workout;
    }),

  getUserWorkouts: protectedProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(100).default(20),
      category: z.string().optional(),
      cursor: z.string().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const cacheKey = `workouts:${ctx.user.id}:${JSON.stringify(input)}`;
      const cached = await ctx.cache.get(cacheKey);
      if (cached) return cached;

      const options: any = { limit: input.limit };
      if (input.category) {
        options.category = input.category;
      }
      const result = await ctx.db.getUserWorkouts(ctx.user.id, options);

      await ctx.cache.set(cacheKey, result, 60); // 1min cache
      return result;
    }),

  update: protectedProcedure
    .input(updateWorkoutSchema.extend({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const { id, ...updateData } = input;

      // Verify ownership
      const workout = await ctx.db.getWorkout(id);
      if (!workout || workout.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only update your own workouts',
        });
      }

      await ctx.db.updateWorkout(id, updateData as Partial<Workout>);
      await Promise.all([
        ctx.cache.invalidate(`workout:${id}`),
        ctx.cache.invalidate(`workouts:${ctx.user.id}`),
      ]);

      return { success: true };
    }),

  delete: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      const workout = await ctx.db.getWorkout(input);
      if (!workout || workout.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only delete your own workouts',
        });
      }

      await ctx.db.deleteWorkout(input);
      await Promise.all([
        ctx.cache.invalidate(`workout:${input}`),
        ctx.cache.invalidate(`workouts:${ctx.user.id}`),
      ]);

      return { success: true };
    }),

  getTemplates: publicProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(50).default(20),
      category: z.string().optional(),
    }))
    .query(async ({ input, ctx }) => {
      try {
        const templates = await ctx.db.getWorkoutTemplates({
          limit: input.limit,
          category: input.category,
        });
        return templates;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch workout templates',
        });
      }
    }),
});

// Goal router
export const goalRouter = router({
  create: protectedProcedure
    .input(createGoalSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const goalId = await ctx.db.createGoal(ctx.user.id, input);
        await ctx.cache.invalidate(`goals:${ctx.user.id}`);
        return { id: goalId, ...input };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create goal',
        });
      }
    }),

  getUserGoals: protectedProcedure
    .query(async ({ ctx }) => {
      const cached = await ctx.cache.get(`goals:${ctx.user.id}`);
      if (cached) return cached;

      const goals = await ctx.db.getUserGoals(ctx.user.id);
      await ctx.cache.set(`goals:${ctx.user.id}`, goals, 300); // 5min cache
      return goals;
    }),

  update: protectedProcedure
    .input(updateGoalSchema.extend({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const { id, ...updateData } = input;

      await ctx.db.updateGoal(id, updateData as Partial<Goal>);
      await ctx.cache.invalidate(`goals:${ctx.user.id}`);

      return { success: true };
    }),

  complete: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      await ctx.db.updateGoal(input, {
        isCompleted: true,
        completedAt: new Date(),
      });
      await ctx.cache.invalidate(`goals:${ctx.user.id}`);

      return { success: true };
    }),
});

// Challenge router
export const challengeRouter = router({
  create: protectedProcedure
    .input(createChallengeSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const challengeId = await ctx.db.createChallenge(input);
        return { id: challengeId, ...input };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create challenge',
        });
      }
    }),

  getActiveChallenges: publicProcedure
    .query(async ({ ctx }) => {
      const cached = await ctx.cache.get('challenges:active');
      if (cached) return cached;

      const challenges = await ctx.db.getActiveChallenges();
      await ctx.cache.set('challenges:active', challenges, 300); // 5min cache
      return challenges;
    }),

  join: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      try {
        await ctx.db.joinChallenge(input, ctx.user.id);
        await ctx.cache.invalidate(`challenges:${input}`);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to join challenge',
        });
      }
    }),
});

// Social router
export const socialRouter = router({
  createPost: protectedProcedure
    .input(createSocialPostSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const postId = await ctx.db.createSocialPost(ctx.user.id, input);
        await ctx.cache.invalidate('social:feed');
        return { id: postId, ...input };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create post',
        });
      }
    }),

  getFeed: publicProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(50).default(20),
      privacy: z.enum(['public', 'friends', 'private']).default('public'),
      cursor: z.string().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const cacheKey = `social:feed:${JSON.stringify(input)}`;
      const cached = await ctx.cache.get(cacheKey);
      if (cached) return cached;

      const result = await ctx.db.getSocialFeed({
        limit: input.limit,
        privacy: input.privacy,
      });

      await ctx.cache.set(cacheKey, result, 60); // 1min cache
      return result;
    }),

  likePost: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      try {
        await ctx.db.likePost(input, ctx.user.id);
        await ctx.cache.invalidate('social:feed');
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to like post',
        });
      }
    }),

  unlikePost: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      try {
        await ctx.db.unlikePost(input, ctx.user.id);
        await ctx.cache.invalidate('social:feed');
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to unlike post',
        });
      }
    }),

  commentOnPost: protectedProcedure
    .input(z.object({
      postId: z.string(),
      content: z.string().min(1).max(1000),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        await ctx.db.commentOnPost(input.postId, ctx.user.id, input.content);
        await ctx.cache.invalidate('social:feed');
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to add comment',
        });
      }
    }),
});

// Analytics router
export const analyticsRouter = router({
  getProgress: protectedProcedure
    .input(z.object({
      period: z.enum(['7d', '30d', '90d', '1y']).default('30d'),
      type: z.enum(['calories', 'workouts', 'weight']).default('calories'),
    }))
    .query(async ({ input, ctx }) => {
      try {
        const analytics = await ctx.db.getUserAnalytics(ctx.user.id, input.period);
        return analytics;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch progress analytics',
        });
      }
    }),

  getStats: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        const cached = await ctx.cache.get(`stats:${ctx.user.id}`);
        if (cached) return cached;

        const stats = await ctx.db.getUserStats(ctx.user.id);
        await ctx.cache.set(`stats:${ctx.user.id}`, stats, 300); // 5min cache
        return stats;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch user stats',
        });
      }
    }),
});

// Main app router
export const appRouter = router({
  workouts: workoutRouter,
  goals: goalRouter,
  challenges: challengeRouter,
  social: socialRouter,
  analytics: analyticsRouter,
});

export type AppRouter = typeof appRouter;
