import { initializeApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  User,
  updateProfile,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
  FacebookAuthProvider,
  TwitterAuthProvider,
  GithubAuthProvider,
  OAuthProvider,
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc,
  addDoc,
  getDocs,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAvvRYbE65HwGrTx5aooVagW-qjRIEY_mY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "emmanuel-s-app.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "emmanuel-s-app",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "emmanuel-s-app.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "640082867271",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:640082867271:web:684f27b9a8be237820ed62",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-FCTB5LXFWH"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Debug: Log Firebase initialization
console.log('🔥 Firebase initialized:', {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain,
  app: app.name
});

// Configure auth providers
const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();
const twitterProvider = new TwitterAuthProvider();
const githubProvider = new GithubAuthProvider();
const microsoftProvider = new OAuthProvider('microsoft.com');

// Configure provider scopes
googleProvider.addScope('profile');
googleProvider.addScope('email');
facebookProvider.addScope('email');
microsoftProvider.addScope('user.read');

// User interface
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  preferences: {
    units: 'metric' | 'imperial';
    notifications: {
      workoutReminders: boolean;
      goalUpdates: boolean;
      socialActivity: boolean;
      weeklyReports: boolean;
    };
    privacy: 'public' | 'friends' | 'private';
    theme: 'light' | 'dark' | 'system';
    language: string;
  };
  stats: {
    totalWorkouts: number;
    totalCaloriesBurned: number;
    streakDays: number;
    longestStreak: number;
    joinDate: string;
    lastActiveDate: string;
    level: number;
    experiencePoints: number;
  };
  subscription: {
    plan: 'free' | 'premium' | 'pro';
    status: 'active' | 'cancelled' | 'expired';
    expiresAt?: string;
  };
}

// Authentication service class
export class AuthService {
  private static instance: AuthService;
  private currentUser: User | null = null;
  private authStateListeners: ((user: User | null) => void)[] = [];

