import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  startAfter,
  Timestamp,
  DocumentSnapshot,
  QueryDocumentSnapshot,
  Firestore,
  writeBatch,
  runTransaction,
  increment,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { 
  Workout, 
  Goal, 
  Challenge, 
  SocialPost, 
  User,
  CreateWorkout,
  CreateGoal,
  CreateChallenge,
  CreateSocialPost,
} from './schemas';

export class FirestoreService {
  constructor(private db: Firestore) {}

  // Workout operations
  async createWorkout(userId: string, workoutData: CreateWorkout): Promise<string> {
    try {
      const workoutRef = await addDoc(collection(this.db, 'workouts'), {
        ...workoutData,
        userId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        status: 'completed',
        completedAt: Timestamp.now(),
      });
      
      // Update user stats
      await this.updateUserStats(userId, {
        totalWorkouts: increment(1),
        totalCaloriesBurned: increment(workoutData.caloriesBurned || 0),
        lastActiveDate: Timestamp.now(),
      });
      
      return workoutRef.id;
    } catch (error) {
      console.error('Error creating workout:', error);
      throw new Error(`Failed to create workout: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getWorkout(workoutId: string): Promise<Workout | null> {
    const workoutDoc = await getDoc(doc(this.db, 'workouts', workoutId));
    if (!workoutDoc.exists()) return null;
    
    return { id: workoutDoc.id, ...workoutDoc.data() } as Workout;
  }

  async getUserWorkouts(
    userId: string, 
    options: {
      limit?: number;
      category?: string;
      startAfter?: DocumentSnapshot;
    } = {}
  ): Promise<{ workouts: Workout[]; lastDoc?: DocumentSnapshot }> {
    let q = query(
      collection(this.db, 'workouts'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    if (options.category) {
      q = query(q, where('category', '==', options.category));
    }

    if (options.limit) {
      q = query(q, limit(options.limit));
    }

    if (options.startAfter) {
      q = query(q, startAfter(options.startAfter));
    }

    const snapshot = await getDocs(q);
    const workouts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Workout[];

    return {
      workouts,
      lastDoc: snapshot.docs[snapshot.docs.length - 1],
    };
  }

  async updateWorkout(workoutId: string, updates: Partial<Workout>): Promise<void> {
    await updateDoc(doc(this.db, 'workouts', workoutId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  }

  async deleteWorkout(workoutId: string): Promise<void> {
    await deleteDoc(doc(this.db, 'workouts', workoutId));
  }

  // Goal operations
  async createGoal(userId: string, goalData: CreateGoal): Promise<string> {
    const goalRef = await addDoc(collection(this.db, 'goals'), {
      ...goalData,
      userId,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      progress: {
        daily: [],
        weekly: [],
        monthly: [],
        lastUpdated: Timestamp.now(),
      },
    });
    return goalRef.id;
  }

  async getUserGoals(userId: string): Promise<Goal[]> {
    const q = query(
      collection(this.db, 'goals'),
      where('userId', '==', userId),
      where('isActive', '==', true),
      orderBy('endDate', 'asc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Goal[];
  }

  async updateGoal(goalId: string, updates: Partial<Goal>): Promise<void> {
    await updateDoc(doc(this.db, 'goals', goalId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  }

  // Challenge operations
  async createChallenge(challengeData: CreateChallenge): Promise<string> {
    const challengeRef = await addDoc(collection(this.db, 'challenges'), {
      ...challengeData,
      participants: [],
      leaderboard: [],
      metadata: {
        totalParticipants: 0,
        averageScore: 0,
        difficulty: 'medium',
        category: 'general',
      },
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return challengeRef.id;
  }

  async getActiveChallenges(): Promise<Challenge[]> {
    const q = query(
      collection(this.db, 'challenges'),
      where('isActive', '==', true),
      where('isPublic', '==', true),
      orderBy('startDate', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Challenge[];
  }

  // Social post operations
  async createSocialPost(userId: string, postData: CreateSocialPost): Promise<string> {
    const postRef = await addDoc(collection(this.db, 'social'), {
      ...postData,
      userId,
      likes: [],
      comments: [],
      shares: 0,
      metadata: {
        viewCount: 0,
        engagementScore: 0,
        isPinned: false,
        isPromoted: false,
      },
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return postRef.id;
  }

  async getSocialFeed(options: {
    limit?: number;
    privacy?: string;
    startAfter?: DocumentSnapshot;
  } = {}): Promise<{ posts: SocialPost[]; lastDoc?: DocumentSnapshot }> {
    let q = query(
      collection(this.db, 'social'),
      orderBy('createdAt', 'desc')
    );

    if (options.privacy) {
      q = query(q, where('privacy', '==', options.privacy));
    }

    if (options.limit) {
      q = query(q, limit(options.limit));
    }

    if (options.startAfter) {
      q = query(q, startAfter(options.startAfter));
    }

    const snapshot = await getDocs(q);
    const posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as SocialPost[];

    return {
      posts,
      lastDoc: snapshot.docs[snapshot.docs.length - 1],
    };
  }

  // User operations
  async getUser(userId: string): Promise<User | null> {
    const userDoc = await getDoc(doc(this.db, 'users', userId));
    if (!userDoc.exists()) return null;
    
    return { uid: userDoc.id, ...userDoc.data() } as User;
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<void> {
    try {
      await updateDoc(doc(this.db, 'users', userId), {
        ...updates,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      console.error('Error updating user:', error);
      throw new Error(`Failed to update user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // User stats operations
  async updateUserStats(userId: string, stats: Record<string, any>): Promise<void> {
    try {
      const userRef = doc(this.db, 'users', userId);
      await updateDoc(userRef, {
        'stats': stats,
        updatedAt: Timestamp.now(),
      });
    } catch (error) {
      console.error('Error updating user stats:', error);
      throw new Error(`Failed to update user stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Analytics operations
  async getUserAnalytics(userId: string, period: 'week' | 'month' | 'year' = 'week'): Promise<any> {
    try {
      const now = new Date();
      const startDate = this.getPeriodStartDate(now, period);
      
      const q = query(
        collection(this.db, 'workouts'),
        where('userId', '==', userId),
        where('createdAt', '>=', Timestamp.fromDate(startDate)),
        orderBy('createdAt', 'desc')
      );

      const snapshot = await getDocs(q);
      const workouts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Workout[];

      return this.calculateAnalytics(workouts, period);
    } catch (error) {
      console.error('Error getting user analytics:', error);
      throw new Error(`Failed to get analytics: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Social operations
  async likePost(postId: string, userId: string): Promise<void> {
    try {
      const postRef = doc(this.db, 'social', postId);
      await updateDoc(postRef, {
        likes: arrayUnion(userId),
        'metadata.engagementScore': increment(1),
      });
    } catch (error) {
      console.error('Error liking post:', error);
      throw new Error(`Failed to like post: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async unlikePost(postId: string, userId: string): Promise<void> {
    try {
      const postRef = doc(this.db, 'social', postId);
      await updateDoc(postRef, {
        likes: arrayRemove(userId),
        'metadata.engagementScore': increment(-1),
      });
    } catch (error) {
      console.error('Error unliking post:', error);
      throw new Error(`Failed to unlike post: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Challenge operations
  async joinChallenge(challengeId: string, userId: string): Promise<void> {
    try {
      const challengeRef = doc(this.db, 'challenges', challengeId);
      await updateDoc(challengeRef, {
        participants: arrayUnion(userId),
        'metadata.totalParticipants': increment(1),
      });
    } catch (error) {
      console.error('Error joining challenge:', error);
      throw new Error(`Failed to join challenge: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Batch operations
  async createWorkoutWithGoals(userId: string, workoutData: CreateWorkout, goalIds: string[]): Promise<string> {
    try {
      return await runTransaction(this.db, async (transaction) => {
        // Create workout
        const workoutRef = doc(collection(this.db, 'workouts'));
        transaction.set(workoutRef, {
          ...workoutData,
          userId,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
          status: 'completed',
          completedAt: Timestamp.now(),
        });

        // Update goals progress
        for (const goalId of goalIds) {
          const goalRef = doc(this.db, 'goals', goalId);
          transaction.update(goalRef, {
            'progress.daily': arrayUnion({
              date: Timestamp.now(),
              value: workoutData.caloriesBurned || 0,
              workoutId: workoutRef.id,
            }),
            updatedAt: Timestamp.now(),
          });
        }

        // Update user stats
        const userRef = doc(this.db, 'users', userId);
        transaction.update(userRef, {
          'stats.totalWorkouts': increment(1),
          'stats.totalCaloriesBurned': increment(workoutData.caloriesBurned || 0),
          'stats.lastActiveDate': Timestamp.now(),
          updatedAt: Timestamp.now(),
        });

        return workoutRef.id;
      });
    } catch (error) {
      console.error('Error creating workout with goals:', error);
      throw new Error(`Failed to create workout with goals: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Workout templates
  async getWorkoutTemplates(options: {
    limit?: number;
    category?: string;
  } = {}): Promise<{ workouts: Workout[]; lastDoc?: DocumentSnapshot }> {
    let q = query(
      collection(this.db, 'workouts'),
      where('isTemplate', '==', true),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc')
    );

    if (options.category) {
      q = query(q, where('category', '==', options.category));
    }

    if (options.limit) {
      q = query(q, limit(options.limit));
    }

    const snapshot = await getDocs(q);
    const workouts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Workout[];

    return {
      workouts,
      lastDoc: snapshot.docs[snapshot.docs.length - 1],
    };
  }

  // Social operations
  async commentOnPost(postId: string, userId: string, content: string): Promise<void> {
    const comment = {
      id: `${Date.now()}_${userId}`,
      userId,
      content,
      likes: [],
      replies: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const postRef = doc(this.db, 'social', postId);
    await updateDoc(postRef, {
      comments: arrayUnion(comment),
      'metadata.engagementScore': increment(1),
      updatedAt: Timestamp.now(),
    });
  }

  // User stats
  async getUserStats(userId: string): Promise<any> {
    try {
      const user = await this.getUser(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Get recent workouts for calculations
      const recentWorkouts = await this.getUserWorkouts(userId, { limit: 100 });
      
      // Calculate stats
      const totalWorkouts = recentWorkouts.workouts.length;
      const totalCaloriesBurned = recentWorkouts.workouts.reduce(
        (sum, w) => sum + (w.caloriesBurned || 0), 0
      );
      const totalDuration = recentWorkouts.workouts.reduce(
        (sum, w) => sum + (w.duration || 0), 0
      );
      const avgDuration = totalWorkouts > 0 ? totalDuration / totalWorkouts : 0;

      // Calculate favorite category
      const categoryCounts = recentWorkouts.workouts.reduce((acc, workout) => {
        const category = workout.category || 'other';
        acc[category] = (acc[category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const favoriteCategory = Object.entries(categoryCounts)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'strength';

      // Calculate streak (simplified)
      const activeStreak = this.calculateStreak(recentWorkouts.workouts);

      return {
        totalWorkouts,
        totalCaloriesBurned,
        activeStreak,
        goalsCompleted: 0, // This would need to be calculated from goals
        averageWorkoutDuration: Math.round(avgDuration),
        favoriteCategory,
        level: user.stats.level || 1,
        experiencePoints: user.stats.experiencePoints || 0,
      };
    } catch (error) {
      console.error('Error getting user stats:', error);
      throw new Error(`Failed to get user stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Helper methods
  private getPeriodStartDate(now: Date, period: 'week' | 'month' | 'year'): Date {
    const start = new Date(now);
    
    switch (period) {
      case 'week':
        start.setDate(now.getDate() - 7);
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        start.setFullYear(now.getFullYear() - 1);
        break;
    }
    
    return start;
  }

  private calculateAnalytics(workouts: Workout[], period: string): any {
    const totalWorkouts = workouts.length;
    const totalCalories = workouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
    const totalDuration = workouts.reduce((sum, w) => sum + (w.duration || 0), 0);
    const avgDuration = totalWorkouts > 0 ? totalDuration / totalWorkouts : 0;
    
    // Group by category
    const categoryStats = workouts.reduce((acc, workout) => {
      const category = workout.category || 'other';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      period,
      totalWorkouts,
      totalCalories,
      totalDuration,
      avgDuration,
      categoryStats,
      workouts: workouts.map(w => ({
        id: w.id,
        name: w.name,
        category: w.category,
        caloriesBurned: w.caloriesBurned,
        duration: w.duration,
        createdAt: w.createdAt,
      })),
    };
  }

  private calculateStreak(workouts: Workout[]): number {
    if (workouts.length === 0) return 0;

    // Sort workouts by date (most recent first)
    const sortedWorkouts = workouts.sort((a, b) => 
      b.createdAt.getTime() - a.createdAt.getTime()
    );

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const workout of sortedWorkouts) {
      const workoutDate = new Date(workout.createdAt);
      workoutDate.setHours(0, 0, 0, 0);

      const daysDiff = Math.floor((currentDate.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysDiff === streak) {
        streak++;
        currentDate = workoutDate;
      } else if (daysDiff > streak) {
        break;
      }
    }

    return streak;
  }
}











