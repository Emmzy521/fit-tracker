# TECHNICAL DESIGN DOCUMENT

## MY BENEFIT
One-sentence pitch: A seamless fitness tracking app that helps users log workouts, monitor progress, and stay motivated through personalized insights and community challenges.

---

## 1. OVERVIEW

**Goal:**  
- Simplify fitness tracking for users of all levels.  
- Deliver real-time performance insights.  
- Promote consistency through gamified challenges.

**Key features:**  
- Firebase authentication for user login.  
- Workout creation (exercises, sets, reps, calories).  
- Daily and weekly goal tracking.  
- Integration with Google Fit and Apple Health.  
- Progress visualization through charts and analytics.  
- Social feed and challenges with friends.  
- Notifications and reminders for workouts and goals.

**Target users & success criteria:**  
- Fitness enthusiasts, beginners, and gym-goers.  
- Success measured by user retention rate, average sessions per week, and goal achievement rates.

---

## 2. TECH STACK (GOLDEN PATH)

**Runtime:** Node.js 20+ (Firebase Gen 2 Cloud Functions)  
**Language:** TypeScript 5.3+ (strict mode with exactOptionalPropertyTypes)  
**Frontend:** React 18+ with Vite 5+ (SWC for fast builds)  
**UI Framework:** shadcn/ui (Radix + Tailwind source-copy model)  
**Styling:** Tailwind CSS 3.4+ with CSS-in-JS for dynamic styles  
**State Management:** TanStack Query v5 + Zustand for client state  
**Forms & Validation:** React Hook Form + Zod resolver + React Hook Form DevTools  
**API Layer:** tRPC v11 (typed RPC with React Query integration)  
**Backend Services:** Firebase Auth · Firestore · Storage · Functions · Analytics  
**Package Manager:** PNPM 8+ workspaces with lockfile v6  
**Build Orchestration:** Turborepo (remote caching + task pipelines)  
**Component Development:** Storybook 8+ with Chromatic for visual testing  
**Testing:** Vitest + Testing Library + MSW for API mocking  
**E2E Testing:** Playwright with trace viewer and video recording  
**Code Quality:** ESLint + TypeScript ESLint + Biome (faster than Prettier)  
**Type Safety:** T3 Env (Zod-validated) + TypeScript strict mode  
**Versioning:** Changesets with automated releases  
**CI/CD:** GitHub Actions with Turborepo cache + Docker containers  
**Monitoring:** Sentry + Firebase Performance + Custom analytics  
**Deployment:** Vercel (frontend) + Firebase Functions (backend) + Cloudflare CDN

---

## 3. MONOREPO LAYOUT (PNPM)

```
fitness-tracker/
├── apps/
│   ├── web/                    # React + Vite frontend
│   │   ├── src/
│   │   │   ├── components/     # Reusable UI components
│   │   │   ├── pages/          # Route components
│   │   │   ├── hooks/          # Custom React hooks
│   │   │   ├── lib/            # Utilities and configs
│   │   │   └── types/          # TypeScript type definitions
│   │   ├── public/
│   │   ├── package.json
│   │   └── vite.config.ts
│   └── functions/              # Firebase Cloud Functions
│       ├── src/
│       │   ├── auth/           # Authentication handlers
│       │   ├── workouts/       # Workout CRUD operations
│       │   ├── analytics/      # Progress analytics
│       │   └── notifications/  # Push notification triggers
│       ├── package.json
│       └── firebase.json
├── packages/
│   ├── ui/                     # Shared UI components (shadcn/ui)
│   │   ├── src/
│   │   │   ├── components/     # Button, Card, Input, etc.
│   │   │   ├── lib/            # Tailwind config, utils
│   │   │   └── styles/         # Global styles
│   │   └── package.json
│   ├── database/               # Firestore schemas and utilities
│   │   ├── src/
│   │   │   ├── schemas/        # Zod validation schemas
│   │   │   ├── types/          # Database type definitions
│   │   │   └── utils/          # Firestore helpers
│   │   └── package.json
│   ├── api/                    # tRPC router definitions
│   │   ├── src/
│   │   │   ├── routers/        # tRPC procedure definitions
│   │   │   ├── middleware/     # Auth, logging, rate limiting
│   │   │   └── utils/          # API utilities
│   │   └── package.json
│   └── config/                 # Shared configuration
│       ├── eslint/             # ESLint configs
│       ├── typescript/         # TSConfig presets
│       └── tailwind/           # Tailwind config
├── tools/
│   ├── storybook/              # Storybook configuration
│   └── playwright/             # E2E test configuration
├── .github/
│   └── workflows/              # GitHub Actions CI/CD
├── package.json                # Root package.json
├── pnpm-workspace.yaml         # PNPM workspace config
├── turbo.json                  # Turborepo configuration
└── README.md
```

---

## 4. ARCHITECTURE DIAGRAM

```mermaid
graph TB
    subgraph "Client Layer"
        A[React Web App] --> B[TanStack Query v5]
        B --> C[tRPC Client v11]
        C --> D[Firebase SDK v10]
        A --> E[Zustand Store]
        A --> F[PWA Service Worker]
    end
    
    subgraph "API Gateway & Load Balancer"
        G[Cloudflare CDN] --> H[Vercel Edge Functions]
        H --> I[tRPC Router]
    end
    
    subgraph "Microservices Architecture"
        I --> J[Auth Service]
        I --> K[Workout Service]
        I --> L[Analytics Service]
        I --> M[Social Service]
        I --> N[Notification Service]
        I --> O[File Upload Service]
    end
    
    subgraph "Firebase Backend"
        J --> P[Firebase Auth]
        K --> Q[Firestore]
        L --> Q
        M --> Q
        N --> R[Firebase Messaging]
        O --> S[Firebase Storage]
    end
    
    subgraph "Real-time & Caching"
        T[Redis Cache] --> K
        T --> L
        U[Firestore Realtime] --> V[WebSocket Connections]
        V --> A
    end
    
    subgraph "External Integrations"
        W[Google Fit API] --> K
        X[Apple Health API] --> K
        Y[Stripe API] --> Z[Payment Service]
        AA[SendGrid API] --> N
    end
    
    subgraph "Monitoring & Observability"
        BB[Sentry Error Tracking] --> A
        CC[Firebase Performance] --> A
        DD[Custom Analytics] --> L
        EE[Logging Service] --> FF[CloudWatch]
    end
    
    subgraph "Data Processing Pipeline"
        GG[Workout Data] --> HH[Analytics Engine]
        HH --> II[ML Models]
        II --> JJ[Personalized Insights]
        JJ --> KK[Recommendation Engine]
    end
    
    D --> G
    Q --> GG
```