  private constructor() {
    // Listen to auth state changes
    onAuthStateChanged(auth, (user) => {
      this.currentUser = user;
      this.authStateListeners.forEach(listener => listener(user));
    });
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // Auth state listener
  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    this.authStateListeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.authStateListeners.indexOf(callback);
      if (index > -1) {
        this.authStateListeners.splice(index, 1);
      }
    };
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Sign in with email and password
  async signInWithEmail(email: string, password: string): Promise<UserProfile> {
    try {
      console.log('🔐 Attempting email sign-in:', { email });
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Authentication timeout')), 10000)
      );
      
      const authPromise = signInWithEmailAndPassword(auth, email, password);
      const userCredential = await Promise.race([authPromise, timeoutPromise]) as any;
      
      const user = userCredential.user;
      console.log('✅ Email sign-in successful:', { uid: user.uid, email: user.email });
      
      // Update last active date
      await this.updateUserLastActive(user.uid);
      
      return await this.getUserProfile(user.uid);
    } catch (error: any) {
      console.error('❌ Email sign-in failed:', error);
      throw this.handleAuthError(error);
    }
  }

  // Sign up with email and password
  async signUpWithEmail(email: string, password: string, displayName: string): Promise<UserProfile> {
    try {
      console.log('📝 Attempting email sign-up:', { email, displayName });
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Authentication timeout')), 15000)
      );
      
      const authPromise = createUserWithEmailAndPassword(auth, email, password);
      const userCredential = await Promise.race([authPromise, timeoutPromise]) as any;
      
      const user = userCredential.user;
      console.log('✅ Email sign-up successful:', { uid: user.uid, email: user.email });

      // Update user profile
      await updateProfile(user, { displayName });

      // Send email verification
      await sendEmailVerification(user);

      // Create user profile in Firestore
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email!,
        displayName,
        photoURL: user.photoURL || undefined,
        emailVerified: user.emailVerified,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        preferences: {
          units: 'metric',
          notifications: {
            workoutReminders: true,
            goalUpdates: true,
            socialActivity: true,
            weeklyReports: true,
          },
          privacy: 'public',
          theme: 'system',
          language: 'en',
        },
        stats: {
          totalWorkouts: 0,
          totalCaloriesBurned: 0,
          streakDays: 0,
          longestStreak: 0,
          joinDate: new Date().toISOString(),
          lastActiveDate: new Date().toISOString(),
          level: 1,
          experiencePoints: 0,
        },
        subscription: {
          plan: 'free',
          status: 'active',
        },
      };

      console.log('💾 Creating user profile in Firestore:', userProfile);
      await setDoc(doc(db, 'users', user.uid), userProfile);
      console.log('✅ User profile created successfully');

      return userProfile;
    } catch (error: any) {
      console.error('❌ Email sign-up failed:', error);
      throw this.handleAuthError(error);
    }
  }

  // Sign in with Google
  async signInWithGoogle(): Promise<UserProfile> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // Create new user profile
        const userProfile: UserProfile = {
          uid: user.uid,
          email: user.email!,
          displayName: user.displayName || 'User',
          photoURL: user.photoURL || undefined,
          emailVerified: user.emailVerified,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          preferences: {
            units: 'metric',
            notifications: {
              workoutReminders: true,
              goalUpdates: true,
              socialActivity: true,
              weeklyReports: true,
            },
            privacy: 'public',
            theme: 'system',
            language: 'en',
          },
          stats: {
            totalWorkouts: 0,
            totalCaloriesBurned: 0,
            streakDays: 0,
            longestStreak: 0,
            joinDate: new Date().toISOString(),
            lastActiveDate: new Date().toISOString(),
            level: 1,
            experiencePoints: 0,
          },
          subscription: {
            plan: 'free',
            status: 'active',
          },
        };

        await setDoc(doc(db, 'users', user.uid), userProfile);
      } else {
        // Update last active date
        await this.updateUserLastActive(user.uid);
      }

      return await this.getUserProfile(user.uid);
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  // Sign in with Facebook
  async signInWithFacebook(): Promise<UserProfile> {
    try {
      const result = await signInWithPopup(auth, facebookProvider);
      const user = result.user;

      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // Create new user profile
        const userProfile: UserProfile = {
          uid: user.uid,
          email: user.email!,
          displayName: user.displayName || 'User',
          photoURL: user.photoURL || undefined,
          emailVerified: user.emailVerified,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          preferences: {
            units: 'metric',
            notifications: {
              workoutReminders: true,
              goalUpdates: true,
              socialActivity: true,
              weeklyReports: true,
            },
            privacy: 'public',
            theme: 'system',
            language: 'en',
          },
          stats: {
            totalWorkouts: 0,
            totalCaloriesBurned: 0,
            streakDays: 0,
            longestStreak: 0,
            joinDate: new Date().toISOString(),
            lastActiveDate: new Date().toISOString(),
            level: 1,
            experiencePoints: 0,
          },
          subscription: {
            plan: 'free',
            status: 'active',
          },
        };

        await setDoc(doc(db, 'users', user.uid), userProfile);
      } else {
        // Update last active date
        await this.updateUserLastActive(user.uid);
      }

      return await this.getUserProfile(user.uid);
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  // Sign in with Microsoft
  async signInWithMicrosoft(): Promise<UserProfile> {
    try {
      const result = await signInWithPopup(auth, microsoftProvider);
      const user = result.user;

      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // Create new user profile
        const userProfile: UserProfile = {
          uid: user.uid,
          email: user.email!,
          displayName: user.displayName || 'User',
          photoURL: user.photoURL || undefined,
          emailVerified: user.emailVerified,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          preferences: {
            units: 'metric',
            notifications: {
              workoutReminders: true,
              goalUpdates: true,
              socialActivity: true,
              weeklyReports: true,
            },
            privacy: 'public',
            theme: 'system',
            language: 'en',
          },
          stats: {
            totalWorkouts: 0,
            totalCaloriesBurned: 0,
            streakDays: 0,
            longestStreak: 0,
            joinDate: new Date().toISOString(),
            lastActiveDate: new Date().toISOString(),
            level: 1,
            experiencePoints: 0,
          },
          subscription: {
            plan: 'free',
            status: 'active',
          },
        };

        await setDoc(doc(db, 'users', user.uid), userProfile);
      } else {
        // Update last active date
        await this.updateUserLastActive(user.uid);
      }

      return await this.getUserProfile(user.uid);
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  // Sign out
  async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  // Get user profile from Firestore
  async getUserProfile(uid: string): Promise<UserProfile> {
    try {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (!userDoc.exists()) {
        throw new Error('User profile not found');
      }
      return userDoc.data() as UserProfile;
    } catch (error: any) {
      throw new Error(`Failed to get user profile: ${error.message}`);
    }
  }

  // Update user profile
  async updateUserProfile(uid: string, updates: Partial<UserProfile>): Promise<void> {
    try {
      await updateDoc(doc(db, 'users', uid), {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (error: any) {
      throw new Error(`Failed to update user profile: ${error.message}`);
    }
  }

  // Update user last active date
  private async updateUserLastActive(uid: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'users', uid), {
        'stats.lastActiveDate': new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Failed to update last active date:', error);
    }
  }

  // Workout methods
  async createWorkout(workoutData: any): Promise<string> {
    try {
      console.log('💪 Creating workout:', workoutData.name);
      
      if (!this.currentUser) {
        throw new Error('User must be authenticated to create workouts');
      }

      const workout = {
        ...workoutData,
        userId: this.currentUser.uid,
        createdAt: new Date(),
        updatedAt: new Date(),
        completedAt: null,
      };

      const docRef = await addDoc(collection(db, 'workouts'), workout);
      console.log('✅ Workout created with ID:', docRef.id);
      
      return docRef.id;
    } catch (error: any) {
      console.error('❌ Failed to create workout:', error);
      throw new Error(`Failed to create workout: ${error.message}`);
    }
  }

  async getUserWorkouts(): Promise<any[]> {
    try {
      console.log('📋 Fetching user workouts');
      
      if (!this.currentUser) {
        throw new Error('User must be authenticated to fetch workouts');
      }

      const workoutsRef = collection(db, 'workouts');
      const q = query(
        workoutsRef,
        where('userId', '==', this.currentUser.uid)
        // Temporarily removed orderBy to avoid index requirement
        // orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const workouts = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        completedAt: doc.data().completedAt?.toDate(),
      }));

      // Sort by createdAt descending (newest first)
      workouts.sort((a, b) => {
        if (!a.createdAt || !b.createdAt) return 0;
        return b.createdAt.getTime() - a.createdAt.getTime();
      });

      console.log('✅ Fetched workouts:', workouts.length);
      return workouts;
    } catch (error: any) {
      console.error('❌ Failed to fetch workouts:', error);
      throw new Error(`Failed to fetch workouts: ${error.message}`);
    }
  }

  async updateWorkout(workoutId: string, updates: any): Promise<void> {
    try {
      console.log('✏️ Updating workout:', workoutId);
      
      if (!this.currentUser) {
        throw new Error('User must be authenticated to update workouts');
      }

      const workoutRef = doc(db, 'workouts', workoutId);
      await updateDoc(workoutRef, {
        ...updates,
        updatedAt: new Date(),
      });

      console.log('✅ Workout updated successfully');
    } catch (error: any) {
      console.error('❌ Failed to update workout:', error);
      throw new Error(`Failed to update workout: ${error.message}`);
    }
  }

  async deleteWorkout(workoutId: string): Promise<void> {
    try {
      console.log('🗑️ Deleting workout:', workoutId);
      
      if (!this.currentUser) {
        throw new Error('User must be authenticated to delete workouts');
      }

      const workoutRef = doc(db, 'workouts', workoutId);
      await deleteDoc(workoutRef);

      console.log('✅ Workout deleted successfully');
    } catch (error: any) {
      console.error('❌ Failed to delete workout:', error);
      throw new Error(`Failed to delete workout: ${error.message}`);
    }
  }

  async completeWorkout(workoutId: string, completionData: any): Promise<void> {
    try {
      console.log('🏁 Completing workout:', workoutId);
      
      if (!this.currentUser) {
        throw new Error('User must be authenticated to complete workouts');
      }

      const workoutRef = doc(db, 'workouts', workoutId);
      await updateDoc(workoutRef, {
        ...completionData,
        completedAt: new Date(),
        updatedAt: new Date(),
      });

      console.log('✅ Workout completed successfully');
    } catch (error: any) {
      console.error('❌ Failed to complete workout:', error);
      throw new Error(`Failed to complete workout: ${error.message}`);
    }
  }

  // Handle authentication errors
  private handleAuthError(error: any): Error {
    let message = 'An unexpected error occurred';
    
    switch (error.code) {
      case 'auth/user-not-found':
        message = 'No user found with this email address';
        break;
      case 'auth/wrong-password':
        message = 'Incorrect password';
        break;
      case 'auth/email-already-in-use':
        message = 'An account with this email already exists';
        break;
      case 'auth/weak-password':
        message = 'Password should be at least 6 characters';
        break;
      case 'auth/invalid-email':
        message = 'Invalid email address';
        break;
      case 'auth/user-disabled':
        message = 'This account has been disabled';
        break;
      case 'auth/too-many-requests':
        message = 'Too many failed attempts. Please try again later';
        break;
      case 'auth/network-request-failed':
        message = 'Network error. Please check your connection';
        break;
      case 'auth/popup-closed-by-user':
        message = 'Sign-in popup was closed';
        break;
      case 'auth/cancelled-popup-request':
        message = 'Sign-in was cancelled';
        break;
      case 'auth/popup-blocked':
        message = 'Popup was blocked by browser. Please allow popups';
        break;
      default:
        message = error.message || message;
    }
    
    return new Error(message);
  }
}

// Export singleton instance
export const authService = AuthService.getInstance();

// Export Firebase app
export default app;
