// Export all schemas and types
export * from './schemas';

// Export Firestore service
export { FirestoreService } from './firestore';

// Export utility functions
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDateTime = (date: Date): string => {
  return `${formatDate(date)} at ${formatTime(date)}`;
};

export const calculateProgress = (current: number, target: number): number => {
  return Math.min((current / target) * 100, 100);
};

export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
};

export const formatCalories = (calories: number): string => {
  return `${calories.toLocaleString()} cal`;
};

export const formatWeight = (weight: number, units: 'metric' | 'imperial' = 'metric'): string => {
  if (units === 'imperial') {
    const pounds = weight * 2.20462;
    return `${pounds.toFixed(1)} lbs`;
  }
  return `${weight.toFixed(1)} kg`;
};

export const formatDistance = (distance: number, units: 'metric' | 'imperial' = 'metric'): string => {
  if (units === 'imperial') {
    const miles = distance * 0.000621371;
    return `${miles.toFixed(2)} mi`;
  }
  return `${(distance / 1000).toFixed(2)} km`;
};