---

## 5. DATABASE SCHEMA (FIRESTORE)

### Collections Structure & Indexing Strategy

**users/{userId}**
```typescript
{
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  preferences: {
    units: 'metric' | 'imperial';
    notifications: {
      workoutReminders: boolean;
      goalUpdates: boolean;
      socialActivity: boolean;
      weeklyReports: boolean;
    };
    privacy: 'public' | 'friends' | 'private';
    theme: 'light' | 'dark' | 'system';
    language: string;
  };
  stats: {
    totalWorkouts: number;
    totalCaloriesBurned: number;
    streakDays: number;
    longestStreak: number;
    joinDate: Timestamp;
    lastActiveDate: Timestamp;
    level: number;
    experiencePoints: number;
  };
  subscription: {
    plan: 'free' | 'premium' | 'pro';
    status: 'active' | 'cancelled' | 'expired';
    expiresAt?: Timestamp;
    stripeCustomerId?: string;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Composite Indexes Required:
// - (stats.level, stats.experiencePoints) DESC
// - (subscription.plan, subscription.status) ASC
// - (stats.lastActiveDate) DESC
```

**workouts/{workoutId}**
```typescript
{
  id: string;
  userId: string;
  name: string;
  description?: string;
  exercises: Exercise[];
  duration: number; // minutes
  caloriesBurned: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  isTemplate: boolean;
  isPublic: boolean;
  category: 'strength' | 'cardio' | 'flexibility' | 'sports' | 'mixed';
  equipment: string[]; // Required equipment
  bodyParts: string[]; // Targeted body parts
  metadata: {
    averageRating?: number;
    totalRatings: number;
    timesUsed: number;
    createdFromTemplate?: string;
  };
  createdAt: Timestamp;
  completedAt?: Timestamp;
  updatedAt: Timestamp;
}

interface Exercise {
  id: string;
  name: string;
  category: 'strength' | 'cardio' | 'flexibility' | 'sports';
  sets: Set[];
  notes?: string;
  restTime?: number; // seconds between sets
  order: number; // Exercise order in workout
}

interface Set {
  reps?: number;
  weight?: number; // kg
  duration?: number; // seconds
  distance?: number; // meters
  calories?: number;
  restTime?: number; // seconds
  completed: boolean;
  completedAt?: Timestamp;
}

// Composite Indexes Required:
// - (userId, createdAt) DESC
// - (userId, category, createdAt) DESC
// - (isTemplate, isPublic, averageRating) DESC
// - (tags, createdAt) DESC
// - (difficulty, category, createdAt) DESC
```

**goals/{goalId}**
```typescript
{
  id: string;
  userId: string;
  type: 'workout_frequency' | 'calorie_burn' | 'weight_loss' | 'strength_gain' | 'distance' | 'duration';
  target: number;
  current: number;
  unit: string;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: Timestamp;
  endDate: Timestamp;
  isActive: boolean;
  isCompleted: boolean;
  completedAt?: Timestamp;
  progress: {
    daily: number[];
    weekly: number[];
    monthly: number[];
    lastUpdated: Timestamp;
  };
  milestones: Milestone[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

interface Milestone {
  id: string;
  target: number;
  achieved: boolean;
  achievedAt?: Timestamp;
  reward?: string;
}

// Composite Indexes Required:
// - (userId, isActive, endDate) ASC
// - (userId, type, isActive) ASC
// - (userId, isCompleted, completedAt) DESC
```

**challenges/{challengeId}**
```typescript
{
  id: string;
  name: string;
  description: string;
  type: 'workout_streak' | 'calorie_burn' | 'distance' | 'custom' | 'team_based';
  target: number;
  participants: string[]; // userIds
  leaderboard: LeaderboardEntry[];
  startDate: Timestamp;
  endDate: Timestamp;
  isActive: boolean;
  isPublic: boolean;
  createdBy: string;
  rules: {
    minParticipants: number;
    maxParticipants?: number;
    entryFee?: number; // In app currency
    rewards: Reward[];
  };
  metadata: {
    totalParticipants: number;
    averageScore: number;
    difficulty: 'easy' | 'medium' | 'hard';
    category: string;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

interface LeaderboardEntry {
  userId: string;
  displayName: string;
  score: number;
  rank: number;
  lastUpdated: Timestamp;
  progress: number; // Percentage of target achieved
}

interface Reward {
  type: 'badge' | 'points' | 'currency' | 'unlock';
  value: string | number;
  description: string;
}

// Composite Indexes Required:
// - (isActive, isPublic, startDate) DESC
// - (type, isActive, endDate) ASC
// - (createdBy, createdAt) DESC
```

**social/{postId}**
```typescript
{
  id: string;
  userId: string;
  type: 'workout_completed' | 'goal_achieved' | 'milestone' | 'custom' | 'challenge_update';
  content: string;
  workoutId?: string;
  goalId?: string;
  challengeId?: string;
  mediaUrls?: string[];
  likes: string[]; // userIds
  comments: Comment[];
  shares: number;
  privacy: 'public' | 'friends' | 'private';
  tags: string[];
  metadata: {
    viewCount: number;
    engagementScore: number;
    isPinned: boolean;
    isPromoted: boolean;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

interface Comment {
  id: string;
  userId: string;
  content: string;
  likes: string[]; // userIds
  replies: Comment[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Composite Indexes Required:
// - (privacy, createdAt) DESC
// - (userId, createdAt) DESC
// - (type, createdAt) DESC
// - (tags, createdAt) DESC
```

**notifications/{notificationId}**
```typescript
{
  id: string;
  userId: string;
  type: 'workout_reminder' | 'goal_update' | 'social_activity' | 'challenge_invite' | 'achievement';
  title: string;
  message: string;
  data?: Record<string, any>; // Additional data for deep linking
  isRead: boolean;
  isActionable: boolean;
  actionUrl?: string;
  scheduledFor?: Timestamp; // For scheduled notifications
  sentAt?: Timestamp;
  createdAt: Timestamp;
}

// Composite Indexes Required:
// - (userId, isRead, createdAt) DESC
// - (userId, type, createdAt) DESC
// - (scheduledFor, sentAt) ASC
```

