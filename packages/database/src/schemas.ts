import { z } from 'zod';

// Base schemas
export const timestampSchema = z.instanceof(Date);

export const setSchema = z.object({
  reps: z.number().int().min(0).max(1000).optional(),
  weight: z.number().min(0).max(1000).optional(), // Max 1000kg
  duration: z.number().int().min(0).max(3600).optional(), // Max 1 hour
  distance: z.number().min(0).max(100000).optional(), // Max 100km
  calories: z.number().int().min(0).max(10000).optional(), // Max 10k calories
  restTime: z.number().int().min(0).max(600).optional(),
  completed: z.boolean().default(false),
  completedAt: timestampSchema.optional(),
});

export const exerciseSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100),
  category: z.enum(['strength', 'cardio', 'flexibility', 'sports']),
  sets: z.array(setSchema).min(1).max(100),
  notes: z.string().max(200).optional(),
  restTime: z.number().int().min(0).max(600).optional(), // Max 10 minutes
  order: z.number().int().min(0).max(999),
});

export const workoutSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  exercises: z.array(exerciseSchema).min(1).max(50),
  duration: z.number().int().min(0).max(1440), // Max 24 hours
  caloriesBurned: z.number().int().min(0).max(10000),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  tags: z.array(z.string().max(20)).max(10),
  isTemplate: z.boolean().default(false),
  isPublic: z.boolean().default(false),
  category: z.enum(['strength', 'cardio', 'flexibility', 'sports', 'mixed']),
  equipment: z.array(z.string().max(50)).max(20),
  bodyParts: z.array(z.string().max(30)).max(15),
  metadata: z.object({
    averageRating: z.number().min(0).max(5).optional(),
    totalRatings: z.number().int().min(0).default(0),
    timesUsed: z.number().int().min(0).default(0),
    createdFromTemplate: z.string().optional(),
  }).default({}),
  createdAt: timestampSchema,
  completedAt: timestampSchema.optional(),
  updatedAt: timestampSchema,
});

export const milestoneSchema = z.object({
  id: z.string(),
  target: z.number(),
  achieved: z.boolean(),
  achievedAt: timestampSchema.optional(),
  reward: z.string().optional(),
});

export const goalSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(['workout_frequency', 'calorie_burn', 'weight_loss', 'strength_gain', 'distance', 'duration']),
  target: z.number(),
  current: z.number(),
  unit: z.string(),
  period: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
  startDate: timestampSchema,
  endDate: timestampSchema,
  isActive: z.boolean(),
  isCompleted: z.boolean(),
  completedAt: timestampSchema.optional(),
  progress: z.object({
    daily: z.array(z.number()),
    weekly: z.array(z.number()),
    monthly: z.array(z.number()),
    lastUpdated: timestampSchema,
  }),
  milestones: z.array(milestoneSchema),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const leaderboardEntrySchema = z.object({
  userId: z.string(),
  displayName: z.string(),
  score: z.number(),
  rank: z.number().int().min(1),
  lastUpdated: timestampSchema,
  progress: z.number().min(0).max(100), // Percentage of target achieved
});

export const rewardSchema = z.object({
  type: z.enum(['badge', 'points', 'currency', 'unlock']),
  value: z.union([z.string(), z.number()]),
  description: z.string(),
});

