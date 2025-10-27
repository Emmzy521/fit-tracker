import { getFirestoreService } from './firebase';
import { FirestoreService } from '@fitness-tracker/database';
import { logger } from './monitoring/logger';
import { config } from './config/environment';

// Enhanced sample data for seeding
const sampleWorkouts = [
  {
    name: 'Morning Cardio Blast',
    description: 'High-intensity cardio workout to start your day',
    category: 'cardio',
    duration: 30,
    caloriesBurned: 280,
    exercises: [
      {
        id: 'ex1',
        name: 'Jumping Jacks',
        category: 'cardio',
        sets: [
          { reps: 30, completed: true, completedAt: new Date() },
          { reps: 30, completed: true, completedAt: new Date() },
          { reps: 30, completed: true, completedAt: new Date() },
        ],
        restTime: 30,
        order: 1,
      },
      {
        id: 'ex2',
        name: 'Burpees',
        category: 'cardio',
        sets: [
          { reps: 10, completed: true, completedAt: new Date() },
          { reps: 10, completed: true, completedAt: new Date() },
          { reps: 10, completed: true, completedAt: new Date() },
        ],
        restTime: 60,
        order: 2,
      },
      {
        id: 'ex3',
        name: 'Mountain Climbers',
        category: 'cardio',
        sets: [
          { reps: 20, completed: true, completedAt: new Date() },
          { reps: 20, completed: true, completedAt: new Date() },
          { reps: 20, completed: true, completedAt: new Date() },
        ],
        restTime: 30,
        order: 3,
      },
    ],
    difficulty: 'intermediate',
    equipment: ['none'],
    tags: ['cardio', 'morning', 'hiit'],
    isTemplate: true,
    isPublic: true,
  },
  {
    name: 'Upper Body Strength',
    description: 'Build upper body strength with compound movements',
    category: 'strength',
    duration: 45,
    caloriesBurned: 320,
    exercises: [
      {
        id: 'ex4',
        name: 'Push-ups',
        category: 'strength',
        sets: [
          { reps: 15, completed: true, completedAt: new Date() },
          { reps: 15, completed: true, completedAt: new Date() },
          { reps: 15, completed: true, completedAt: new Date() },
          { reps: 15, completed: true, completedAt: new Date() },
        ],
        restTime: 60,
        order: 1,
      },
      {
        id: 'ex5',
        name: 'Pull-ups',
        category: 'strength',
        sets: [
          { reps: 8, completed: true, completedAt: new Date() },
          { reps: 8, completed: true, completedAt: new Date() },
          { reps: 8, completed: true, completedAt: new Date() },
        ],
        restTime: 90,
        order: 2,
      },
      {
        id: 'ex6',
        name: 'Dumbbell Rows',
        category: 'strength',
        sets: [
          { reps: 12, completed: true, completedAt: new Date() },
          { reps: 12, completed: true, completedAt: new Date() },
          { reps: 12, completed: true, completedAt: new Date() },
        ],
        restTime: 60,
        order: 3,
      },
    ],
    difficulty: 'intermediate',
    equipment: ['dumbbells', 'pull-up bar'],
    tags: ['strength', 'upper body', 'compound'],
    isTemplate: true,
    isPublic: true,
  },
  {
    name: 'Yoga Flow',
    description: 'Relaxing yoga flow for flexibility and mindfulness',
    category: 'flexibility',
    duration: 40,
    caloriesBurned: 150,
    exercises: [
      {
        id: 'ex7',
        name: 'Sun Salutation',
        category: 'flexibility',
        sets: [
          { duration: 300, completed: true, completedAt: new Date() },
          { duration: 300, completed: true, completedAt: new Date() },
          { duration: 300, completed: true, completedAt: new Date() },
        ],
        restTime: 30,
        order: 1,
      },
      {
        id: 'ex8',
        name: 'Warrior Poses',
        category: 'flexibility',
        sets: [
          { duration: 180, completed: true, completedAt: new Date() },
          { duration: 180, completed: true, completedAt: new Date() },
          { duration: 180, completed: true, completedAt: new Date() },
        ],
        restTime: 30,
        order: 2,
      },
    ],
    difficulty: 'beginner',
    equipment: ['yoga mat'],
    tags: ['yoga', 'flexibility', 'mindfulness'],
    isTemplate: true,
    isPublic: true,
  },
];