**analytics/{userId}/daily/{date}**
```typescript
{
  userId: string;
  date: string; // YYYY-MM-DD format
  metrics: {
    workoutsCompleted: number;
    totalDuration: number; // minutes
    caloriesBurned: number;
    steps?: number;
    distance?: number; // meters
    activeMinutes: number;
    restTime: number; // minutes
  };
  goals: {
    dailyGoalsMet: number;
    totalDailyGoals: number;
    streakMaintained: boolean;
  };
  social: {
    postsCreated: number;
    likesReceived: number;
    commentsReceived: number;
    challengesParticipated: number;
  };
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Composite Indexes Required:
// - (userId, date) ASC
// - (date, metrics.caloriesBurned) DESC
```

**user_sessions/{sessionId}**
```typescript
{
  id: string;
  userId: string;
  deviceInfo: {
    platform: 'web' | 'ios' | 'android';
    userAgent: string;
    screenResolution: string;
    timezone: string;
  };
  sessionData: {
    startTime: Timestamp;
    endTime?: Timestamp;
    duration?: number; // seconds
    pagesVisited: string[];
    actionsPerformed: string[];
    lastActivity: Timestamp;
  };
  location?: {
    country: string;
    city: string;
    coordinates?: { lat: number; lng: number };
  };
  createdAt: Timestamp;
}

// Composite Indexes Required:
// - (userId, sessionData.startTime) DESC
// - (sessionData.startTime) DESC
```

---

## 6. API DESIGN (tRPC v11 + GraphQL Gateway)

### Router Structure & Error Handling

```typescript
// apps/functions/src/trpc/router.ts
import { createTRPCRouter, publicProcedure, protectedProcedure } from './trpc';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';

export const appRouter = createTRPCRouter({
  auth: authRouter,
  workouts: workoutRouter,
  goals: goalRouter,
  challenges: challengeRouter,
  social: socialRouter,
  analytics: analyticsRouter,
  notifications: notificationRouter,
});

// Enhanced error handling middleware
const errorHandler = (error: unknown) => {
  if (error instanceof TRPCError) {
    throw error;
  }
  
  // Log unexpected errors
  console.error('Unexpected error:', error);
  
  // Return generic error for security
  throw new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Something went wrong',
  });
};

// Example: Enhanced workouts router
export const workoutRouter = createTRPCRouter({
  create: protectedProcedure
    .input(createWorkoutSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        const workout = await ctx.db.collection('workouts').add({
          ...input,
          userId: ctx.user.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        
        // Invalidate related queries
        await ctx.cache.invalidate(`workouts:${ctx.user.id}`);
        
        return { id: workout.id, ...input };
      } catch (error) {
        errorHandler(error);
      }
    }),
    
  getById: protectedProcedure
    .input(z.string().min(1))
    .query(async ({ input, ctx }) => {
      const cached = await ctx.cache.get(`workout:${input}`);
      if (cached) return cached;
      
      const doc = await ctx.db.collection('workouts').doc(input).get();
      if (!doc.exists) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Workout not found',
        });
      }
      
      const workout = { id: doc.id, ...doc.data() };
      await ctx.cache.set(`workout:${input}`, workout, 300); // 5min cache
      
      return workout;
    }),
    
  getUserWorkouts: protectedProcedure
    .input(getUserWorkoutsSchema)
    .query(async ({ input, ctx }) => {
      const cacheKey = `workouts:${ctx.user.id}:${JSON.stringify(input)}`;
      const cached = await ctx.cache.get(cacheKey);
      if (cached) return cached;
      
      let query = ctx.db.collection('workouts')
        .where('userId', '==', ctx.user.id)
        .orderBy('createdAt', 'desc');
        
      // Apply filters
      if (input.category) {
        query = query.where('category', '==', input.category);
      }
      
      if (input.dateRange) {
        query = query
          .where('createdAt', '>=', input.dateRange.start)
          .where('createdAt', '<=', input.dateRange.end);
      }
      
      // Pagination
      if (input.cursor) {
        query = query.startAfter(input.cursor);
      }
      
      query = query.limit(input.limit || 20);
      
      const snapshot = await query.get();
      const workouts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      
      await ctx.cache.set(cacheKey, workouts, 60); // 1min cache
      
      return {
        workouts,
        nextCursor: workouts.length === input.limit ? 
          snapshot.docs[snapshot.docs.length - 1] : null,
      };
    }),
    
  update: protectedProcedure
    .input(updateWorkoutSchema)
    .mutation(async ({ input, ctx }) => {
      const { id, ...updateData } = input;
      
      // Verify ownership
      const doc = await ctx.db.collection('workouts').doc(id).get();
      if (!doc.exists || doc.data()?.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only update your own workouts',
        });
      }
      
      await ctx.db.collection('workouts').doc(id).update({
        ...updateData,
        updatedAt: new Date(),
      });
      
      // Invalidate caches
      await Promise.all([
        ctx.cache.invalidate(`workout:${id}`),
        ctx.cache.invalidate(`workouts:${ctx.user.id}`),
      ]);
      
      return { success: true };
    }),
    
  delete: protectedProcedure
    .input(z.string())
    .mutation(async ({ input, ctx }) => {
      const doc = await ctx.db.collection('workouts').doc(input).get();
      if (!doc.exists || doc.data()?.userId !== ctx.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only delete your own workouts',
        });
      }
      
      await ctx.db.collection('workouts').doc(input).delete();
      
      // Invalidate caches
      await Promise.all([
        ctx.cache.invalidate(`workout:${input}`),
        ctx.cache.invalidate(`workouts:${ctx.user.id}`),
      ]);
      
      return { success: true };
    }),
    
  // Real-time subscription
  subscribe: protectedProcedure
    .input(z.object({ userId: z.string() }))
    .subscription(async function* ({ input, ctx }) {
      const unsubscribe = ctx.db.collection('workouts')
        .where('userId', '==', input.userId)
        .orderBy('createdAt', 'desc')
        .limit(1)
        .onSnapshot((snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added' || change.type === 'modified') {
              this.emit('workout', {
                id: change.doc.id,
                ...change.doc.data(),
              });
            }
          });
        });
        
      try {
        yield* this;
      } finally {
        unsubscribe();
      }
    }),
});
```

