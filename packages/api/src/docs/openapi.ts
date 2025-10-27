import { z } from 'zod';
import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';

// OpenAPI Registry for documenting tRPC procedures
export const openApiRegistry = new OpenAPIRegistry();

// Base schemas for common responses
const ErrorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.any().optional(),
  }),
});

const SuccessResponseSchema = z.object({
  success: z.boolean(),
  data: z.any(),
  message: z.string().optional(),
});

// Authentication schemas
const LoginRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const RegisterRequestSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  displayName: z.string().min(2, 'Display name must be at least 2 characters'),
});

const UserProfileSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  displayName: z.string(),
  photoURL: z.string().optional(),
  emailVerified: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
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
    totalWorkouts: z.number(),
    totalCaloriesBurned: z.number(),
    streakDays: z.number(),
    longestStreak: z.number(),
    joinDate: z.string(),
    lastActiveDate: z.string(),
    level: z.number(),
    experiencePoints: z.number(),
  }),
  subscription: z.object({
    plan: z.enum(['free', 'premium', 'pro']),
    status: z.enum(['active', 'cancelled', 'expired']),
    expiresAt: z.string().optional(),
  }),
});

// Workout schemas
const ExerciseSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(['strength', 'cardio', 'flexibility', 'sports']),
  sets: z.array(z.object({
    reps: z.number().optional(),
    weight: z.number().optional(),
    duration: z.number().optional(),
    distance: z.number().optional(),
    calories: z.number().optional(),
    restTime: z.number().optional(),
    completed: z.boolean(),
    completedAt: z.string().optional(),
  })),
  notes: z.string().optional(),
  restTime: z.number().optional(),
  order: z.number(),
});

const WorkoutSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  description: z.string().optional(),
  exercises: z.array(ExerciseSchema),
  duration: z.number(),
  caloriesBurned: z.number(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  tags: z.array(z.string()),
  isTemplate: z.boolean(),
  isPublic: z.boolean(),
  category: z.enum(['strength', 'cardio', 'flexibility', 'sports', 'mixed']),
  equipment: z.array(z.string()),
  bodyParts: z.array(z.string()),
  metadata: z.object({
    averageRating: z.number().optional(),
    totalRatings: z.number(),
    timesUsed: z.number(),
    createdFromTemplate: z.string().optional(),
  }),
  createdAt: z.string(),
  completedAt: z.string().optional(),
  updatedAt: z.string(),
});