export const challengeSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100),
  description: z.string().max(1000),
  type: z.enum(['workout_streak', 'calorie_burn', 'distance', 'custom', 'team_based']),
  target: z.number(),
  participants: z.array(z.string()),
  leaderboard: z.array(leaderboardEntrySchema),
  startDate: timestampSchema,
  endDate: timestampSchema,
  isActive: z.boolean(),
  isPublic: z.boolean(),
  createdBy: z.string(),
  rules: z.object({
    minParticipants: z.number().int().min(1),
    maxParticipants: z.number().int().min(1).optional(),
    entryFee: z.number().min(0).optional(),
    rewards: z.array(rewardSchema),
  }),
  metadata: z.object({
    totalParticipants: z.number().int().min(0),
    averageScore: z.number(),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    category: z.string(),
  }),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const commentSchema: z.ZodType<{
  id: string;
  userId: string;
  content: string;
  likes: string[];
  replies: any[];
  createdAt: Date;
  updatedAt: Date;
}> = z.object({
  id: z.string(),
  userId: z.string(),
  content: z.string().min(1).max(1000),
  likes: z.array(z.string()),
  replies: z.array(z.lazy(() => commentSchema)),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const socialPostSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(['workout_completed', 'goal_achieved', 'milestone', 'custom', 'challenge_update']),
  content: z.string().min(1).max(2000),
  workoutId: z.string().optional(),
  goalId: z.string().optional(),
  challengeId: z.string().optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional(),
  likes: z.array(z.string()),
  comments: z.array(commentSchema),
  shares: z.number().int().min(0),
  privacy: z.enum(['public', 'friends', 'private']),
  tags: z.array(z.string().max(50)).max(20),
  metadata: z.object({
    viewCount: z.number().int().min(0),
    engagementScore: z.number(),
    isPinned: z.boolean(),
    isPromoted: z.boolean(),
  }),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

export const notificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(['workout_reminder', 'goal_update', 'social_activity', 'challenge_invite', 'achievement']),
  title: z.string().min(1).max(100),
  message: z.string().min(1).max(500),
  data: z.record(z.any()).optional(),
  isRead: z.boolean(),
  isActionable: z.boolean(),
  actionUrl: z.string().url().optional(),
  scheduledFor: timestampSchema.optional(),
  sentAt: timestampSchema.optional(),
  createdAt: timestampSchema,
});

export const userSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  displayName: z.string().min(1).max(100),
  photoURL: z.string().url().optional(),
  preferences: z.object({
    units: z.enum(['metric', 'imperial']),
    notifications: z.object({
      workoutReminders: z.boolean(),
      goalUpdates: z.boolean(),
      socialActivity: z.boolean(),
      weeklyReports: z.boolean(),
    }),
    privacy: z.enum(['public', 'friends', 'private']),
    theme: z.enum(['light', 'dark', 'system']),
    language: z.string(),
  }),
  stats: z.object({
    totalWorkouts: z.number().int().min(0),
    totalCaloriesBurned: z.number().int().min(0),
    streakDays: z.number().int().min(0),
    longestStreak: z.number().int().min(0),
    joinDate: timestampSchema,
    lastActiveDate: timestampSchema,
    level: z.number().int().min(1),
    experiencePoints: z.number().int().min(0),
  }),
  subscription: z.object({
    plan: z.enum(['free', 'premium', 'pro']),
    status: z.enum(['active', 'cancelled', 'expired']),
    expiresAt: timestampSchema.optional(),
    stripeCustomerId: z.string().optional(),
  }),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

// Input schemas for creating/updating
export const createWorkoutSchema = workoutSchema.omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
});

export const updateWorkoutSchema = createWorkoutSchema.partial();

export const createGoalSchema = goalSchema.omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  completedAt: true,
  progress: true,
});

export const updateGoalSchema = createGoalSchema.partial();

export const createChallengeSchema = challengeSchema.omit({
  id: true,
  createdBy: true,
  createdAt: true,
  updatedAt: true,
  participants: true,
  leaderboard: true,
  metadata: true,
});

export const updateChallengeSchema = createChallengeSchema.partial();

export const createSocialPostSchema = socialPostSchema.omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  likes: true,
  comments: true,
  shares: true,
  metadata: true,
});

export const updateSocialPostSchema = createSocialPostSchema.partial();

// Type exports
export type Set = z.infer<typeof setSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;
export type Workout = z.infer<typeof workoutSchema>;
export type Milestone = z.infer<typeof milestoneSchema>;
export type Goal = z.infer<typeof goalSchema>;
export type LeaderboardEntry = z.infer<typeof leaderboardEntrySchema>;
export type Reward = z.infer<typeof rewardSchema>;
export type Challenge = z.infer<typeof challengeSchema>;
export type Comment = z.infer<typeof commentSchema>;
export type SocialPost = z.infer<typeof socialPostSchema>;
export type Notification = z.infer<typeof notificationSchema>;
export type User = z.infer<typeof userSchema>;

// Input types
export type CreateWorkout = z.infer<typeof createWorkoutSchema>;
export type UpdateWorkout = z.infer<typeof updateWorkoutSchema>;
export type CreateGoal = z.infer<typeof createGoalSchema>;
export type UpdateGoal = z.infer<typeof updateGoalSchema>;
export type CreateChallenge = z.infer<typeof createChallengeSchema>;
export type UpdateChallenge = z.infer<typeof updateChallengeSchema>;
export type CreateSocialPost = z.infer<typeof createSocialPostSchema>;
export type UpdateSocialPost = z.infer<typeof updateSocialPostSchema>;