### GraphQL Gateway Integration

```typescript
// apps/functions/src/graphql/schema.ts
import { buildSchema } from 'graphql';

export const schema = buildSchema(`
  type Workout {
    id: ID!
    name: String!
    description: String
    duration: Int!
    caloriesBurned: Int!
    difficulty: Difficulty!
    category: Category!
    exercises: [Exercise!]!
    createdAt: String!
    updatedAt: String!
  }
  
  type Exercise {
    id: ID!
    name: String!
    category: Category!
    sets: [Set!]!
    notes: String
  }
  
  type Set {
    reps: Int
    weight: Float
    duration: Int
    distance: Float
    calories: Int
    completed: Boolean!
  }
  
  enum Difficulty {
    BEGINNER
    INTERMEDIATE
    ADVANCED
  }
  
  enum Category {
    STRENGTH
    CARDIO
    FLEXIBILITY
    SPORTS
    MIXED
  }
  
  type Query {
    workout(id: ID!): Workout
    workouts(filter: WorkoutFilter): [Workout!]!
    userStats: UserStats!
  }
  
  type Mutation {
    createWorkout(input: CreateWorkoutInput!): Workout!
    updateWorkout(id: ID!, input: UpdateWorkoutInput!): Workout!
    deleteWorkout(id: ID!): Boolean!
  }
  
  type Subscription {
    workoutUpdates(userId: ID!): Workout!
  }
  
  input WorkoutFilter {
    category: Category
    difficulty: Difficulty
    dateRange: DateRange
    limit: Int
    offset: Int
  }
  
  input DateRange {
    start: String!
    end: String!
  }
  
  input CreateWorkoutInput {
    name: String!
    description: String
    exercises: [CreateExerciseInput!]!
    difficulty: Difficulty!
    category: Category!
  }
  
  input CreateExerciseInput {
    name: String!
    category: Category!
    sets: [CreateSetInput!]!
    notes: String
  }
  
  input CreateSetInput {
    reps: Int
    weight: Float
    duration: Int
    distance: Float
    calories: Int
  }
  
  input UpdateWorkoutInput {
    name: String
    description: String
    exercises: [UpdateExerciseInput!]
    difficulty: Difficulty
    category: Category
  }
  
  input UpdateExerciseInput {
    id: ID!
    name: String
    category: Category
    sets: [UpdateSetInput!]
    notes: String
  }
  
  input UpdateSetInput {
    id: ID
    reps: Int
    weight: Float
    duration: Int
    distance: Float
    calories: Int
    completed: Boolean
  }
`);

// GraphQL resolvers that delegate to tRPC
export const resolvers = {
  Query: {
    workout: async (parent, { id }, context) => {
      return await context.trpc.workouts.getById.query(id);
    },
    workouts: async (parent, { filter }, context) => {
      return await context.trpc.workouts.getUserWorkouts.query(filter);
    },
  },
  Mutation: {
    createWorkout: async (parent, { input }, context) => {
      return await context.trpc.workouts.create.mutate(input);
    },
    updateWorkout: async (parent, { id, input }, context) => {
      return await context.trpc.workouts.update.mutate({ id, ...input });
    },
    deleteWorkout: async (parent, { id }, context) => {
      return await context.trpc.workouts.delete.mutate(id);
    },
  },
  Subscription: {
    workoutUpdates: {
      subscribe: async function* (parent, { userId }, context) {
        const subscription = context.trpc.workouts.subscribe.subscribe({ userId });
        for await (const workout of subscription) {
          yield { workoutUpdates: workout };
        }
      },
    },
  },
};
```

### Key Procedures

**Authentication**
- `auth.login` - Email/password login
- `auth.register` - User registration
- `auth.logout` - Sign out user
- `auth.getProfile` - Get current user profile

**Workouts**
- `workouts.create` - Create new workout
- `workouts.getById` - Get workout details
- `workouts.getUserWorkouts` - List user's workouts
- `workouts.update` - Update workout
- `workouts.delete` - Delete workout
- `workouts.getTemplates` - Get workout templates

**Goals**
- `goals.create` - Set new goal
- `goals.getUserGoals` - Get user's active goals
- `goals.updateProgress` - Update goal progress
- `goals.complete` - Mark goal as completed

**Analytics**
- `analytics.getProgress` - Get progress charts data
- `analytics.getStats` - Get user statistics
- `analytics.getTrends` - Get performance trends

---

## 7. COMPONENT ARCHITECTURE

### UI Component Hierarchy

```
App
├── Layout
│   ├── Header
│   │   ├── Logo
│   │   ├── Navigation
│   │   └── UserMenu
│   ├── Sidebar
│   │   ├── NavItem[]
│   │   └── QuickStats
│   └── Main
├── Pages
│   ├── Dashboard
│   │   ├── StatsCards
│   │   ├── RecentWorkouts
│   │   ├── ProgressChart
│   │   └── QuickActions
│   ├── Workouts
│   │   ├── WorkoutList
│   │   ├── WorkoutCard
│   │   ├── WorkoutForm
│   │   └── ExerciseSelector
│   ├── Goals
│   │   ├── GoalList
│   │   ├── GoalCard
│   │   ├── GoalForm
│   │   └── ProgressTracker
│   └── Social
│       ├── Feed
│       ├── PostCard
│       ├── PostForm
│       └── ChallengeList
└── Modals
    ├── WorkoutModal
    ├── GoalModal
    └── SettingsModal
```

### Key Components

**WorkoutForm**
```typescript
interface WorkoutFormProps {
  workout?: Workout;
  onSave: (workout: Workout) => void;
  onCancel: () => void;
}

const WorkoutForm: React.FC<WorkoutFormProps> = ({ workout, onSave, onCancel }) => {
  const form = useForm<WorkoutFormData>({
    resolver: zodResolver(workoutFormSchema),
    defaultValues: workout || defaultWorkoutValues,
  });
  
  // Implementation
};
```

**ProgressChart**
```typescript
interface ProgressChartProps {
  data: ChartData[];
  type: 'calories' | 'workouts' | 'weight';
  period: '7d' | '30d' | '90d' | '1y';
}

const ProgressChart: React.FC<ProgressChartProps> = ({ data, type, period }) => {
  // Implementation using Chart.js or Recharts
};
```

---

## 8. STATE MANAGEMENT

### TanStack Query Configuration

