import type { Meta, StoryObj } from '@storybook/react';
import { within, userEvent, expect } from '@storybook/test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';

// Visual regression test configuration
const visualRegressionConfig = {
  // Chromatic configuration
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
    // Disable animations for consistent screenshots
    disableAnimations: true,
    // Capture full page
    captureFullPage: true,
    // Delay before capture
    delay: 1000,
  },
  
  // Test parameters
  parameters: {
    // Disable interactions for visual tests
    interactions: {
      disable: true,
    },
    // Set consistent viewport
    viewport: {
      defaultViewport: 'desktop',
    },
    // Disable animations
    docs: {
      disableAnimations: true,
    },
  },
};

// Test wrapper for consistent rendering
const VisualTestWrapper = ({ children, theme = 'light' }: { children: React.ReactNode; theme?: 'light' | 'dark' }) => {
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
        <div className={`min-h-screen ${theme === 'dark' ? 'dark bg-gray-900' : 'bg-white'}`}>
          {children}
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

// Visual regression test stories
export const createVisualRegressionStories = (Component: React.ComponentType<any>, meta: Meta) => {
  const stories: StoryObj = {};

  // Light theme story
  stories.LightTheme = {
    ...meta,
    args: {
      ...meta.args,
      isDarkMode: false,
    },
    parameters: {
      ...meta.parameters,
      ...visualRegressionConfig.parameters,
      chromatic: {
        ...visualRegressionConfig.chromatic,
        modes: {
          light: { viewport: 'desktop' },
        },
      },
    },
    decorators: [
      (Story) => (
        <VisualTestWrapper theme="light">
          <Story />
        </VisualTestWrapper>
      ),
    ],
  };

  // Dark theme story
  stories.DarkTheme = {
    ...meta,
    args: {
      ...meta.args,
      isDarkMode: true,
    },
    parameters: {
      ...meta.parameters,
      ...visualRegressionConfig.parameters,
      chromatic: {
        ...visualRegressionConfig.chromatic,
        modes: {
          dark: { 
            viewport: 'desktop',
            backgrounds: { default: 'dark' }
          },
        },
      },
    },
    decorators: [
      (Story) => (
        <VisualTestWrapper theme="dark">
          <Story />
        </VisualTestWrapper>
      ),
    ],
  };

  // Mobile viewport story
  stories.Mobile = {
    ...meta,
    args: {
      ...meta.args,
      isDarkMode: false,
    },
    parameters: {
      ...meta.parameters,
      ...visualRegressionConfig.parameters,
      viewport: {
        defaultViewport: 'mobile',
      },
      chromatic: {
        ...visualRegressionConfig.chromatic,
        modes: {
          mobile: { viewport: 'mobile' },
        },
      },
    },
    decorators: [
      (Story) => (
        <VisualTestWrapper theme="light">
          <Story />
        </VisualTestWrapper>
      ),
    ],
  };

  // Tablet viewport story
  stories.Tablet = {
    ...meta,
    args: {
      ...meta.args,
      isDarkMode: false,
    },
    parameters: {
      ...meta.parameters,
      ...visualRegressionConfig.parameters,
      viewport: {
        defaultViewport: 'tablet',
      },
      chromatic: {
        ...visualRegressionConfig.chromatic,
        modes: {
          tablet: { viewport: 'tablet' },
        },
      },
    },
    decorators: [
      (Story) => (
        <VisualTestWrapper theme="light">
          <Story />
        </VisualTestWrapper>
      ),
    ],
  };

  // All viewports combined
  stories.AllViewports = {
    ...meta,
    args: {
      ...meta.args,
      isDarkMode: false,
    },
    parameters: {
      ...meta.parameters,
      ...visualRegressionConfig.parameters,
      chromatic: visualRegressionConfig.chromatic,
    },
    decorators: [
      (Story) => (
        <VisualTestWrapper theme="light">
          <Story />
        </VisualTestWrapper>
      ),
    ],
  };

  return stories;
};

// Accessibility visual tests
export const createAccessibilityVisualTests = (Component: React.ComponentType<any>, meta: Meta) => {
  return {
    AccessibilityLight: {
      ...meta,
      args: {
        ...meta.args,
        isDarkMode: false,
      },
      parameters: {
        ...meta.parameters,
        ...visualRegressionConfig.parameters,
        a11y: {
          config: {
            rules: [
              { id: 'color-contrast', enabled: true },
              { id: 'keyboard-navigation', enabled: true },
              { id: 'focus-management', enabled: true },
            ],
          },
        },
        chromatic: {
          ...visualRegressionConfig.chromatic,
          modes: {
            light: { viewport: 'desktop' },
          },
        },
      },
      decorators: [
        (Story) => (
          <VisualTestWrapper theme="light">
            <Story />
          </VisualTestWrapper>
        ),
      ],
    },
    AccessibilityDark: {
      ...meta,
      args: {
        ...meta.args,
        isDarkMode: true,
      },
      parameters: {
        ...meta.parameters,
        ...visualRegressionConfig.parameters,
        a11y: {
          config: {
            rules: [
              { id: 'color-contrast', enabled: true },
              { id: 'keyboard-navigation', enabled: true },
              { id: 'focus-management', enabled: true },
            ],
          },
        },
        chromatic: {
          ...visualRegressionConfig.chromatic,
          modes: {
            dark: { 
              viewport: 'desktop',
              backgrounds: { default: 'dark' }
            },
          },
        },
      },
      decorators: [
        (Story) => (
          <VisualTestWrapper theme="dark">
            <Story />
          </VisualTestWrapper>
        ),
      ],
    },
  };
};

// State-based visual tests
export const createStateVisualTests = (Component: React.ComponentType<any>, meta: Meta) => {
  return {
    DefaultState: {
      ...meta,
      args: {
        ...meta.args,
        isDarkMode: false,
      },
      parameters: {
        ...meta.parameters,
        ...visualRegressionConfig.parameters,
        chromatic: {
          ...visualRegressionConfig.chromatic,
          modes: {
            light: { viewport: 'desktop' },
          },
        },
      },
      decorators: [
        (Story) => (
          <VisualTestWrapper theme="light">
            <Story />
          </VisualTestWrapper>
        ),
      ],
    },
    LoadingState: {
      ...meta,
      args: {
        ...meta.args,
        isDarkMode: false,
        isLoading: true,
      },
      parameters: {
        ...meta.parameters,
        ...visualRegressionConfig.parameters,
        chromatic: {
          ...visualRegressionConfig.chromatic,
          modes: {
            light: { viewport: 'desktop' },
          },
        },
      },
      decorators: [
        (Story) => (
          <VisualTestWrapper theme="light">
            <Story />
          </VisualTestWrapper>
        ),
      ],
    },
    ErrorState: {
      ...meta,
      args: {
        ...meta.args,
        isDarkMode: false,
        error: 'Something went wrong',
      },
      parameters: {
        ...meta.parameters,
        ...visualRegressionConfig.parameters,
        chromatic: {
          ...visualRegressionConfig.chromatic,
          modes: {
            light: { viewport: 'desktop' },
          },
        },
      },
      decorators: [
        (Story) => (
          <VisualTestWrapper theme="light">
            <Story />
          </VisualTestWrapper>
        ),
      ],
    },
    EmptyState: {
      ...meta,
      args: {
        ...meta.args,
        isDarkMode: false,
        isEmpty: true,
      },
      parameters: {
        ...meta.parameters,
        ...visualRegressionConfig.parameters,
        chromatic: {
          ...visualRegressionConfig.chromatic,
          modes: {
            light: { viewport: 'desktop' },
          },
        },
      },
      decorators: [
        (Story) => (
          <VisualTestWrapper theme="light">
            <Story />
          </VisualTestWrapper>
        ),
      ],
    },
  };
};

export default {
  visualRegressionConfig,
  createVisualRegressionStories,
  createAccessibilityVisualTests,
  createStateVisualTests,
};
