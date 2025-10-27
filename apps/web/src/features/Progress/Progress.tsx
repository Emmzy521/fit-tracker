import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  Calendar, 
  Target, 
  Flame, 
  Clock, 
  Activity,
  Award,
  BarChart3,
  LineChart,
  PieChart,
  Trophy,
  Star,
  Zap,
  Dumbbell
} from 'lucide-react';

interface WorkoutProgress {
  id: string;
  name: string;
  type: string;
  date: string;
  duration: number;
  calories: number;
  exercises: number;
  completed: boolean;
  personalRecord?: boolean;
  notes?: string;
}

interface ProgressProps {
  isDarkMode: boolean;
}

export const Progress: React.FC<ProgressProps> = ({ isDarkMode }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [selectedChart, setSelectedChart] = useState('duration');

  // Sample workout progress data (in a real app, this would come from a database)
  const workoutHistory: WorkoutProgress[] = [
    {
      id: '1',
      name: 'Morning Cardio Blast',
      type: 'Cardio',
      date: '2024-01-15',
      duration: 30,
      calories: 280,
      exercises: 5,
      completed: true,
      personalRecord: true,
    },
    {
      id: '2',
      name: 'Upper Body Strength',
      type: 'Strength',
      date: '2024-01-14',
      duration: 45,
      calories: 320,
      exercises: 8,
      completed: true,
    },
    {
      id: '3',
      name: 'HIIT Workout',
      type: 'HIIT',
      date: '2024-01-13',
      duration: 25,
      calories: 350,
      exercises: 6,
      completed: true,
      personalRecord: true,
    },
    {
      id: '4',
      name: 'Yoga Flow',
      type: 'Flexibility',
      date: '2024-01-12',
      duration: 40,
      calories: 150,
      exercises: 12,
      completed: true,
    },
    {
      id: '5',
      name: 'Leg Day',
      type: 'Strength',
      date: '2024-01-11',
      duration: 50,
      calories: 380,
      exercises: 7,
      completed: true,
    },
    {
      id: '6',
      name: 'Cardio Session',
      type: 'Cardio',
      date: '2024-01-10',
      duration: 35,
      calories: 300,
      exercises: 4,
      completed: true,
    },
    {
      id: '7',
      name: 'Full Body Workout',
      type: 'Strength',
      date: '2024-01-09',
      duration: 55,
      calories: 400,
      exercises: 10,
      completed: true,
    },
    {
      id: '8',
      name: 'Morning Run',
      type: 'Cardio',
      date: '2024-01-08',
      duration: 20,
      calories: 200,
      exercises: 1,
      completed: true,
    },
  ];

  const periods = [
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'year', label: 'This Year' },
    { value: 'all', label: 'All Time' },
  ];

  const chartTypes = [
    { value: 'duration', label: 'Duration', icon: Clock },
    { value: 'calories', label: 'Calories', icon: Flame },
    { value: 'exercises', label: 'Exercises', icon: Target },
    { value: 'frequency', label: 'Frequency', icon: Activity },
  ];

  // Calculate statistics
  const totalWorkouts = workoutHistory.length;
  const totalDuration = workoutHistory.reduce((sum, workout) => sum + workout.duration, 0);
  const totalCalories = workoutHistory.reduce((sum, workout) => sum + workout.calories, 0);
  const avgDuration = Math.round(totalDuration / totalWorkouts);
  const personalRecords = workoutHistory.filter(w => w.personalRecord).length;
  const workoutTypes = [...new Set(workoutHistory.map(w => w.type))];

  // Calculate weekly progress
  const thisWeekWorkouts = workoutHistory.filter(w => {
    const workoutDate = new Date(w.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return workoutDate >= weekAgo;
  });

  const lastWeekWorkouts = workoutHistory.filter(w => {
    const workoutDate = new Date(w.date);
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return workoutDate >= twoWeeksAgo && workoutDate < weekAgo;
  });

  const weeklyProgress = {
    workouts: thisWeekWorkouts.length - lastWeekWorkouts.length,
    duration: thisWeekWorkouts.reduce((sum, w) => sum + w.duration, 0) - 
              lastWeekWorkouts.reduce((sum, w) => sum + w.duration, 0),
    calories: thisWeekWorkouts.reduce((sum, w) => sum + w.calories, 0) - 
              lastWeekWorkouts.reduce((sum, w) => sum + w.calories, 0),
  };

  // Calculate streaks
  const calculateStreak = () => {
    let streak = 0;
    const today = new Date();
    const sortedWorkouts = workoutHistory
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    for (let i = 0; i < sortedWorkouts.length; i++) {
      const workoutDate = new Date(sortedWorkouts[i].date);
      const daysDiff = Math.floor((today.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === i) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const currentStreak = calculateStreak();

  // Generate chart data
  const generateChartData = () => {
    const last7Days = workoutHistory.slice(0, 7).reverse();
    return last7Days.map((workout, index) => ({
      day: new Date(workout.date).toLocaleDateString('en-US', { weekday: 'short' }),
      duration: workout.duration,
      calories: workout.calories,
      exercises: workout.exercises,
    }));
  };

  const chartData = generateChartData();

  // Calculate achievements
  const achievements = [
    {
      id: '1',
      title: 'First Workout',
      description: 'Completed your first workout',
      icon: Star,
      unlocked: totalWorkouts >= 1,
      progress: Math.min(totalWorkouts, 1),
      max: 1,
    },
    {
      id: '2',
      title: 'Week Warrior',
      description: 'Complete 5 workouts in a week',
      icon: Calendar,
      unlocked: thisWeekWorkouts.length >= 5,
      progress: Math.min(thisWeekWorkouts.length, 5),
      max: 5,
    },
    {
      id: '3',
      title: 'Calorie Burner',
      description: 'Burn 1000 calories in total',
      icon: Flame,
      unlocked: totalCalories >= 1000,
      progress: Math.min(totalCalories, 1000),
      max: 1000,
    },
    {
      id: '4',
      title: 'Personal Records',
      description: 'Set 3 personal records',
      icon: Trophy,
      unlocked: personalRecords >= 3,
      progress: Math.min(personalRecords, 3),
      max: 3,
    },
    {
      id: '5',
      title: 'Streak Master',
      description: 'Maintain a 7-day workout streak',
      icon: Zap,
      unlocked: currentStreak >= 7,
      progress: Math.min(currentStreak, 7),
      max: 7,
    },
  ];

  return (
    <div className={`space-y-6 ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Progress</h1>
          <p className="text-muted-foreground">Track your fitness journey and achievements</p>
        </div>
        <div className="flex gap-2">
          {periods.map((period) => (
            <Button
              key={period.value}
              variant={selectedPeriod === period.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedPeriod(period.value)}
            >
              {period.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Activity className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Workouts</p>
                <p className="text-xl font-bold text-card-foreground">{totalWorkouts}</p>
                <p className="text-xs text-green-600">
                  +{weeklyProgress.workouts} this week
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <Clock className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Duration</p>
                <p className="text-xl font-bold text-card-foreground">{totalDuration}h</p>
                <p className="text-xs text-green-600">
                  +{weeklyProgress.duration}min this week
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-red-100 rounded-lg">
                <Flame className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Calories Burned</p>
                <p className="text-xl font-bold text-card-foreground">{totalCalories}</p>
                <p className="text-xs text-green-600">
                  +{weeklyProgress.calories} this week
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Zap className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Streak</p>
                <p className="text-xl font-bold text-card-foreground">{currentStreak} days</p>
                <p className="text-xs text-muted-foreground">Keep it up!</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workout Frequency Chart */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Workout Frequency
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-2">
                {chartTypes.map((chart) => (
                  <Button
                    key={chart.value}
                    variant={selectedChart === chart.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedChart(chart.value)}
                    className="flex items-center"
                  >
                    <chart.icon className="w-4 h-4 mr-1" />
                    {chart.label}
                  </Button>
                ))}
              </div>
              
              {/* Simple Bar Chart */}
              <div className="space-y-2">
                {chartData.map((data, index) => {
                  const value = data[selectedChart as keyof typeof data] as number;
                  const maxValue = Math.max(...chartData.map(d => d[selectedChart as keyof typeof d] as number));
                  const percentage = (value / maxValue) * 100;
                  
                  return (
                    <div key={index} className="flex items-center space-x-3">
                      <span className="w-8 text-sm text-muted-foreground">{data.day}</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-4">
                        <div 
                          className="bg-primary h-4 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="w-12 text-sm font-medium text-right">{value}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Workout Types Distribution */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="w-5 h-5 mr-2" />
              Workout Types
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {workoutTypes.map((type, index) => {
                const count = workoutHistory.filter(w => w.type === type).length;
                const percentage = (count / totalWorkouts) * 100;
                const colors = ['bg-blue-500', 'bg-green-500', 'bg-red-500', 'bg-purple-500', 'bg-yellow-500'];
                
                return (
                  <div key={type} className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full ${colors[index % colors.length]}`}></div>
                    <span className="flex-1 text-sm font-medium">{type}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${colors[index % colors.length]}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="w-8 text-sm text-muted-foreground text-right">{count}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Workouts */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Recent Workouts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {workoutHistory.slice(0, 5).map((workout) => (
              <div key={workout.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    workout.personalRecord ? 'bg-yellow-100' : 'bg-gray-100'
                  }`}>
                    {workout.personalRecord ? (
                      <Trophy className="w-5 h-5 text-yellow-600" />
                    ) : (
                      <Dumbbell className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-medium">{workout.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {new Date(workout.date).toLocaleDateString()} • {workout.type}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {workout.duration}min
                  </div>
                  <div className="flex items-center">
                    <Flame className="w-4 h-4 mr-1" />
                    {workout.calories}cal
                  </div>
                  <div className="flex items-center">
                    <Target className="w-4 h-4 mr-1" />
                    {workout.exercises}
                  </div>
                  {workout.personalRecord && (
                    <span className="text-yellow-600 font-medium">PR!</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Award className="w-5 h-5 mr-2" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement) => (
              <div 
                key={achievement.id} 
                className={`p-4 rounded-lg border ${
                  achievement.unlocked 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`p-2 rounded-lg ${
                    achievement.unlocked 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                    <achievement.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className={`font-medium ${
                      achievement.unlocked ? 'text-green-800' : 'text-gray-600'
                    }`}>
                      {achievement.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {achievement.description}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">
                      {achievement.progress}/{achievement.max}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        achievement.unlocked ? 'bg-green-500' : 'bg-gray-400'
                      }`}
                      style={{ width: `${(achievement.progress / achievement.max) * 100}%` }}
                    ></div>
                  </div>
                  {achievement.unlocked && (
                    <p className="text-green-600 text-sm font-medium">✓ Unlocked!</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