```typescript
// apps/web/src/lib/query-client.ts
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 3,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Query keys
export const queryKeys = {
  workouts: {
    all: ['workouts'] as const,
    lists: () => [...queryKeys.workouts.all, 'list'] as const,
    list: (filters: WorkoutFilters) => [...queryKeys.workouts.lists(), filters] as const,
    details: () => [...queryKeys.workouts.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.workouts.details(), id] as const,
  },
  goals: {
    all: ['goals'] as const,
    lists: () => [...queryKeys.goals.all, 'list'] as const,
    list: (filters: GoalFilters) => [...queryKeys.goals.lists(), filters] as const,
  },
} as const;
```

### Custom Hooks

```typescript
// apps/web/src/hooks/useWorkouts.ts
export const useWorkouts = (filters?: WorkoutFilters) => {
  return useQuery({
    queryKey: queryKeys.workouts.list(filters || {}),
    queryFn: () => trpc.workouts.getUserWorkouts.query(filters),
  });
};

export const useCreateWorkout = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateWorkoutInput) => 
      trpc.workouts.create.mutate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts.all });
    },
  });
};
```

---

## 9. SECURITY CONSIDERATIONS (OWASP Top 10 Compliance)

### Authentication & Authorization (A01, A07)

**Multi-Factor Authentication (MFA)**
```typescript
// apps/functions/src/auth/mfa.ts
import { getAuth } from 'firebase-admin/auth';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

export class MFAService {
  async enableMFA(userId: string) {
    const secret = speakeasy.generateSecret({
      name: 'Fitness Tracker',
      issuer: 'FitnessApp',
    });
    
    // Store secret in user document
    await db.collection('users').doc(userId).update({
      mfaSecret: secret.base32,
      mfaEnabled: false, // Will be enabled after verification
    });
    
    // Generate QR code for authenticator app
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);
    
    return { secret: secret.base32, qrCodeUrl };
  }
  
  async verifyMFA(userId: string, token: string): Promise<boolean> {
    const userDoc = await db.collection('users').doc(userId).get();
    const user = userDoc.data();
    
    if (!user?.mfaSecret) return false;
    
    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token,
      window: 2, // Allow 2 time steps tolerance
    });
    
    if (verified) {
      await db.collection('users').doc(userId).update({
        mfaEnabled: true,
        mfaVerifiedAt: new Date(),
      });
    }
    
    return verified;
  }
}
```

**Enhanced Authorization Rules**
```typescript
// Firestore Security Rules v2 with OWASP compliance
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    function isFriend(userId) {
      return isAuthenticated() && 
        request.auth.uid in get(/databases/$(database)/documents/users/$(userId)).data.friends;
    }
    
    function isValidUser() {
      return isAuthenticated() && 
        request.auth.token.email_verified == true &&
        request.auth.token.firebase.sign_in_provider != 'anonymous';
    }
    
    // Rate limiting check
    function isWithinRateLimit() {
      return request.time > resource.data.lastRequest + duration.value(1, 's');
    }
    
    // Users collection with enhanced security
    match /users/{userId} {
      allow read: if isOwner(userId) || isFriend(userId);
      allow write: if isOwner(userId) && isValidUser();
      allow create: if isValidUser() && request.auth.uid == userId;
    }
    
    // Workouts with privacy controls
    match /workouts/{workoutId} {
      allow read: if isOwner(resource.data.userId) || 
        (resource.data.isPublic == true && isValidUser());
      allow write: if isOwner(resource.data.userId) && isValidUser();
      allow create: if isValidUser() && request.auth.uid == request.resource.data.userId;
    }
    
    // Social posts with privacy and content moderation
    match /social/{postId} {
      allow read: if isValidUser() && 
        (resource.data.privacy == 'public' || 
         isOwner(resource.data.userId) ||
         (resource.data.privacy == 'friends' && isFriend(resource.data.userId)));
      allow write: if isOwner(resource.data.userId) && isValidUser() &&
        request.resource.data.content.size() <= 2000; // Content length limit
      allow create: if isValidUser() && request.auth.uid == request.resource.data.userId;
    }
    
    // Analytics data - read-only for users
    match /analytics/{userId}/{document=**} {
      allow read: if isOwner(userId);
      allow write: if false; // Only server-side writes allowed
    }
  }
}
```

### Input Validation & Sanitization (A03, A05)

**Enhanced Zod Schemas with Security**
```typescript
// packages/database/src/schemas/secure.ts
import { z } from 'zod';
import DOMPurify from 'isomorphic-dompurify';

// Custom sanitization transformer
const sanitizeString = (str: string) => DOMPurify.sanitize(str.trim());

export const createWorkoutSchema = z.object({
  name: z.string()
    .min(1, 'Workout name is required')
    .max(100, 'Workout name too long')
    .transform(sanitizeString)
    .refine(val => !/<script|javascript:|data:/i.test(val), 'Invalid characters detected'),
  description: z.string()
    .max(500, 'Description too long')
    .optional()
    .transform(val => val ? sanitizeString(val) : val),
  exercises: z.array(exerciseSchema)
    .min(1, 'At least one exercise required')
    .max(50, 'Too many exercises'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  tags: z.array(z.string().max(20).transform(sanitizeString))
    .max(10, 'Too many tags')
    .refine(tags => tags.every(tag => /^[a-zA-Z0-9\s-]+$/.test(tag)), 'Invalid tag format'),
  isTemplate: z.boolean().default(false),
  category: z.enum(['strength', 'cardio', 'flexibility', 'sports', 'mixed']),
  equipment: z.array(z.string().max(50).transform(sanitizeString)).max(20),
  bodyParts: z.array(z.string().max(30).transform(sanitizeString)).max(15),
});

export const exerciseSchema = z.object({
  name: z.string()
    .min(1, 'Exercise name required')
    .max(100, 'Exercise name too long')
    .transform(sanitizeString),
  category: z.enum(['strength', 'cardio', 'flexibility', 'sports']),
  sets: z.array(setSchema)
    .min(1, 'At least one set required')
    .max(100, 'Too many sets'),
  notes: z.string()
    .max(200, 'Notes too long')
    .optional()
    .transform(val => val ? sanitizeString(val) : val),
  restTime: z.number().min(0).max(600).optional(), // Max 10 minutes
  order: z.number().int().min(0).max(999),
});

export const setSchema = z.object({
  reps: z.number().int().min(0).max(1000).optional(),
  weight: z.number().min(0).max(1000).optional(), // Max 1000kg
  duration: z.number().int().min(0).max(3600).optional(), // Max 1 hour
  distance: z.number().min(0).max(100000).optional(), // Max 100km
  calories: z.number().int().min(0).max(10000).optional(), // Max 10k calories
  restTime: z.number().int().min(0).max(600).optional(),
  completed: z.boolean().default(false),
});
```

