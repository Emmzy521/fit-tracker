import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { Login } from './Login';

const meta: Meta<typeof Login> = {
  title: 'Features/Auth/Login',
  component: Login,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Login form component with email/password authentication and social login options.',
      },
    },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/file/login-design',
    },
  },
  argTypes: {
    isDarkMode: {
      control: 'boolean',
      description: 'Toggle dark mode theme',
    },
  },
  args: {
    isDarkMode: false,
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Default story
export const Default: Story = {
  args: {
    isDarkMode: false,
  },
};

// Dark mode story
export const DarkMode: Story = {
  args: {
    isDarkMode: true,
  },
  parameters: {
    backgrounds: { default: 'dark' },
  },
};

// Mobile viewport
export const Mobile: Story = {
  args: {
    isDarkMode: false,
  },
  parameters: {
    viewport: {
      defaultViewport: 'mobile',
    },
  },
};

// Interactive story with form interactions
export const Interactive: Story = {
  args: {
    isDarkMode: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    
    // Test form elements
    const emailInput = canvas.getByLabelText(/email/i);
    const passwordInput = canvas.getByLabelText(/password/i);
    const loginButton = canvas.getByRole('button', { name: /sign in/i });
    
    await expect(emailInput).toBeInTheDocument();
    await expect(passwordInput).toBeInTheDocument();
    await expect(loginButton).toBeInTheDocument();
    
    // Test form validation
    await userEvent.type(emailInput, 'test@example.com');
    await userEvent.type(passwordInput, 'password123');
    
    await expect(emailInput).toHaveValue('test@example.com');
    await expect(passwordInput).toHaveValue('password123');
  },
};

// Form validation states
export const ValidationStates: Story = {
  args: {
    isDarkMode: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    
    // Test empty form submission
    const loginButton = canvas.getByRole('button', { name: /sign in/i });
    await userEvent.click(loginButton);
    
    // Should show validation errors
    await expect(canvas.getByText(/email is required/i)).toBeInTheDocument();
    await expect(canvas.getByText(/password is required/i)).toBeInTheDocument();
  },
};

// Social login buttons
export const SocialLogin: Story = {
  args: {
    isDarkMode: false,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    
    // Test social login buttons
    const googleButton = canvas.getByRole('button', { name: /sign in with google/i });
    const facebookButton = canvas.getByRole('button', { name: /sign in with facebook/i });
    
    await expect(googleButton).toBeInTheDocument();
    await expect(facebookButton).toBeInTheDocument();
  },
};

// Accessibility testing
export const Accessibility: Story = {
  args: {
    isDarkMode: false,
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

// Visual regression testing
export const VisualRegression: Story = {
  args: {
    isDarkMode: false,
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
      },
    },
  },
};

// Pseudo states testing
export const PseudoStates: Story = {
  args: {
    isDarkMode: false,
  },
  parameters: {
    pseudo: {
      hover: ['button', 'a'],
      focus: ['input', 'button'],
      active: ['button'],
    },
  },
};
