import { FirestoreService } from '@fitness-tracker/database';

// Analytics Event Types
export interface AnalyticsEvent {
  eventName: string;
  userId: string;
  timestamp: Date;
  properties: Record<string, any>;
  sessionId: string;
  platform: 'web' | 'mobile' | 'api';
  version: string;
}

// User Behavior Analytics
export interface UserBehaviorAnalytics {
  // User Journey
  userJourney: {
    registration: {
      source: string;
      method: string;
      completionTime: number;
      dropoffPoints: string[];
    };
    onboarding: {
      stepsCompleted: number;
      totalSteps: number;
      completionRate: number;
      timeToComplete: number;
      skippedSteps: string[];
    };
    firstWorkout: {
      timeToFirstWorkout: number;
      workoutType: string;
      completionRate: number;
      satisfaction: number;
    };
  };
  
  // Feature Usage
  featureUsage: {
    featureName: string;
    totalUsers: number;
    activeUsers: number;
    adoptionRate: number;
    usageFrequency: number;
    userSatisfaction: number;
    retentionImpact: number;
  }[];
  
  // Engagement Metrics
  engagement: {
    sessionDuration: number;
    sessionsPerWeek: number;
    featuresUsedPerSession: number;
    timeBetweenSessions: number;
    engagementScore: number;
  };
}

// Business Metrics
export interface BusinessMetrics {
  // User Acquisition
  acquisition: {
    newUsers: number;
    acquisitionCost: number;
    acquisitionChannels: {
      organic: number;
      paid: number;
      referral: number;
      direct: number;
    };
    conversionRate: number;
  };
  
  // User Retention
  retention: {
    day1: number;
    day7: number;
    day30: number;
    day90: number;
    cohortAnalysis: CohortData[];
  };
  
  // Revenue Metrics
  revenue: {
    monthlyRecurringRevenue: number;
    averageRevenuePerUser: number;
    customerLifetimeValue: number;
    conversionToPremium: number;
    churnRate: number;
  };
  
  // Product Metrics
  product: {
    workoutsCompleted: number;
    goalsCreated: number;
    goalsCompleted: number;
    socialInteractions: number;
    featureAdoption: FeatureAdoption[];
  };
}

// Cohort Analysis
export interface CohortData {
  cohortMonth: string;
  cohortSize: number;
  retentionRates: {
    month1: number;
    month2: number;
    month3: number;
    month6: number;
    month12: number;
  };
  revenue: {
    month1: number;
    month2: number;
    month3: number;
    month6: number;
    month12: number;
  };
}

// Feature Adoption Analysis
export interface FeatureAdoption {
  featureName: string;
  totalUsers: number;
  adoptedUsers: number;
  adoptionRate: number;
  timeToAdoption: number;
  retentionImpact: number;
  satisfactionScore: number;
}

// A/B Testing Framework
export interface ABTest {
  id: string;
  name: string;
  description: string;
  hypothesis: string;
  status: 'draft' | 'running' | 'completed' | 'cancelled';
  variants: {
    control: {
      name: string;
      weight: number;
      users: number;
    };
    treatment: {
      name: string;
      weight: number;
      users: number;
    };
  };
  metrics: {
    primary: string;
    secondary: string[];
  };
  targetAudience: {
    userSegments: string[];
    minUsers: number;
  };
  duration: number;
  startDate: Date;
  endDate: Date;
  results?: ABTestResults;
}

export interface ABTestResults {
  statisticalSignificance: number;
  primaryMetricImpact: number;
  confidenceInterval: [number, number];
  variantResults: {
    control: MetricResults;
    treatment: MetricResults;
  };
  recommendation: 'implement' | 'reject' | 'extend';
}

export interface MetricResults {
  value: number;
  sampleSize: number;
  confidenceInterval: [number, number];
}

// Analytics Service
export class AnalyticsService {
  constructor(private db: FirestoreService) {}

  // Track user events
  async trackEvent(event: AnalyticsEvent): Promise<void> {
    try {
      // Store event in Firestore
      await this.db.createAnalyticsEvent(event);
      
      // Update real-time metrics
      await this.updateRealTimeMetrics(event);
      
      // Update user behavior tracking
      await this.updateUserBehavior(event);
      
    } catch (error) {
      console.error('Error tracking event:', error);
      // Don't throw - analytics failures shouldn't break the app
    }
  }