### Data Protection & Privacy (A02, GDPR Compliance)

**Data Encryption & Privacy Controls**
```typescript
// apps/functions/src/security/encryption.ts
import crypto from 'crypto';
import { FieldValue } from 'firebase-admin/firestore';

export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32;
  
  private getKey(): Buffer {
    return crypto.scryptSync(process.env.ENCRYPTION_KEY!, 'salt', this.keyLength);
  }
  
  encrypt(text: string): { encrypted: string; iv: string; tag: string } {
    const key = this.getKey();
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(this.algorithm, key);
    cipher.setAAD(Buffer.from('fitness-tracker', 'utf8'));
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const tag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex'),
    };
  }
  
  decrypt(encryptedData: { encrypted: string; iv: string; tag: string }): string {
    const key = this.getKey();
    const iv = Buffer.from(encryptedData.iv, 'hex');
    const tag = Buffer.from(encryptedData.tag, 'hex');
    
    const decipher = crypto.createDecipher(this.algorithm, key);
    decipher.setAAD(Buffer.from('fitness-tracker', 'utf8'));
    decipher.setAuthTag(tag);
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }
}

// GDPR Compliance Service
export class GDPRService {
  async exportUserData(userId: string): Promise<UserDataExport> {
    const userData = await this.collectUserData(userId);
    return {
      personalData: userData,
      exportDate: new Date(),
      format: 'json',
    };
  }
  
  async deleteUserData(userId: string): Promise<void> {
    const batch = db.batch();
    
    // Delete all user-related documents
    const collections = ['workouts', 'goals', 'social', 'analytics', 'notifications'];
    
    for (const collection of collections) {
      const snapshot = await db.collection(collection)
        .where('userId', '==', userId)
        .get();
        
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
    }
    
    // Delete user document
    batch.delete(db.collection('users').doc(userId));
    
    await batch.commit();
    
    // Delete from Firebase Auth
    await getAuth().deleteUser(userId);
  }
  
  async anonymizeUserData(userId: string): Promise<void> {
    const batch = db.batch();
    
    // Replace personal data with anonymized versions
    const userRef = db.collection('users').doc(userId);
    batch.update(userRef, {
      displayName: 'Deleted User',
      email: `deleted_${userId}@example.com`,
      photoURL: null,
      preferences: FieldValue.delete(),
      updatedAt: new Date(),
    });
    
    await batch.commit();
  }
}
```

### Security Headers & CORS (A05)

**Security Middleware**
```typescript
// apps/functions/src/middleware/security.ts
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

export const securityMiddleware = [
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'", "https://api.firebase.com"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  }),
  
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP',
    standardHeaders: true,
    legacyHeaders: false,
  }),
  
  // CORS configuration
  cors({
    origin: process.env.NODE_ENV === 'production' 
      ? ['https://fitness-tracker.app', 'https://www.fitness-tracker.app']
      : ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  }),
];
```

### Key Procedures & Rate Limiting

**Authentication**
- `auth.login` - Email/password login with rate limiting
- `auth.register` - User registration with email verification
- `auth.logout` - Sign out user and invalidate sessions
- `auth.getProfile` - Get current user profile with caching
- `auth.updateProfile` - Update user profile with validation
- `auth.changePassword` - Secure password change with current password verification
- `auth.forgotPassword` - Password reset with email verification
- `auth.refreshToken` - Refresh JWT tokens

**Workouts**
- `workouts.create` - Create new workout with validation
- `workouts.getById` - Get workout details with caching
- `workouts.getUserWorkouts` - List user's workouts with pagination
- `workouts.update` - Update workout with ownership verification
- `workouts.delete` - Delete workout with cascade cleanup
- `workouts.getTemplates` - Get public workout templates
- `workouts.createTemplate` - Create workout template
- `workouts.subscribe` - Real-time workout updates
- `workouts.duplicate` - Duplicate existing workout
- `workouts.share` - Share workout with other users

**Goals**
- `goals.create` - Set new goal with validation
- `goals.getUserGoals` - Get user's active goals
- `goals.updateProgress` - Update goal progress with analytics
- `goals.complete` - Mark goal as completed
- `goals.archive` - Archive completed goals
- `goals.getHistory` - Get goal completion history
- `goals.getRecommendations` - Get personalized goal suggestions

**Analytics**
- `analytics.getProgress` - Get progress charts data
- `analytics.getStats` - Get user statistics
- `analytics.getTrends` - Get performance trends
- `analytics.getInsights` - Get AI-powered insights
- `analytics.exportData` - Export user data (GDPR compliance)

**Rate Limiting Strategy**
```typescript
// apps/functions/src/middleware/rateLimit.ts
import { Redis } from 'ioredis';
import { TRPCError } from '@trpc/server';

const redis = new Redis(process.env.REDIS_URL);

export const rateLimit = (maxRequests: number, windowMs: number) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.auth?.uid || req.ip;
    const key = `rate_limit:${userId}:${req.path}`;
    
    const current = await redis.get(key);
    const count = current ? parseInt(current) : 0;
    
    if (count >= maxRequests) {
      throw new TRPCError({
        code: 'TOO_MANY_REQUESTS',
        message: `Rate limit exceeded. Try again in ${Math.ceil(windowMs / 1000)} seconds.`,
      });
    }
    
    await redis.multi()
      .incr(key)
      .expire(key, Math.ceil(windowMs / 1000))
      .exec();
      
    next();
  };
};

// Usage in procedures
export const workoutRouter = createTRPCRouter({
  create: protectedProcedure
    .use(rateLimit(10, 60000)) // 10 requests per minute
    .input(createWorkoutSchema)
    .mutation(async ({ input, ctx }) => {
      // Implementation
    }),
});
```

---

## 10. PERFORMANCE OPTIMIZATION

### Frontend Optimizations

