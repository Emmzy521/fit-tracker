import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Dashboard } from '@/features/Dashboard/Dashboard';

// Mock react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

// Test wrapper component
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
};

describe('Dashboard', () => {
  const mockUser = {
    displayName: 'Test User',
    email: 'test@example.com',
  };

  it('renders dashboard with user greeting', () => {
    render(
      <TestWrapper>
        <Dashboard isDarkMode={false} user={mockUser} />
      </TestWrapper>
    );

    expect(screen.getByText(/Good morning, Test User!/)).toBeInTheDocument();
  });

  it('displays today\'s stats cards', () => {
    render(
      <TestWrapper>
        <Dashboard isDarkMode={false} user={mockUser} />
      </TestWrapper>
    );

    expect(screen.getByText('Steps')).toBeInTheDocument();
    expect(screen.getByText('Calories')).toBeInTheDocument();
    expect(screen.getByText('Heart Rate')).toBeInTheDocument();
    expect(screen.getByText('Water')).toBeInTheDocument();
    expect(screen.getByText('Workouts')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('shows goal progress section', () => {
    render(
      <TestWrapper>
        <Dashboard isDarkMode={false} user={mockUser} />
      </TestWrapper>
    );

    expect(screen.getByText("Today's Goals")).toBeInTheDocument();
    expect(screen.getByText('Daily Steps')).toBeInTheDocument();
    expect(screen.getByText('Water Intake')).toBeInTheDocument();
    expect(screen.getByText('Workout Duration')).toBeInTheDocument();
  });

  it('displays quick actions', () => {
    render(
      <TestWrapper>
        <Dashboard isDarkMode={false} user={mockUser} />
      </TestWrapper>
    );

    expect(screen.getByText('Quick Actions')).toBeInTheDocument();
    expect(screen.getByText('Start Workout')).toBeInTheDocument();
    expect(screen.getByText('Add Workout')).toBeInTheDocument();
    expect(screen.getByText('Log Meal')).toBeInTheDocument();
    expect(screen.getByText('Add Water')).toBeInTheDocument();
  });

  it('shows recent workouts section', () => {
    render(
      <TestWrapper>
        <Dashboard isDarkMode={false} user={mockUser} />
      </TestWrapper>
    );

    expect(screen.getByText('Recent Workouts')).toBeInTheDocument();
    expect(screen.getByText('Morning Cardio Blast')).toBeInTheDocument();
    expect(screen.getByText('Upper Body Strength')).toBeInTheDocument();
  });

  it('displays achievements section', () => {
    render(
      <TestWrapper>
        <Dashboard isDarkMode={false} user={mockUser} />
      </TestWrapper>
    );

    expect(screen.getByText('Achievements')).toBeInTheDocument();
    expect(screen.getByText('Week Warrior')).toBeInTheDocument();
    expect(screen.getByText('Calorie Burner')).toBeInTheDocument();
    expect(screen.getByText('Personal Record')).toBeInTheDocument();
  });

  it('shows weekly summary', () => {
    render(
      <TestWrapper>
        <Dashboard isDarkMode={false} user={mockUser} />
      </TestWrapper>
    );

    expect(screen.getByText("This Week's Summary")).toBeInTheDocument();
    expect(screen.getByText('Workouts')).toBeInTheDocument();
    expect(screen.getByText('Calories Burned')).toBeInTheDocument();
    expect(screen.getByText('Avg Steps/Day')).toBeInTheDocument();
    expect(screen.getByText('Day Streak')).toBeInTheDocument();
  });

  it('handles dark mode correctly', () => {
    const { container } = render(
      <TestWrapper>
        <Dashboard isDarkMode={true} user={mockUser} />
      </TestWrapper>
    );

    expect(container.firstChild).toHaveClass('dark');
  });

  it('displays correct step count', () => {
    render(
      <TestWrapper>
        <Dashboard isDarkMode={false} user={mockUser} />
      </TestWrapper>
    );

    expect(screen.getByText('9,500')).toBeInTheDocument();
  });

  it('shows progress indicators', () => {
    render(
      <TestWrapper>
        <Dashboard isDarkMode={false} user={mockUser} />
      </TestWrapper>
    );

    expect(screen.getByText('+500 from yesterday')).toBeInTheDocument();
    expect(screen.getByText('+30 from yesterday')).toBeInTheDocument();
  });
});



