import type { Meta, StoryObj, StoryFn } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Dashboard } from './Dashboard';

// Mock user data
const mockUser = {
  uid: 'test-user-123',
  email: 'test@example.com',
  displayName: 'Test User',
  photoURL: 'https://via.placeholder.com/150',
  emailVerified: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  preferences: {
    units: 'metric' as const,
    notifications: {
      workoutReminders: true,
      goalUpdates: true,
      socialActivity: false,
      weeklyReports: true,
    },
    privacy: 'private' as const,
    theme: 'light' as const,
    language: 'en',
  },
  stats: {
    totalWorkouts: 25,
    totalCaloriesBurned: 12500,
    streakDays: 7,
    longestStreak: 14,
    joinDate: '2024-01-01T00:00:00Z',
    lastActiveDate: '2024-01-15T00:00:00Z',
    level: 3,
    experiencePoints: 1250,
  },
  subscription: {
    plan: 'free' as const,
    status: 'active' as const,
  },
};

// Create a test wrapper
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: Infinity,
      },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          {children}
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

const meta: Meta<typeof Dashboard> = {
  title: 'Features/Dashboard',
  component: Dashboard,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'The main dashboard component showing user stats, goals, and quick actions.',
      },
    },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/file/dashboard-design',
    },
  },
  decorators: [
    (Story: StoryFn) => (
      <TestWrapper>
        <Story />
      </TestWrapper>
    ),
  ],
  argTypes: {
    isDarkMode: {
      control: 'boolean',
      description: 'Toggle dark mode theme',
    },
    user: {
      description: 'User profile data',
    },
  },
  args: {
    isDarkMode: false,
    user: mockUser,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Default story
export const Default: Story = {
  args: {
    isDarkMode: false,
    user: mockUser,
  },
};

// Dark mode story
export const DarkMode: Story = {
  args: {
    isDarkMode: true,
    user: mockUser,
  },
  parameters: {
    backgrounds: { default: 'dark' },
  },
};

// Mobile viewport
export const Mobile: Story = {
  args: {
    isDarkMode: false,
    user: mockUser,
  },
  parameters: {
    viewport: {
      defaultViewport: 'mobile',
    },
  },
};

// Tablet viewport
export const Tablet: Story = {
  args: {
    isDarkMode: false,
    user: mockUser,
  },
  parameters: {
    viewport: {
      defaultViewport: 'tablet',
    },
  },
};

// User with no workouts
export const NewUser: Story = {
  args: {
    isDarkMode: false,
    user: {
      ...mockUser,
      stats: {
        ...mockUser.stats,
        totalWorkouts: 0,
        totalCaloriesBurned: 0,
        streakDays: 0,
        longestStreak: 0,
        level: 1,
        experiencePoints: 0,
      },
    },
  },
};

// Premium user
export const PremiumUser: Story = {
  args: {
    isDarkMode: false,
    user: {
      ...mockUser,
      subscription: {
        plan: 'premium',
        status: 'active',
        expiresAt: '2024-12-31T23:59:59Z',
      },
      stats: {
        ...mockUser.stats,
        totalWorkouts: 150,
        totalCaloriesBurned: 75000,
        streakDays: 30,
        longestStreak: 45,
        level: 10,
        experiencePoints: 5000,
      },
    },
  },
};

// Interactive story with user interactions
export const Interactive: Story = {
  args: {
    isDarkMode: false,
    user: mockUser,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    
    // Test quick action buttons
    const startWorkoutButton = canvas.getByText('Start Workout');
    await expect(startWorkoutButton).toBeInTheDocument();
    
    const addWorkoutButton = canvas.getByText('Add Workout');
    await expect(addWorkoutButton).toBeInTheDocument();
    
    // Test goal progress bars
    const goalProgress = canvas.getByText("Today's Goals");
    await expect(goalProgress).toBeInTheDocument();
    
    // Test stats cards
    const stepsCard = canvas.getByText('Steps');
    await expect(stepsCard).toBeInTheDocument();
    
    const caloriesCard = canvas.getByText('Calories');
    await expect(caloriesCard).toBeInTheDocument();
  },
};

// Accessibility testing story
export const Accessibility: Story = {
  args: {
    isDarkMode: false,
    user: mockUser,
  },
  parameters: {
    a11y: {
      config: {
        rules: [
          {
            id: 'color-contrast',
            enabled: true,
          },
          {
            id: 'keyboard-navigation',
            enabled: true,
          },
          {
            id: 'focus-management',
            enabled: true,
          },
        ],
      },
    },
  },
};

// Visual regression testing story
export const VisualRegression: Story = {
  args: {
    isDarkMode: false,
    user: mockUser,
  },
  parameters: {
    chromatic: {
      modes: {
        light: { viewport: 'desktop' },
        dark: { 
          viewport: 'desktop',
          backgrounds: { default: 'dark' }
        },
        mobile: { viewport: 'mobile' },
        tablet: { viewport: 'tablet' },
      },
    },
  },
};

// Pseudo states testing
export const PseudoStates: Story = {
  args: {
    isDarkMode: false,
    user: mockUser,
  },
  parameters: {
    pseudo: {
      hover: ['button', 'a'],
      focus: ['button', 'input', 'a'],
      active: ['button'],
    },
  },
};