**Code Splitting**
```typescript
// apps/web/src/App.tsx
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Workouts = lazy(() => import('./pages/Workouts'));
const Goals = lazy(() => import('./pages/Goals'));
const Social = lazy(() => import('./pages/Social'));

const App = () => {
  return (
    <Router>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/workouts" element={<Workouts />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/social" element={<Social />} />
        </Routes>
      </Suspense>
    </Router>
  );
};
```

**Image Optimization**
```typescript
// packages/ui/src/components/OptimizedImage.tsx
interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({ 
  src, alt, width, height, className 
}) => {
  const [imageSrc, setImageSrc] = useState<string>('');
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Implement progressive loading and WebP conversion
    loadOptimizedImage(src, width, height).then(setImageSrc);
  }, [src, width, height]);
  
  return (
    <div className={cn('relative', className)}>
      {loading && <Skeleton className="w-full h-full" />}
      <img
        src={imageSrc}
        alt={alt}
        width={width}
        height={height}
        onLoad={() => setLoading(false)}
        className={cn('transition-opacity', loading ? 'opacity-0' : 'opacity-100')}
      />
    </div>
  );
};
```

### Backend Optimizations

**Firestore Query Optimization**
```typescript
// apps/functions/src/utils/firestore.ts
export const getOptimizedWorkouts = async (
  userId: string,
  filters: WorkoutFilters
) => {
  let query = db.collection('workouts')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc');
    
  // Apply filters with composite indexes
  if (filters.category) {
    query = query.where('exercises', 'array-contains-any', [filters.category]);
  }
  
  if (filters.dateRange) {
    query = query
      .where('createdAt', '>=', filters.dateRange.start)
      .where('createdAt', '<=', filters.dateRange.end);
  }
  
  // Limit results and implement pagination
  query = query.limit(filters.limit || 20);
  
  if (filters.cursor) {
    query = query.startAfter(filters.cursor);
  }
  
  return query.get();
};
```

**Caching Strategy**
```typescript
// apps/functions/src/middleware/cache.ts
export const cacheMiddleware = (ttl: number = 300) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const cacheKey = `cache:${req.path}:${JSON.stringify(req.query)}`;
    const cached = await redis.get(cacheKey);
    
    if (cached) {
      return res.json(JSON.parse(cached));
    }
    
    const originalSend = res.json;
    res.json = function(data: any) {
      redis.setex(cacheKey, ttl, JSON.stringify(data));
      return originalSend.call(this, data);
    };
    
    next();
  };
};
```

---

## 11. TESTING STRATEGY

### Unit Testing (Vitest)

```typescript
// apps/web/src/components/__tests__/WorkoutCard.test.tsx
import { render, screen } from '@testing-library/react';
import { WorkoutCard } from '../WorkoutCard';

describe('WorkoutCard', () => {
  const mockWorkout = {
    id: '1',
    name: 'Morning Run',
    duration: 30,
    caloriesBurned: 300,
    createdAt: new Date('2024-01-01'),
  };

  it('renders workout information correctly', () => {
    render(<WorkoutCard workout={mockWorkout} />);
    
    expect(screen.getByText('Morning Run')).toBeInTheDocument();
    expect(screen.getByText('30 min')).toBeInTheDocument();
    expect(screen.getByText('300 cal')).toBeInTheDocument();
  });

  it('handles click events', () => {
    const onEdit = vi.fn();
    render(<WorkoutCard workout={mockWorkout} onEdit={onEdit} />);
    
    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(onEdit).toHaveBeenCalledWith(mockWorkout.id);
  });
});
```

### Integration Testing

```typescript
// apps/web/src/pages/__tests__/Workouts.test.tsx
import { renderWithProviders } from '../../test-utils';
import { Workouts } from '../Workouts';

describe('Workouts Page', () => {
  it('loads and displays workouts', async () => {
    const mockWorkouts = [
      { id: '1', name: 'Workout 1', duration: 30 },
      { id: '2', name: 'Workout 2', duration: 45 },
    ];

    server.use(
      rest.get('/api/trpc/workouts.getUserWorkouts', (req, res, ctx) => {
        return res(ctx.json({ result: { data: mockWorkouts } }));
      })
    );

    renderWithProviders(<Workouts />);
    
    await waitFor(() => {
      expect(screen.getByText('Workout 1')).toBeInTheDocument();
      expect(screen.getByText('Workout 2')).toBeInTheDocument();
    });
  });
});
```

### E2E Testing (Playwright)

```typescript
// tests/e2e/workout-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Workout Flow', () => {
  test('user can create a new workout', async ({ page }) => {
    await page.goto('/workouts');
    
    // Click create workout button
    await page.click('[data-testid="create-workout-btn"]');
    
    // Fill workout form
    await page.fill('[data-testid="workout-name"]', 'Test Workout');
    await page.selectOption('[data-testid="difficulty"]', 'intermediate');
    
    // Add exercise
    await page.click('[data-testid="add-exercise"]');
    await page.fill('[data-testid="exercise-name"]', 'Push-ups');
    await page.fill('[data-testid="sets"]', '3');
    await page.fill('[data-testid="reps"]', '10');
    
    // Save workout
    await page.click('[data-testid="save-workout"]');
    
    // Verify workout was created
    await expect(page.locator('[data-testid="workout-list"]')).toContainText('Test Workout');
  });
});
```

---

## 12. DEPLOYMENT & CI/CD

