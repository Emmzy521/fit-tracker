import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Activity, 
  Clock, 
  Flame, 
  Plus, 
  Search, 
  Target,
  TrendingUp,
  Zap
} from 'lucide-react';
import { authService } from '@/lib/firebase';

interface Workout {
  id: string;
  name: string;
  type: string;
  duration: number;
  calories: number;
  date: string;
  exercises: number;
}

interface WorkoutsProps {
  isDarkMode: boolean;
}

export function Workouts({ isDarkMode }: WorkoutsProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check for success message from navigation
  useEffect(() => {
    if (location.state?.message) {
      alert(location.state.message);
      // Clear the state to prevent showing the message again
      navigate(location.pathname, { replace: true });
    }
  }, [location.state, navigate, location.pathname]);

  // Fetch workouts from Firebase
  useEffect(() => {
    const fetchWorkouts = async () => {
      try {
        setIsLoading(true);
        console.log('📋 Fetching workouts from Firebase...');
        const firebaseWorkouts = await authService.getUserWorkouts();
        
        // Transform Firebase data to match our interface
        const transformedWorkouts: Workout[] = firebaseWorkouts.map(workout => ({
          id: workout.id,
          name: workout.name,
          type: workout.type || workout.category,
          duration: workout.duration,
          calories: workout.caloriesBurned || 0,
          date: workout.createdAt ? workout.createdAt.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          exercises: workout.exercises?.length || 0,
        }));
        
        setWorkouts(transformedWorkouts);
        console.log('✅ Workouts loaded:', transformedWorkouts.length);
      } catch (error: any) {
        console.error('❌ Failed to fetch workouts:', error);
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWorkouts();
  }, []);

  const filteredWorkouts = workouts.filter(workout => {
    const matchesSearch = workout.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || workout.type.toLowerCase() === selectedType.toLowerCase();
    return matchesSearch && matchesType;
  });

  const totalWorkouts = workouts.length;
  const thisWeekWorkouts = workouts.filter(workout => {
    const workoutDate = new Date(workout.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return workoutDate >= weekAgo;
  }).length;

  const totalCalories = workouts.reduce((sum, workout) => sum + workout.calories, 0);
  const avgDuration = workouts.length > 0 ? Math.round(workouts.reduce((sum, workout) => sum + workout.duration, 0) / workouts.length) : 0;

  const workoutTypes = ['All Types', 'Strength', 'Cardio', 'HIIT', 'Flexibility', 'Yoga', 'CrossFit'];

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'strength':
        return <Target className="h-4 w-4" />;
      case 'cardio':
        return <Activity className="h-4 w-4" />;
      case 'hiit':
        return <Zap className="h-4 w-4" />;
      case 'flexibility':
      case 'yoga':
        return <TrendingUp className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'strength':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'cardio':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'hiit':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'flexibility':
      case 'yoga':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  if (isLoading) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className={`text-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Loading workouts...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className={`text-lg text-red-600 ${isDarkMode ? 'text-red-400' : 'text-red-600'}`}>
              Error loading workouts: {error}
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-3xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Workouts
          </h1>
          <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Track and manage your fitness routines
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Total Workouts
                  </p>
                  <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {totalWorkouts}
                  </p>
                </div>
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Activity className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    This Week
                  </p>
                  <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {thisWeekWorkouts}
                  </p>
                </div>
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Calories Burned
                  </p>
                  <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {totalCalories.toLocaleString()}
                  </p>
                </div>
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Flame className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Avg Duration
                  </p>
                  <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {avgDuration}m
                  </p>
                </div>
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search workouts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto">
            {workoutTypes.map((type) => (
              <Button
                key={type}
                variant={selectedType === type.toLowerCase().replace(' ', '') ? 'default' : 'outline'}
                onClick={() => setSelectedType(type.toLowerCase().replace(' ', ''))}
                className="whitespace-nowrap"
              >
                {type}
              </Button>
            ))}
          </div>
        </div>

        {/* Add Workout Button */}
        <div className="mb-6">
          <Button
            onClick={() => navigate('/workout/add')}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Workout
          </Button>
        </div>

        {/* Workouts Grid */}
        {filteredWorkouts.length === 0 ? (
          <Card className="card-hover">
            <CardContent className="p-12 text-center">
              <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {workouts.length === 0 ? 'No workouts yet' : 'No workouts match your filters'}
              </h3>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'} mb-4`}>
                {workouts.length === 0 
                  ? 'Create your first workout to get started with your fitness journey!'
                  : 'Try adjusting your search terms or filters to find workouts.'
                }
              </p>
              {workouts.length === 0 && (
                <Button onClick={() => navigate('/workout/add')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Workout
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkouts.map((workout) => (
              <Card key={workout.id} className="card-hover">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{workout.name}</CardTitle>
                      <CardDescription className="mt-1">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(workout.type)}`}>
                          {getTypeIcon(workout.type)}
                          {workout.type}
                        </span>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                          Duration
                        </span>
                      </div>
                      <span className={isDarkMode ? 'text-white' : 'text-gray-900'}>
                        {workout.duration}m
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Flame className="h-4 w-4 text-gray-400" />
                        <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                          Calories
                        </span>
                      </div>
                      <span className={isDarkMode ? 'text-white' : 'text-gray-900'}>
                        {workout.calories}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-gray-400" />
                        <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                          Exercises
                        </span>
                      </div>
                      <span className={isDarkMode ? 'text-white' : 'text-gray-900'}>
                        {workout.exercises}
                      </span>
                    </div>
                    
                    <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => navigate('/workout/start', { 
                            state: { workout } 
                          })}
                        >
                          Start Workout
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}