const sampleGoals = [
  {
    type: 'workout_frequency',
    target: 4,
    current: 0,
    unit: 'workouts',
    period: 'weekly',
    startDate: new Date(),
    endDate: new Date(Date.now() + 12 * 7 * 24 * 60 * 60 * 1000), // 12 weeks
    isActive: true,
    milestones: [
      { id: 'm1', target: 1, achieved: false },
      { id: 'm2', target: 2, achieved: false },
      { id: 'm3', target: 3, achieved: false },
      { id: 'm4', target: 4, achieved: false },
    ],
  },
  {
    type: 'calorie_burn',
    target: 2000,
    current: 0,
    unit: 'calories',
    period: 'weekly',
    startDate: new Date(),
    endDate: new Date(Date.now() + 12 * 7 * 24 * 60 * 60 * 1000), // 12 weeks
    isActive: true,
    milestones: [
      { id: 'm5', target: 500, achieved: false },
      { id: 'm6', target: 1000, achieved: false },
      { id: 'm7', target: 1500, achieved: false },
      { id: 'm8', target: 2000, achieved: false },
    ],
  },
  {
    type: 'weight_loss',
    target: 5,
    current: 0,
    unit: 'kg',
    period: 'monthly',
    startDate: new Date(),
    endDate: new Date(Date.now() + 3 * 30 * 24 * 60 * 60 * 1000), // 3 months
    isActive: true,
    milestones: [
      { id: 'm9', target: 1, achieved: false },
      { id: 'm10', target: 2, achieved: false },
      { id: 'm11', target: 3, achieved: false },
      { id: 'm12', target: 4, achieved: false },
      { id: 'm13', target: 5, achieved: false },
    ],
  },
];

const sampleChallenges = [
  {
    name: '30-Day Fitness Challenge',
    description: 'Complete 30 workouts in 30 days to build a consistent fitness habit',
    type: 'workout_streak',
    target: 30,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    isActive: true,
    isPublic: true,
    rules: {
      minParticipants: 5,
      maxParticipants: 100,
      entryFee: 0,
      rewards: [
        { type: 'badge', value: 'fitness-warrior', description: '30-Day Warrior Badge' },
        { type: 'points', value: 1000, description: '1000 Experience Points' },
        { type: 'unlock', value: 'premium-features', description: 'Premium Features Access' },
      ],
    },
    metadata: {
      totalParticipants: 0,
      averageScore: 0,
      difficulty: 'medium',
      category: 'general',
    },
  },
  {
    name: 'Summer Body Challenge',
    description: 'Get ready for summer with this 8-week transformation challenge',
    type: 'custom',
    target: 8,
    startDate: new Date(),
    endDate: new Date(Date.now() + 8 * 7 * 24 * 60 * 60 * 1000),
    isActive: true,
    isPublic: true,
    rules: {
      minParticipants: 10,
      maxParticipants: 50,
      entryFee: 0,
      rewards: [
        { type: 'badge', value: 'summer-ready', description: 'Summer Ready Badge' },
        { type: 'points', value: 2000, description: '2000 Experience Points' },
        { type: 'currency', value: 50, description: '$50 Gift Card' },
      ],
    },
    metadata: {
      totalParticipants: 0,
      averageScore: 0,
      difficulty: 'hard',
      category: 'transformation',
    },
  },
];