### GitHub Actions Pipeline

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      
      - name: Run linting
        run: pnpm lint
      
      - name: Run type checking
        run: pnpm type-check
      
      - name: Run unit tests
        run: pnpm test
      
      - name: Run E2E tests
        run: pnpm test:e2e

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      
      - name: Build applications
        run: pnpm build
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: build-artifacts
          path: apps/*/dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      
      - name: Deploy to Firebase
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: fitness-tracker-prod
```

### Environment Configuration

```typescript
// packages/config/src/env.ts
import { createEnv } from '@t3-oss/env-core';
import { z } from 'zod';

export const env = createEnv({
  server: {
    FIREBASE_PROJECT_ID: z.string(),
    FIREBASE_PRIVATE_KEY: z.string(),
    FIREBASE_CLIENT_EMAIL: z.string(),
    DATABASE_URL: z.string().url(),
    REDIS_URL: z.string().url(),
  },
  client: {
    NEXT_PUBLIC_FIREBASE_API_KEY: z.string(),
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string(),
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string(),
  },
  runtimeEnv: {
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
    FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY,
    FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL,
    DATABASE_URL: process.env.DATABASE_URL,
    REDIS_URL: process.env.REDIS_URL,
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  },
});
```

---

## 13. MONITORING & ANALYTICS

### Application Monitoring

**Error Tracking**
```typescript
// apps/web/src/lib/monitoring.ts
import { init, captureException } from '@sentry/react';

init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});

export const logError = (error: Error, context?: Record<string, any>) => {
  captureException(error, { extra: context });
};
```

**Performance Monitoring**
```typescript
// apps/web/src/lib/analytics.ts
import { getAnalytics, logEvent } from 'firebase/analytics';

const analytics = getAnalytics();

export const trackEvent = (eventName: string, parameters?: Record<string, any>) => {
  logEvent(analytics, eventName, parameters);
};

// Usage examples
trackEvent('workout_completed', {
  workout_id: workoutId,
  duration: duration,
  calories_burned: calories,
});

trackEvent('goal_achieved', {
  goal_type: goalType,
  target_value: targetValue,
});
```

### Business Metrics

**Key Performance Indicators**
- Daily Active Users (DAU)
- Weekly Active Users (WAU)
- Monthly Active Users (MAU)
- User Retention Rate (Day 1, 7, 30)
- Average Session Duration
- Workout Completion Rate
- Goal Achievement Rate
- Social Engagement Rate

**Custom Analytics Events**
```typescript
// apps/web/src/hooks/useAnalytics.ts
export const useAnalytics = () => {
  const trackWorkoutStart = (workoutId: string) => {
    trackEvent('workout_started', { workout_id: workoutId });
  };
  
  const trackWorkoutComplete = (workoutId: string, duration: number) => {
    trackEvent('workout_completed', { 
      workout_id: workoutId, 
      duration: duration 
    });
  };
  
  const trackGoalSet = (goalType: string, target: number) => {
    trackEvent('goal_set', { 
      goal_type: goalType, 
      target_value: target 
    });
  };
  
  return {
    trackWorkoutStart,
    trackWorkoutComplete,
    trackGoalSet,
  };
};
```

---

## 14. SCALABILITY CONSIDERATIONS

### Database Scaling

**Firestore Optimization**
- Implement proper indexing for complex queries
- Use subcollections for large datasets (e.g., workout history)
- Implement pagination for all list queries
- Use batch operations for bulk data operations

**Caching Strategy**
```typescript
// apps/functions/src/utils/cache.ts
export class CacheManager {
  private redis: Redis;
  
  constructor() {
    this.redis = new Redis(process.env.REDIS_URL);
  }
  
  async get<T>(key: string): Promise<T | null> {
    const value = await this.redis.get(key);
    return value ? JSON.parse(value) : null;
  }
  
  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    await this.redis.setex(key, ttl, JSON.stringify(value));
  }
  
  async invalidate(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }
}
```

### Performance Optimization

**Image Optimization**
- Implement WebP format conversion
- Use responsive images with multiple sizes
- Implement lazy loading for images
- Use CDN for static assets

**Bundle Optimization**
```typescript
// apps/web/vite.config.ts
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          charts: ['recharts', 'chart.js'],
        },
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'firebase/app'],
  },
});
```

---

## 15. FUTURE ENHANCEMENTS

### Phase 2 Features

**Advanced Analytics**
- Machine learning-based workout recommendations
- Predictive analytics for goal achievement
- Personalized nutrition tracking integration
- Advanced body composition tracking

**Social Features**
- Live workout sessions with friends
- Virtual personal trainer integration
- Community challenges and competitions
- Social media integration for sharing achievements

**Integration Expansions**
- Apple Watch and Android Wear support
- Integration with popular fitness equipment
- Nutrition tracking with barcode scanning
- Sleep tracking integration

### Technical Improvements

**Performance Enhancements**
- Implement GraphQL for more efficient data fetching
- Add service worker for offline functionality
- Implement progressive web app features
- Add real-time collaboration features

**Security Enhancements**
- Implement end-to-end encryption for sensitive data
- Add biometric authentication
- Implement advanced fraud detection
- Add compliance with health data regulations (HIPAA, GDPR)

---

## 16. RISK ASSESSMENT

### Technical Risks

**High Priority**
- Firebase service outages affecting user experience
- Data loss due to improper backup strategies
- Security vulnerabilities in authentication system
- Performance degradation under high load

**Mitigation Strategies**
- Implement multi-region Firebase deployment
- Set up automated daily backups
- Regular security audits and penetration testing
- Load testing and performance monitoring

### Business Risks

**Medium Priority**
- User adoption slower than expected
- Competition from established fitness apps
- Privacy concerns from users
- Integration challenges with third-party services

**Mitigation Strategies**
- Focus on unique value propositions
- Implement strong privacy controls
- Build robust API integrations with fallbacks
- Continuous user feedback and iteration

---

## 17. SUCCESS METRICS

### Technical Metrics

**Performance**
- Page load time < 2 seconds
- API response time < 500ms
- 99.9% uptime
- Error rate < 0.1%

**Quality**
- Test coverage > 80%
- Zero critical security vulnerabilities
- Code review coverage 100%
- Automated deployment success rate > 95%

### Business Metrics

**User Engagement**
- Daily Active Users: Target 10,000+ within 6 months
- Average session duration: Target 15+ minutes
- User retention rate: Target 40% Day 7, 20% Day 30
- Workout completion rate: Target 85%

**Growth**
- Monthly user growth rate: Target 20%
- User acquisition cost: Target < $5
- Lifetime value to acquisition cost ratio: Target > 3:1
- Net Promoter Score: Target > 50

---

## 18. CONCLUSION

This Technical Design Document outlines a comprehensive approach to building a modern, scalable fitness tracking application using TypeScript, React, and Firebase. The architecture emphasizes type safety, performance, and user experience while maintaining flexibility for future enhancements.

The monorepo structure with PNPM workspaces and Turborepo provides efficient development workflows, while the tRPC + TanStack Query combination ensures type-safe API communication. The Firebase backend offers rapid development with built-in scalability, security, and real-time capabilities.

Key success factors include:
- Strong type safety throughout the stack
- Comprehensive testing strategy
- Performance optimization from day one
- Security-first approach to user data
- Scalable architecture supporting future growth

The implementation timeline estimates 12-16 weeks for MVP delivery, with continuous iteration based on user feedback and analytics data.