// Simple mock client for now - will be replaced with real tRPC client
export const trpc = {
  workouts: {
    getUserWorkouts: {
      query: () => Promise.resolve({ workouts: [], lastDoc: undefined }),
    },
    create: {
      mutate: () => Promise.resolve({ success: true }),
    },
  },
  goals: {
    getUserGoals: {
      query: () => Promise.resolve([]),
    },
    create: {
      mutate: () => Promise.resolve({ success: true }),
    },
  },
  social: {
    getFeed: {
      query: () => Promise.resolve({ posts: [], lastDoc: undefined }),
    },
    createPost: {
      mutate: () => Promise.resolve({ success: true }),
    },
  },
  analytics: {
    getStats: {
      query: () => Promise.resolve({
        totalWorkouts: 0,
        totalCaloriesBurned: 0,
        activeStreak: 0,
        goalsCompleted: 0,
      }),
    },
  },
};
