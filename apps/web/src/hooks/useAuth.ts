import { useState, useEffect, useCallback } from 'react';
import { User } from 'firebase/auth';
import { authService, UserProfile } from '@/lib/firebase';

export interface AuthState {
  user: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface AuthActions {
  signInWithEmail: (email: string, password: string) => Promise<UserProfile>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<UserProfile>;
  signInWithGoogle: () => Promise<UserProfile>;
  signInWithFacebook: () => Promise<UserProfile>;
  signInWithMicrosoft: () => Promise<UserProfile>;
  sendPasswordResetEmail: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

export function useAuth(): AuthState & AuthActions {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user profile when user changes
  useEffect(() => {
    if (user) {
      authService.getUserProfile(user.uid)
        .then(profile => {
          setUserProfile(profile);
        })
        .catch(error => {
          console.error('Failed to load user profile:', error);
          setUserProfile(null);
        });
    } else {
      setUserProfile(null);
    }
  }, [user]);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((user) => {
      setUser(user);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  // Auth actions
  const signInWithEmail = useCallback(async (email: string, password: string): Promise<UserProfile> => {
    console.log('🔐 useAuth: Starting email sign-in');
    setIsLoading(true);
    try {
      const profile = await authService.signInWithEmail(email, password);
      console.log('✅ useAuth: Email sign-in successful', profile);
      setUserProfile(profile);
      return profile;
    } catch (error) {
      console.error('❌ useAuth: Email sign-in failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string, displayName: string): Promise<UserProfile> => {
    console.log('📝 useAuth: Starting email sign-up');
    setIsLoading(true);
    try {
      const profile = await authService.signUpWithEmail(email, password, displayName);
      console.log('✅ useAuth: Email sign-up successful', profile);
      setUserProfile(profile);
      return profile;
    } catch (error) {
      console.error('❌ useAuth: Email sign-up failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const profile = await authService.signInWithGoogle();
      setUserProfile(profile);
      return profile;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signInWithFacebook = useCallback(async (): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const profile = await authService.signInWithFacebook();
      setUserProfile(profile);
      return profile;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signInWithMicrosoft = useCallback(async (): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const profile = await authService.signInWithMicrosoft();
      setUserProfile(profile);
      return profile;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendPasswordResetEmail = useCallback(async (email: string): Promise<void> => {
    await authService.sendPasswordResetEmail(email);
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.signOut();
      setUserProfile(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateUserProfile = useCallback(async (updates: Partial<UserProfile>): Promise<void> => {
    if (!user) throw new Error('No user logged in');
    
    await authService.updateUserProfile(user.uid, updates);
    
    // Update local state
    if (userProfile) {
      setUserProfile({ ...userProfile, ...updates });
    }
  }, [user, userProfile]);

  return {
    // State
    user,
    userProfile,
    isLoading,
    isAuthenticated: !!user,
    
    // Actions
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signInWithFacebook,
    signInWithMicrosoft,
    sendPasswordResetEmail,
    signOut,
    updateUserProfile,
  };
}
