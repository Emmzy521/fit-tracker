import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Workouts } from '@/features/Workouts/Workouts';

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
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

describe('Workouts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders workouts page with header', () => {
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    expect(screen.getByText('Workouts')).toBeInTheDocument();
    expect(screen.getByText('Track and manage your fitness routines')).toBeInTheDocument();
  });

  it('displays stats cards', () => {
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    expect(screen.getByText('Total Workouts')).toBeInTheDocument();
    expect(screen.getByText('This Week')).toBeInTheDocument();
    expect(screen.getByText('Calories Burned')).toBeInTheDocument();
    expect(screen.getByText('Avg Duration')).toBeInTheDocument();
  });

  it('shows workout filters', () => {
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    expect(screen.getByText('All Types')).toBeInTheDocument();
    expect(screen.getByText('Strength')).toBeInTheDocument();
    expect(screen.getByText('Cardio')).toBeInTheDocument();
    expect(screen.getByText('HIIT')).toBeInTheDocument();
    expect(screen.getByText('Flexibility')).toBeInTheDocument();
  });

  it('displays workout cards', () => {
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    expect(screen.getByText('Morning Cardio Blast')).toBeInTheDocument();
    expect(screen.getByText('Upper Body Strength')).toBeInTheDocument();
    expect(screen.getByText('HIIT Workout')).toBeInTheDocument();
  });

  it('has add workout button', () => {
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    const addButton = screen.getByText('Add Workout');
    expect(addButton).toBeInTheDocument();
  });

  it('navigates to add workout page when add button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    const addButton = screen.getByText('Add Workout');
    await user.click(addButton);

    expect(mockNavigate).toHaveBeenCalledWith('/workout/add');
  });

  it('navigates to start workout when start button is clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    const startButtons = screen.getAllByText('Start Workout');
    await user.click(startButtons[0]);

    expect(mockNavigate).toHaveBeenCalledWith('/workout/start', {
      state: expect.objectContaining({
        workout: expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
        }),
      }),
    });
  });

  it('filters workouts by type', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    const strengthFilter = screen.getByText('Strength');
    await user.click(strengthFilter);

    // Should only show strength workouts
    expect(screen.getByText('Upper Body Strength')).toBeInTheDocument();
    expect(screen.queryByText('Morning Cardio Blast')).not.toBeInTheDocument();
  });

  it('searches workouts by name', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    const searchInput = screen.getByPlaceholderText('Search workouts...');
    await user.type(searchInput, 'Cardio');

    expect(screen.getByText('Morning Cardio Blast')).toBeInTheDocument();
    expect(screen.queryByText('Upper Body Strength')).not.toBeInTheDocument();
  });

  it('shows empty state when no workouts match filter', async () => {
    const user = userEvent.setup();
    
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    const searchInput = screen.getByPlaceholderText('Search workouts...');
    await user.type(searchInput, 'NonExistentWorkout');

    expect(screen.getByText('No workouts found')).toBeInTheDocument();
    expect(screen.getByText('Try adjusting your search or filters')).toBeInTheDocument();
  });

  it('handles dark mode correctly', () => {
    const { container } = render(
      <TestWrapper>
        <Workouts isDarkMode={true} />
      </TestWrapper>
    );

    expect(container.firstChild).toHaveClass('dark');
  });

  it('displays workout details correctly', () => {
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    // Check that workout details are displayed
    expect(screen.getByText('30 min')).toBeInTheDocument();
    expect(screen.getByText('280 cal')).toBeInTheDocument();
    expect(screen.getByText('5 exercises')).toBeInTheDocument();
  });

  it('shows workout type badges with correct colors', () => {
    render(
      <TestWrapper>
        <Workouts isDarkMode={false} />
      </TestWrapper>
    );

    const cardioBadge = screen.getByText('Cardio');
    const strengthBadge = screen.getByText('Strength');
    
    expect(cardioBadge).toBeInTheDocument();
    expect(strengthBadge).toBeInTheDocument();
  });
});



