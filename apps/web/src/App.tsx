import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Layout } from '@/components/Layout';
import { Login } from '@/features/Auth/Login';
import { Register } from '@/features/Auth/Register';
import { ForgotPassword } from '@/features/Auth/ForgotPassword';
import { Dashboard } from '@/features/Dashboard/Dashboard';
import { Workouts } from '@/features/Workouts/Workouts';
import { StartWorkout } from '@/features/Workouts/StartWorkout';
import { AddWorkout } from '@/features/Workouts/AddWorkout';
import { Nutrition } from '@/features/Nutrition/Nutrition';
import { Profile } from '@/features/Profile/Profile';
import { Progress } from '@/features/Progress/Progress';
import { Settings } from '@/features/Settings/Settings';
import { useAuth } from '@/hooks/useAuth';
import '@/styles/globals.css';

// Import Firebase test in development
if (import.meta.env.DEV) {
  import('@/lib/test-firebase');
}

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { user, userProfile, isLoading, signOut } = useAuth();

  // Check for saved theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
    }
  }, []);

  // Save theme preference
  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // Loading screen
  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className={`text-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Loading FitTracker...
          </p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className={isDarkMode ? 'dark' : ''}>
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={
                user ? <Navigate to="/" replace /> : 
                <Login isDarkMode={isDarkMode} />
              } 
            />
            <Route 
              path="/register" 
              element={
                user ? <Navigate to="/" replace /> : 
                <Register isDarkMode={isDarkMode} />
              } 
            />
            <Route 
              path="/forgot-password" 
              element={
                user ? <Navigate to="/" replace /> : 
                <ForgotPassword isDarkMode={isDarkMode} />
              } 
            />

            {/* Protected Routes */}
            <Route 
              path="/" 
              element={
                user ? (
                  <Layout 
                    isDarkMode={isDarkMode} 
                    toggleTheme={toggleTheme} 
                    onLogout={handleLogout}
                    user={userProfile || user}
                  >
                    <div className="container mx-auto px-4 py-8">
                      <Dashboard isDarkMode={isDarkMode} user={userProfile || user} />
                    </div>
                  </Layout>
                ) : <Navigate to="/login" replace />
              } 
            />
            <Route 
              path="/workouts" 
              element={
                user ? (
                  <Layout 
                    isDarkMode={isDarkMode} 
                    toggleTheme={toggleTheme} 
                    onLogout={handleLogout}
                    user={userProfile || user}
                  >
                    <div className="container mx-auto px-4 py-8">
                      <Workouts isDarkMode={isDarkMode} />
                    </div>
                  </Layout>
                ) : <Navigate to="/login" replace />
              } 
            />
            <Route 
              path="/workout/start" 
              element={
                user ? (
                  <StartWorkout isDarkMode={isDarkMode} />
                ) : <Navigate to="/login" replace />
              } 
            />
            <Route 
              path="/workout/add" 
              element={
                user ? (
                  <AddWorkout isDarkMode={isDarkMode} />
                ) : <Navigate to="/login" replace />
              } 
            />
            <Route 
              path="/progress" 
              element={
                user ? (
                  <Layout
                    isDarkMode={isDarkMode}
                    toggleTheme={toggleTheme}
                    onLogout={handleLogout}
                    user={userProfile || user}
                  >
                    <Progress isDarkMode={isDarkMode} />
                  </Layout>
                ) : <Navigate to="/login" replace />
              } 
            />
            <Route 
              path="/settings" 
              element={
                user ? (
                  <Layout
                    isDarkMode={isDarkMode}
                    toggleTheme={toggleTheme}
                    onLogout={handleLogout}
                    user={userProfile || user}
                  >
                    <Settings isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
                  </Layout>
                ) : <Navigate to="/login" replace />
              } 
            />
            <Route 
              path="/nutrition" 
              element={
                user ? (
                  <Layout 
                    isDarkMode={isDarkMode} 
                    toggleTheme={toggleTheme} 
                    onLogout={handleLogout}
                    user={userProfile || user}
                  >
                    <div className="container mx-auto px-4 py-8">
                      <Nutrition isDarkMode={isDarkMode} />
                    </div>
                  </Layout>
                ) : <Navigate to="/login" replace />
              } 
            />
            <Route 
              path="/profile" 
              element={
                user ? (
                  <Layout 
                    isDarkMode={isDarkMode} 
                    toggleTheme={toggleTheme} 
                    onLogout={handleLogout}
                    user={userProfile || user}
                  >
                    <Profile isDarkMode={isDarkMode} />
                  </Layout>
                ) : <Navigate to="/login" replace />
              } 
            />

            {/* Catch all route */}
            <Route 
              path="*" 
              element={<Navigate to={user ? "/" : "/login"} replace />} 
            />
          </Routes>
        </div>
      </Router>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;