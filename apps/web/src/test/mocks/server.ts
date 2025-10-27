import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';

// Mock API handlers
export const handlers = [
  // Auth endpoints
  http.post('/api/auth/login', () => {
    return HttpResponse.json({
      user: {
        id: '1',
        email: 'test@example.com',
        displayName: 'Test User',
      },
      token: 'mock-jwt-token',
    });
  }),

  http.post('/api/auth/register', () => {
    return HttpResponse.json({
      user: {
        id: '1',
        email: 'test@example.com',
        displayName: 'Test User',
      },
      token: 'mock-jwt-token',
    });
  }),

  // Workout endpoints
  http.get('/api/trpc/workouts.getUserWorkouts', () => {
    return HttpResponse.json({
      result: {
        data: [
          {
            id: '1',
            name: 'Morning Cardio',
            type: 'Cardio',
            duration: 30,
            calories: 280,
            date: '2024-01-15',
            exercises: 5,
          },
          {
            id: '2',
            name: 'Upper Body Strength',
            type: 'Strength',
            duration: 45,
            calories: 320,
            date: '2024-01-14',
            exercises: 8,
          },
        ],
      },
    });
  }),

  http.post('/api/trpc/workouts.create', () => {
    return HttpResponse.json({
      result: {
        data: {
          id: '3',
          name: 'New Workout',
          type: 'Strength',
          duration: 30,
          calories: 250,
          date: '2024-01-16',
          exercises: 6,
        },
      },
    });
  }),

  // Progress endpoints
  http.get('/api/trpc/analytics.getProgress', () => {
    return HttpResponse.json({
      result: {
        data: {
          labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
          datasets: [
            {
              label: 'Calories Burned',
              data: [100, 150, 200, 180],
              borderColor: '#3b82f6',
              backgroundColor: '#3b82f6',
            },
          ],
        },
      },
    });
  }),

  http.get('/api/trpc/analytics.getStats', () => {
    return HttpResponse.json({
      result: {
        data: {
          totalWorkouts: 24,
          totalCaloriesBurned: 1250,
          activeStreak: 7,
          goalsCompleted: 3,
          averageWorkoutDuration: 35,
          favoriteCategory: 'strength',
        },
      },
    });
  }),

  // Goals endpoints
  http.get('/api/trpc/goals.getUserGoals', () => {
    return HttpResponse.json({
      result: {
        data: [
          {
            id: '1',
            title: 'Daily Steps',
            current: 9500,
            target: 10000,
            unit: 'steps',
            type: 'daily',
          },
          {
            id: '2',
            title: 'Water Intake',
            current: 6,
            target: 8,
            unit: 'glasses',
            type: 'daily',
          },
        ],
      },
    });
  }),

  // Social endpoints
  http.get('/api/trpc/social.getFeed', () => {
    return HttpResponse.json({
      result: {
        data: {
          posts: [
            {
              id: '1',
              userId: '1',
              content: 'Just completed a great workout!',
              type: 'workout',
              createdAt: '2024-01-15T10:00:00Z',
              likes: 5,
              comments: 2,
            },
          ],
          hasMore: false,
        },
      },
    });
  }),
];

// Setup MSW server
export const server = setupServer(...handlers);