  // Get user behavior analytics
  async getUserBehaviorAnalytics(userId: string, period: 'week' | 'month' | 'year' = 'month'): Promise<UserBehaviorAnalytics> {
    try {
      const events = await this.db.getUserEvents(userId, period);
      
      return {
        userJourney: this.analyzeUserJourney(events),
        featureUsage: this.analyzeFeatureUsage(events),
        engagement: this.analyzeEngagement(events),
      };
    } catch (error) {
      console.error('Error getting user behavior analytics:', error);
      throw error;
    }
  }

  // Get business metrics
  async getBusinessMetrics(period: 'week' | 'month' | 'quarter' | 'year' = 'month'): Promise<BusinessMetrics> {
    try {
      const [acquisition, retention, revenue, product] = await Promise.all([
        this.getAcquisitionMetrics(period),
        this.getRetentionMetrics(period),
        this.getRevenueMetrics(period),
        this.getProductMetrics(period),
      ]);

      return {
        acquisition,
        retention,
        revenue,
        product,
      };
    } catch (error) {
      console.error('Error getting business metrics:', error);
      throw error;
    }
  }

  // Run A/B test
  async runABTest(test: ABTest): Promise<void> {
    try {
      // Validate test configuration
      this.validateABTest(test);
      
      // Assign users to variants
      await this.assignUsersToVariants(test);
      
      // Start tracking metrics
      await this.startABTestTracking(test);
      
      // Store test configuration
      await this.db.createABTest(test);
      
    } catch (error) {
      console.error('Error running A/B test:', error);
      throw error;
    }
  }

  // Analyze A/B test results
  async analyzeABTestResults(testId: string): Promise<ABTestResults> {
    try {
      const test = await this.db.getABTest(testId);
      if (!test) {
        throw new Error('A/B test not found');
      }

      const results = await this.calculateABTestResults(test);
      
      // Update test with results
      await this.db.updateABTest(testId, { results });
      
      return results;
    } catch (error) {
      console.error('Error analyzing A/B test results:', error);
      throw error;
    }
  }

  // Get cohort analysis
  async getCohortAnalysis(): Promise<CohortData[]> {
    try {
      const cohorts = await this.db.getCohortData();
      return cohorts.map(cohort => this.calculateCohortMetrics(cohort));
    } catch (error) {
      console.error('Error getting cohort analysis:', error);
      throw error;
    }
  }

  // Get feature adoption analysis
  async getFeatureAdoptionAnalysis(): Promise<FeatureAdoption[]> {
    try {
      const features = await this.db.getFeatureUsageData();
      return features.map(feature => this.calculateFeatureAdoption(feature));
    } catch (error) {
      console.error('Error getting feature adoption analysis:', error);
      throw error;
    }
  }

  // Private helper methods
  private analyzeUserJourney(events: AnalyticsEvent[]): UserBehaviorAnalytics['userJourney'] {
    // Implementation for analyzing user journey
    return {
      registration: {
        source: 'unknown',
        method: 'email',
        completionTime: 0,
        dropoffPoints: [],
      },
      onboarding: {
        stepsCompleted: 0,
        totalSteps: 0,
        completionRate: 0,
        timeToComplete: 0,
        skippedSteps: [],
      },
      firstWorkout: {
        timeToFirstWorkout: 0,
        workoutType: 'unknown',
        completionRate: 0,
        satisfaction: 0,
      },
    };
  }

  private analyzeFeatureUsage(events: AnalyticsEvent[]): UserBehaviorAnalytics['featureUsage'] {
    // Implementation for analyzing feature usage
    return [];
  }

  private analyzeEngagement(events: AnalyticsEvent[]): UserBehaviorAnalytics['engagement'] {
    // Implementation for analyzing engagement
    return {
      sessionDuration: 0,
      sessionsPerWeek: 0,
      featuresUsedPerSession: 0,
      timeBetweenSessions: 0,
      engagementScore: 0,
    };
  }

  private async getAcquisitionMetrics(period: string): Promise<BusinessMetrics['acquisition']> {
    // Implementation for getting acquisition metrics
    return {
      newUsers: 0,
      acquisitionCost: 0,
      acquisitionChannels: {
        organic: 0,
        paid: 0,
        referral: 0,
        direct: 0,
      },
      conversionRate: 0,
    };
  }