const sampleUsers = [
  {
    uid: 'demo-user-1',
    email: 'demo@fitness-tracker.com',
    displayName: 'Demo User',
    photoURL: 'https://via.placeholder.com/150',
    preferences: {
      units: 'metric',
      notifications: {
        workoutReminders: true,
        goalUpdates: true,
        socialActivity: true,
        weeklyReports: true,
      },
      privacy: 'public',
      theme: 'system',
      language: 'en',
    },
    stats: {
      totalWorkouts: 0,
      totalCaloriesBurned: 0,
      streakDays: 0,
      longestStreak: 0,
      joinDate: new Date(),
      lastActiveDate: new Date(),
      level: 1,
      experiencePoints: 0,
    },
    subscription: {
      plan: 'free',
      status: 'active',
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    uid: 'demo-user-2',
    email: 'premium@fitness-tracker.com',
    displayName: 'Premium User',
    photoURL: 'https://via.placeholder.com/150',
    preferences: {
      units: 'metric',
      notifications: {
        workoutReminders: true,
        goalUpdates: true,
        socialActivity: true,
        weeklyReports: true,
      },
      privacy: 'friends',
      theme: 'dark',
      language: 'en',
    },
    stats: {
      totalWorkouts: 0,
      totalCaloriesBurned: 0,
      streakDays: 0,
      longestStreak: 0,
      joinDate: new Date(),
      lastActiveDate: new Date(),
      level: 1,
      experiencePoints: 0,
    },
    subscription: {
      plan: 'premium',
      status: 'active',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const sampleSocialPosts = [
  {
    type: 'workout_completed',
    content: 'Just finished an amazing morning cardio session! 💪 Feeling energized and ready to tackle the day!',
    workoutId: 'workout-1',
    privacy: 'public',
    tags: ['cardio', 'morning', 'motivation'],
    metadata: {
      viewCount: 0,
      engagementScore: 0,
      isPinned: false,
      isPromoted: false,
    },
  },
  {
    type: 'goal_achieved',
    content: '🎉 Hit my weekly workout goal! 4 workouts completed this week. Consistency is key!',
    goalId: 'goal-1',
    privacy: 'public',
    tags: ['achievement', 'consistency', 'motivation'],
    metadata: {
      viewCount: 0,
      engagementScore: 0,
      isPinned: false,
      isPromoted: false,
    },
  },
];

// Migration system
interface Migration {
  version: number;
  name: string;
  up: () => Promise<void>;
  down: () => Promise<void>;
}

class MigrationManager {
  private db: FirestoreService;
  private migrations: Migration[] = [];

  constructor(db: FirestoreService) {
    this.db = db;
  }

  addMigration(migration: Migration): void {
    this.migrations.push(migration);
  }

  async getCurrentVersion(): Promise<number> {
    try {
      // In a real implementation, you'd store this in a migrations collection
      return 0;
    } catch {
      return 0;
    }
  }

  async setVersion(version: number): Promise<void> {
    // In a real implementation, you'd update the migrations collection
    logger.info(`Database version set to ${version}`);
  }

  async migrate(): Promise<void> {
    const currentVersion = await this.getCurrentVersion();
    const pendingMigrations = this.migrations.filter(m => m.version > currentVersion);
    
    if (pendingMigrations.length === 0) {
      logger.info('No pending migrations');
      return;
    }

    logger.info(`Running ${pendingMigrations.length} migrations`);

    for (const migration of pendingMigrations.sort((a, b) => a.version - b.version)) {
      try {
        logger.info(`Running migration ${migration.version}: ${migration.name}`);
        await migration.up();
        await this.setVersion(migration.version);
        logger.info(`Migration ${migration.version} completed successfully`);
      } catch (error) {
        logger.error(`Migration ${migration.version} failed`, { error });
        throw error;
      }
    }

    logger.info('All migrations completed successfully');
  }

  async rollback(targetVersion: number): Promise<void> {
    const currentVersion = await this.getCurrentVersion();
    const migrationsToRollback = this.migrations
      .filter(m => m.version > targetVersion && m.version <= currentVersion)
      .sort((a, b) => b.version - a.version);

    if (migrationsToRollback.length === 0) {
      logger.info('No migrations to rollback');
      return;
    }

    logger.info(`Rolling back ${migrationsToRollback.length} migrations`);

    for (const migration of migrationsToRollback) {
      try {
        logger.info(`Rolling back migration ${migration.version}: ${migration.name}`);
        await migration.down();
        await this.setVersion(migration.version - 1);
        logger.info(`Migration ${migration.version} rolled back successfully`);
      } catch (error) {
        logger.error(`Rollback of migration ${migration.version} failed`, { error });
        throw error;
      }
    }

    logger.info('All rollbacks completed successfully');
  }
}

// Define migrations
function createMigrations(db: FirestoreService): MigrationManager {
  const migrationManager = new MigrationManager(db);

  // Migration 1: Create initial collections and indexes
  migrationManager.addMigration({
    version: 1,
    name: 'Create initial collections',
    up: async () => {
      // This would create necessary collections and indexes
      logger.info('Creating initial collections and indexes');
    },
    down: async () => {
      logger.info('Rolling back initial collections');
    },
  });

  // Migration 2: Add user preferences
  migrationManager.addMigration({
    version: 2,
    name: 'Add user preferences',
    up: async () => {
      logger.info('Adding user preferences structure');
    },
    down: async () => {
      logger.info('Rolling back user preferences');
    },
  });

  // Migration 3: Add social features
  migrationManager.addMigration({
    version: 3,
    name: 'Add social features',
    up: async () => {
      logger.info('Adding social features');
    },
    down: async () => {
      logger.info('Rolling back social features');
    },
  });

  return migrationManager;
}

// Enhanced seeding functions
export async function seedDatabase(): Promise<void> {
  try {
    logger.info('🌱 Starting comprehensive database seeding...');
    
    const db = getFirestoreService();
    
    // Run migrations first
    const migrationManager = createMigrations(db);
    await migrationManager.migrate();
    
    // Seed users
    logger.info('👤 Seeding users...');
    for (const user of sampleUsers) {
      await db.updateUser(user.uid, user);
    }
    
    // Seed workout templates
    logger.info('💪 Seeding workout templates...');
    for (const workout of sampleWorkouts) {
      await db.createWorkout('demo-user-1', workout);
    }
    
    // Seed goals
    logger.info('🎯 Seeding goals...');
    for (const goal of sampleGoals) {
      await db.createGoal('demo-user-1', goal);
    }
    
    // Seed challenges
    logger.info('🏆 Seeding challenges...');
    for (const challenge of sampleChallenges) {
      await db.createChallenge(challenge);
    }
    
    // Seed social posts
    logger.info('📱 Seeding social posts...');
    for (const post of sampleSocialPosts) {
      await db.createSocialPost('demo-user-1', post);
    }
    
    logger.info('✅ Comprehensive database seeding completed successfully!');
    
  } catch (error) {
    logger.error('❌ Database seeding failed', { error });
    throw error;
  }
}

// Clear database function (for testing)
export async function clearDatabase(): Promise<void> {
  try {
    logger.info('🧹 Clearing database...');
    
    const db = getFirestoreService();
    
    // Clear demo user's data
    const workouts = await db.getUserWorkouts('demo-user-1');
    for (const workout of workouts.workouts) {
      await db.deleteWorkout(workout.id);
    }
    
    logger.info('✅ Database cleared successfully!');
    
  } catch (error) {
    logger.error('❌ Database clearing failed', { error });
    throw error;
  }
}

// Reset database (clear + seed)
export async function resetDatabase(): Promise<void> {
  try {
    logger.info('🔄 Resetting database...');
    await clearDatabase();
    await seedDatabase();
    logger.info('✅ Database reset completed successfully!');
  } catch (error) {
    logger.error('❌ Database reset failed', { error });
    throw error;
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  const command = process.argv[2];
  
  switch (command) {
    case 'seed':
      seedDatabase()
        .then(() => {
          logger.info('🎉 Seeding completed!');
          process.exit(0);
        })
        .catch((error) => {
          logger.error('💥 Seeding failed', { error });
          process.exit(1);
        });
      break;
      
    case 'clear':
      clearDatabase()
        .then(() => {
          logger.info('🎉 Database cleared!');
          process.exit(0);
        })
        .catch((error) => {
          logger.error('💥 Clearing failed', { error });
          process.exit(1);
        });
      break;
      
    case 'reset':
      resetDatabase()
        .then(() => {
          logger.info('🎉 Database reset completed!');
          process.exit(0);
        })
        .catch((error) => {
          logger.error('💥 Reset failed', { error });
          process.exit(1);
        });
      break;
      
    default:
      logger.info('Usage: npm run seed [seed|clear|reset]');
      process.exit(1);
  }
}