const CreateWorkoutRequestSchema = z.object({
  name: z.string().min(1, 'Workout name is required'),
  description: z.string().optional(),
  exercises: z.array(ExerciseSchema).min(1, 'At least one exercise is required'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
  tags: z.array(z.string()).default([]),
  isTemplate: z.boolean().default(true),
  isPublic: z.boolean().default(false),
  category: z.enum(['strength', 'cardio', 'flexibility', 'sports', 'mixed']),
  equipment: z.array(z.string()).default([]),
  bodyParts: z.array(z.string()).default([]),
});

// Register API endpoints
openApiRegistry.registerPath({
  method: 'post',
  path: '/api/auth/login',
  tags: ['Authentication'],
  summary: 'User Login',
  description: 'Authenticate user with email and password',
  request: {
    body: {
      content: {
        'application/json': {
          schema: LoginRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Login successful',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            data: UserProfileSchema,
            message: z.string(),
          }),
        },
      },
    },
    400: {
      description: 'Invalid credentials',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
    401: {
      description: 'Authentication failed',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

openApiRegistry.registerPath({
  method: 'post',
  path: '/api/auth/register',
  tags: ['Authentication'],
  summary: 'User Registration',
  description: 'Create a new user account',
  request: {
    body: {
      content: {
        'application/json': {
          schema: RegisterRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Registration successful',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            data: UserProfileSchema,
            message: z.string(),
          }),
        },
      },
    },
    400: {
      description: 'Invalid input data',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
    409: {
      description: 'User already exists',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

openApiRegistry.registerPath({
  method: 'get',
  path: '/api/auth/profile',
  tags: ['Authentication'],
  summary: 'Get User Profile',
  description: 'Retrieve current user profile information',
  security: [{ bearerAuth: [] }],
  responses: {
    200: {
      description: 'Profile retrieved successfully',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            data: UserProfileSchema,
          }),
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

openApiRegistry.registerPath({
  method: 'post',
  path: '/api/workouts',
  tags: ['Workouts'],
  summary: 'Create Workout',
  description: 'Create a new workout template',
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateWorkoutRequestSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Workout created successfully',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            data: z.object({
              id: z.string(),
              message: z.string(),
            }),
          }),
        },
      },
    },
    400: {
      description: 'Invalid workout data',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

openApiRegistry.registerPath({
  method: 'get',
  path: '/api/workouts',
  tags: ['Workouts'],
  summary: 'Get User Workouts',
  description: 'Retrieve all workouts for the authenticated user',
  security: [{ bearerAuth: [] }],
  parameters: [
    {
      name: 'limit',
      in: 'query',
      description: 'Number of workouts to return',
      schema: z.number().min(1).max(100).default(20),
    },
    {
      name: 'offset',
      in: 'query',
      description: 'Number of workouts to skip',
      schema: z.number().min(0).default(0),
    },
    {
      name: 'category',
      in: 'query',
      description: 'Filter by workout category',
      schema: z.enum(['strength', 'cardio', 'flexibility', 'sports', 'mixed']).optional(),
    },
  ],
  responses: {
    200: {
      description: 'Workouts retrieved successfully',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            data: z.object({
              workouts: z.array(WorkoutSchema),
              total: z.number(),
              hasMore: z.boolean(),
            }),
          }),
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

openApiRegistry.registerPath({
  method: 'get',
  path: '/api/workouts/{id}',
  tags: ['Workouts'],
  summary: 'Get Workout by ID',
  description: 'Retrieve a specific workout by ID',
  security: [{ bearerAuth: [] }],
  parameters: [
    {
      name: 'id',
      in: 'path',
      description: 'Workout ID',
      schema: z.string(),
    },
  ],
  responses: {
    200: {
      description: 'Workout retrieved successfully',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            data: WorkoutSchema,
          }),
        },
      },
    },
    404: {
      description: 'Workout not found',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

openApiRegistry.registerPath({
  method: 'put',
  path: '/api/workouts/{id}',
  tags: ['Workouts'],
  summary: 'Update Workout',
  description: 'Update an existing workout',
  security: [{ bearerAuth: [] }],
  parameters: [
    {
      name: 'id',
      in: 'path',
      description: 'Workout ID',
      schema: z.string(),
    },
  ],
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateWorkoutRequestSchema.partial(),
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Workout updated successfully',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            data: WorkoutSchema,
            message: z.string(),
          }),
        },
      },
    },
    404: {
      description: 'Workout not found',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

openApiRegistry.registerPath({
  method: 'delete',
  path: '/api/workouts/{id}',
  tags: ['Workouts'],
  summary: 'Delete Workout',
  description: 'Delete a workout',
  security: [{ bearerAuth: [] }],
  parameters: [
    {
      name: 'id',
      in: 'path',
      description: 'Workout ID',
      schema: z.string(),
    },
  ],
  responses: {
    200: {
      description: 'Workout deleted successfully',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
          }),
        },
      },
    },
    404: {
      description: 'Workout not found',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
    401: {
      description: 'Unauthorized',
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
    },
  },
});

// Security definitions
openApiRegistry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
  description: 'Firebase ID Token',
});

// Generate OpenAPI specification
export function generateOpenAPISpec() {
  const generator = new OpenApiGeneratorV3(openApiRegistry.definitions);
  return generator.generateDocument({
    openapi: '3.0.0',
    info: {
      version: '1.0.0',
      title: 'FitTracker API',
      description: 'A comprehensive fitness tracking API built with tRPC and Firebase',
      contact: {
        name: 'FitTracker Team',
        email: 'support@fittracker.app',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://api.fittracker.app',
        description: 'Production server',
      },
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and profile management',
      },
      {
        name: 'Workouts',
        description: 'Workout creation, management, and tracking',
      },
      {
        name: 'Goals',
        description: 'Goal setting and progress tracking',
      },
      {
        name: 'Analytics',
        description: 'User analytics and insights',
      },
      {
        name: 'Social',
        description: 'Social features and community',
      },
    ],
  });
}

// Swagger UI setup
export function setupSwaggerUI(app: Router) {
  const spec = generateOpenAPISpec();
  
  // Serve OpenAPI spec as JSON
  app.get('/api/docs/openapi.json', (req, res) => {
    res.json(spec);
  });
  
  // Serve Swagger UI
  app.use('/api/docs', swaggerUi.serve);
  app.get('/api/docs', swaggerUi.setup(spec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'FitTracker API Documentation',
    customfavIcon: '/favicon.ico',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
    },
  }));
  
  console.log('📚 API Documentation available at: http://localhost:3000/api/docs');
}


