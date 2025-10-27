// Export all API components
export { appRouter, type AppRouter } from './routers';
export { trpc } from './client';

// Export types for client usage
export type {
  Workout,
  Goal,
  Challenge,
  SocialPost,
  CreateWorkout,
  UpdateWorkout,
  CreateGoal,
  UpdateGoal,
  CreateChallenge,
  UpdateChallenge,
  CreateSocialPost,
  UpdateSocialPost,
} from '@fitness-tracker/database';
