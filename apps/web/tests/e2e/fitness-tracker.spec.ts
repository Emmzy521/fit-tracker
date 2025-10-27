import { test, expect } from '@playwright/test';

test.describe('Fitness Tracker E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('http://localhost:5173');
  });

  test.describe('Authentication Flow', () => {
    test('should display login page when not authenticated', async ({ page }) => {
      await expect(page).toHaveURL(/.*login/);
      await expect(page.getByText('Welcome back')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
    });

    test('should allow user registration', async ({ page }) => {
      await page.getByRole('link', { name: 'Sign up' }).click();
      await expect(page).toHaveURL(/.*register/);
      
      await page.fill('[data-testid="email"]', 'test@example.com');
      await page.fill('[data-testid="password"]', 'password123');
      await page.fill('[data-testid="confirm-password"]', 'password123');
      await page.fill('[data-testid="display-name"]', 'Test User');
      
      await page.getByRole('button', { name: 'Create Account' }).click();
      
      // Should redirect to dashboard after successful registration
      await expect(page).toHaveURL('/');
    });

    test('should allow user login', async ({ page }) => {
      await page.fill('[data-testid="email"]', 'test@example.com');
      await page.fill('[data-testid="password"]', 'password123');
      
      await page.getByRole('button', { name: 'Sign In' }).click();
      
      // Should redirect to dashboard after successful login
      await expect(page).toHaveURL('/');
      await expect(page.getByText('Good morning, Test User!')).toBeVisible();
    });
  });

  test.describe('Dashboard', () => {
    test.beforeEach(async ({ page }) => {
      // Mock authentication
      await page.goto('http://localhost:5173');
      await page.fill('[data-testid="email"]', 'test@example.com');
      await page.fill('[data-testid="password"]', 'password123');
      await page.getByRole('button', { name: 'Sign In' }).click();
      await expect(page).toHaveURL('/');
    });

    test('should display dashboard with all sections', async ({ page }) => {
      // Check main sections are visible
      await expect(page.getByText('Good morning, Test User!')).toBeVisible();
      await expect(page.getByText("Today's Goals")).toBeVisible();
      await expect(page.getByText('Weekly Activity')).toBeVisible();
      await expect(page.getByText('Quick Actions')).toBeVisible();
      await expect(page.getByText('Recent Workouts')).toBeVisible();
      await expect(page.getByText('Achievements')).toBeVisible();
    });

    test('should display stats cards with correct data', async ({ page }) => {
      await expect(page.getByText('Steps')).toBeVisible();
      await expect(page.getByText('9,500')).toBeVisible();
      await expect(page.getByText('Calories')).toBeVisible();
      await expect(page.getByText('490')).toBeVisible();
      await expect(page.getByText('Heart Rate')).toBeVisible();
      await expect(page.getByText('72 bpm')).toBeVisible();
    });

    test('should show goal progress bars', async ({ page }) => {
      await expect(page.getByText('Daily Steps')).toBeVisible();
      await expect(page.getByText('Water Intake')).toBeVisible();
      await expect(page.getByText('Workout Duration')).toBeVisible();
      
      // Check progress percentages
      await expect(page.getByText('95% complete')).toBeVisible();
      await expect(page.getByText('75% complete')).toBeVisible();
    });

    test('should navigate to workout start from quick actions', async ({ page }) => {
      await page.getByText('Start Workout').click();
      await expect(page).toHaveURL('/workout/start');
    });

    test('should navigate to add workout from quick actions', async ({ page }) => {
      await page.getByText('Add Workout').click();
      await expect(page).toHaveURL('/workout/add');
    });

    test('should toggle dark mode', async ({ page }) => {
      const themeToggle = page.getByRole('button').filter({ hasText: /moon|sun/i });
      await themeToggle.click();
      
      // Check if dark mode class is applied
      await expect(page.locator('html')).toHaveClass(/dark/);
    });
  });

  test.describe('Workouts Page', () => {
    test.beforeEach(async ({ page }) => {
      // Mock authentication and navigate to workouts
      await page.goto('http://localhost:5173');
      await page.fill('[data-testid="email"]', 'test@example.com');
      await page.fill('[data-testid="password"]', 'password123');
      await page.getByRole('button', { name: 'Sign In' }).click();
      await page.goto('http://localhost:5173/workouts');
    });

    test('should display workouts page with filters', async ({ page }) => {
      await expect(page.getByText('Workouts')).toBeVisible();
      await expect(page.getByText('Track and manage your fitness routines')).toBeVisible();
      await expect(page.getByText('All Types')).toBeVisible();
      await expect(page.getByText('Add Workout')).toBeVisible();
    });

    test('should filter workouts by type', async ({ page }) => {
      await page.getByText('Strength').click();
      
      // Should only show strength workouts
      await expect(page.getByText('Upper Body Strength')).toBeVisible();
      await expect(page.getByText('Morning Cardio Blast')).not.toBeVisible();
    });

    test('should search workouts', async ({ page }) => {
      await page.fill('[placeholder="Search workouts..."]', 'Cardio');
      
      await expect(page.getByText('Morning Cardio Blast')).toBeVisible();
      await expect(page.getByText('Upper Body Strength')).not.toBeVisible();
    });

    test('should navigate to add workout page', async ({ page }) => {
      await page.getByText('Add Workout').click();
      await expect(page).toHaveURL('/workout/add');
    });

    test('should start workout from workout card', async ({ page }) => {
      const startButtons = page.getByText('Start Workout');
      await startButtons.first().click();
      await expect(page).toHaveURL('/workout/start');
    });
  });

  test.describe('Add Workout Flow', () => {
    test.beforeEach(async ({ page }) => {
      // Mock authentication and navigate to add workout
      await page.goto('http://localhost:5173');
      await page.fill('[data-testid="email"]', 'test@example.com');
      await page.fill('[data-testid="password"]', 'password123');
      await page.getByRole('button', { name: 'Sign In' }).click();
      await page.goto('http://localhost:5173/workout/add');
    });

    test('should display add workout form', async ({ page }) => {
      await expect(page.getByText('Create New Workout')).toBeVisible();
      await expect(page.getByText('Workout Details')).toBeVisible();
      await expect(page.getByText('Exercises')).toBeVisible();
    });

    test('should create a new workout', async ({ page }) => {
      // Fill workout details
      await page.fill('[data-testid="workout-name"]', 'Test Workout');
      await page.selectOption('[data-testid="workout-type"]', 'strength');
      await page.fill('[data-testid="workout-description"]', 'A test workout for E2E testing');
      
      // Add an exercise
      await page.getByText('Add Exercise').click();
      await page.fill('[data-testid="exercise-name"]', 'Push-ups');
      await page.fill('[data-testid="sets"]', '3');
      await page.fill('[data-testid="reps"]', '10');
      
      // Save workout
      await page.getByText('Save Workout').click();
      
      // Should redirect to workouts page
      await expect(page).toHaveURL('/workouts');
      await expect(page.getByText('Test Workout')).toBeVisible();
    });

    test('should validate required fields', async ({ page }) => {
      await page.getByText('Save Workout').click();
      
      // Should show validation errors
      await expect(page.getByText('Workout name is required')).toBeVisible();
    });
  });

  test.describe('Progress Page', () => {
    test.beforeEach(async ({ page }) => {
      // Mock authentication and navigate to progress
      await page.goto('http://localhost:5173');
      await page.fill('[data-testid="email"]', 'test@example.com');
      await page.fill('[data-testid="password"]', 'password123');
      await page.getByRole('button', { name: 'Sign In' }).click();
      await page.goto('http://localhost:5173/progress');
    });

    test('should display progress page with charts', async ({ page }) => {
      await expect(page.getByText('Progress')).toBeVisible();
      await expect(page.getByText('Track your fitness journey and achievements')).toBeVisible();
      await expect(page.getByText('Total Workouts')).toBeVisible();
      await expect(page.getByText('Weekly Activity')).toBeVisible();
      await expect(page.getByText('Workout Types')).toBeVisible();
    });

    test('should show different time periods', async ({ page }) => {
      await page.getByText('This Week').click();
      await page.getByText('This Month').click();
      await page.getByText('This Year').click();
      await page.getByText('All Time').click();
    });

    test('should display achievements section', async ({ page }) => {
      await expect(page.getByText('Achievements')).toBeVisible();
      await expect(page.getByText('Week Warrior')).toBeVisible();
      await expect(page.getByText('Calorie Burner')).toBeVisible();
      await expect(page.getByText('Personal Record')).toBeVisible();
    });
  });

  test.describe('Settings Page', () => {
    test.beforeEach(async ({ page }) => {
      // Mock authentication and navigate to settings
      await page.goto('http://localhost:5173');
      await page.fill('[data-testid="email"]', 'test@example.com');
      await page.fill('[data-testid="password"]', 'password123');
      await page.getByRole('button', { name: 'Sign In' }).click();
      await page.goto('http://localhost:5173/settings');
    });

    test('should display settings page with tabs', async ({ page }) => {
      await expect(page.getByText('Settings')).toBeVisible();
      await expect(page.getByText('Manage your account and app preferences')).toBeVisible();
      await expect(page.getByText('Profile')).toBeVisible();
      await expect(page.getByText('Fitness Goals')).toBeVisible();
      await expect(page.getByText('Preferences')).toBeVisible();
    });

    test('should allow editing profile settings', async ({ page }) => {
      await page.getByText('Edit Settings').click();
      
      await page.fill('[data-testid="firstName"]', 'Updated Name');
      await page.fill('[data-testid="lastName"]', 'Updated Last');
      
      await page.getByText('Save Changes').click();
      
      await expect(page.getByText('Settings saved successfully')).toBeVisible();
    });

    test('should toggle notification settings', async ({ page }) => {
      await page.getByText('Notifications').click();
      
      const emailNotifications = page.getByText('Email Notifications');
      await expect(emailNotifications).toBeVisible();
      
      // Toggle a notification setting
      const toggleButtons = page.getByRole('button', { name: /on|off/i });
      await toggleButtons.first().click();
    });
  });

  test.describe('Navigation', () => {
    test.beforeEach(async ({ page }) => {
      // Mock authentication
      await page.goto('http://localhost:5173');
      await page.fill('[data-testid="email"]', 'test@example.com');
      await page.fill('[data-testid="password"]', 'password123');
      await page.getByRole('button', { name: 'Sign In' }).click();
    });

    test('should navigate between all main pages', async ({ page }) => {
      // Dashboard
      await page.getByText('Dashboard').click();
      await expect(page).toHaveURL('/');
      
      // Workouts
      await page.getByText('Workouts').click();
      await expect(page).toHaveURL('/workouts');
      
      // Progress
      await page.getByText('Progress').click();
      await expect(page).toHaveURL('/progress');
      
      // Settings
      await page.getByText('Settings').click();
      await expect(page).toHaveURL('/settings');
    });

    test('should logout successfully', async ({ page }) => {
      const logoutButton = page.getByRole('button').filter({ hasText: /logout|sign out/i });
      await logoutButton.click();
      
      // Should redirect to login page
      await expect(page).toHaveURL(/.*login/);
    });
  });

  test.describe('Responsive Design', () => {
    test.beforeEach(async ({ page }) => {
      // Mock authentication
      await page.goto('http://localhost:5173');
      await page.fill('[data-testid="email"]', 'test@example.com');
      await page.fill('[data-testid="password"]', 'password123');
      await page.getByRole('button', { name: 'Sign In' }).click();
    });

    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      
      // Check that mobile navigation works
      await expect(page.getByText('Workouts')).toBeVisible();
      await page.getByText('Workouts').click();
      await expect(page).toHaveURL('/workouts');
    });

    test('should work on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      
      // Check that tablet layout works
      await expect(page.getByText('Dashboard')).toBeVisible();
      await expect(page.getByText('Workouts')).toBeVisible();
    });
  });
});