  private async getRetentionMetrics(period: string): Promise<BusinessMetrics['retention']> {
    // Implementation for getting retention metrics
    return {
      day1: 0,
      day7: 0,
      day30: 0,
      day90: 0,
      cohortAnalysis: [],
    };
  }

  private async getRevenueMetrics(period: string): Promise<BusinessMetrics['revenue']> {
    // Implementation for getting revenue metrics
    return {
      monthlyRecurringRevenue: 0,
      averageRevenuePerUser: 0,
      customerLifetimeValue: 0,
      conversionToPremium: 0,
      churnRate: 0,
    };
  }

  private async getProductMetrics(period: string): Promise<BusinessMetrics['product']> {
    // Implementation for getting product metrics
    return {
      workoutsCompleted: 0,
      goalsCreated: 0,
      goalsCompleted: 0,
      socialInteractions: 0,
      featureAdoption: [],
    };
  }

  private validateABTest(test: ABTest): void {
    if (test.variants.control.weight + test.variants.treatment.weight !== 100) {
      throw new Error('Variant weights must sum to 100%');
    }
    
    if (test.targetAudience.minUsers < 100) {
      throw new Error('Minimum 100 users required for statistical significance');
    }
  }

  private async assignUsersToVariants(test: ABTest): Promise<void> {
    // Implementation for assigning users to variants
  }

  private async startABTestTracking(test: ABTest): Promise<void> {
    // Implementation for starting A/B test tracking
  }

  private async calculateABTestResults(test: ABTest): Promise<ABTestResults> {
    // Implementation for calculating A/B test results
    return {
      statisticalSignificance: 0,
      primaryMetricImpact: 0,
      confidenceInterval: [0, 0],
      variantResults: {
        control: { value: 0, sampleSize: 0, confidenceInterval: [0, 0] },
        treatment: { value: 0, sampleSize: 0, confidenceInterval: [0, 0] },
      },
      recommendation: 'extend',
    };
  }

  private calculateCohortMetrics(cohort: any): CohortData {
    // Implementation for calculating cohort metrics
    return {
      cohortMonth: '',
      cohortSize: 0,
      retentionRates: {
        month1: 0,
        month2: 0,
        month3: 0,
        month6: 0,
        month12: 0,
      },
      revenue: {
        month1: 0,
        month2: 0,
        month3: 0,
        month6: 0,
        month12: 0,
      },
    };
  }

  private calculateFeatureAdoption(feature: any): FeatureAdoption {
    // Implementation for calculating feature adoption
    return {
      featureName: '',
      totalUsers: 0,
      adoptedUsers: 0,
      adoptionRate: 0,
      timeToAdoption: 0,
      retentionImpact: 0,
      satisfactionScore: 0,
    };
  }

  private async updateRealTimeMetrics(event: AnalyticsEvent): Promise<void> {
    // Implementation for updating real-time metrics
  }

  private async updateUserBehavior(event: AnalyticsEvent): Promise<void> {
    // Implementation for updating user behavior tracking
  }
}

// Analytics Dashboard Data
export interface AnalyticsDashboard {
  // Real-time metrics
  realTimeMetrics: {
    activeUsers: number;
    workoutsInProgress: number;
    newRegistrations: number;
    supportTickets: number;
  };
  
  // Key performance indicators
  kpis: {
    userAcquisition: {
      newUsers: number;
      acquisitionCost: number;
      conversionRate: number;
    };
    userEngagement: {
      dailyActiveUsers: number;
      weeklyActiveUsers: number;
      sessionDuration: number;
      retentionRate: number;
    };
    businessMetrics: {
      monthlyRecurringRevenue: number;
      averageRevenuePerUser: number;
      customerLifetimeValue: number;
      churnRate: number;
    };
  };
  
  // Charts and visualizations
  charts: {
    userGrowth: ChartData;
    retentionCohorts: ChartData;
    featureAdoption: ChartData;
    revenueTrends: ChartData;
  };
  
  // Alerts and notifications
  alerts: {
    criticalIssues: Alert[];
    performanceIssues: Alert[];
    businessMetrics: Alert[];
  };
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
  }[];
}

export interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  resolved: boolean;
}
