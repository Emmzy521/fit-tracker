import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Activity, 
  Apple, 
  Droplets, 
  Heart, 
  Plus, 
  Target, 
  TrendingUp,
  Zap,
  Clock,
  Flame,
  Dumbbell,
  Trophy,
  Star,
  Calendar,
  Play,
  CheckCircle,
  AlertCircle,
  Award,
  BarChart3,
  LineChart,
  PieChart,
  ArrowUp,
  ArrowDown,
  Minus,
  Eye,
  Edit3,
  Share2
} from 'lucide-react';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Pie, Cell } from 'recharts';

// Mock data for charts
const weeklyActivityData = [
  { day: 'Mon', steps: 8500, calories: 420, workouts: 1 },
  { day: 'Tue', steps: 9200, calories: 480, workouts: 0 },
  { day: 'Wed', steps: 7800, calories: 390, workouts: 1 },
  { day: 'Thu', steps: 10500, calories: 520, workouts: 1 },
  { day: 'Fri', steps: 8800, calories: 450, workouts: 0 },
  { day: 'Sat', steps: 12000, calories: 600, workouts: 2 },
  { day: 'Sun', steps: 9500, calories: 490, workouts: 1 },
];

const heartRateData = [
  { time: '6 AM', rate: 65, zone: 'Rest' },
  { time: '9 AM', rate: 72, zone: 'Rest' },
  { time: '12 PM', rate: 68, zone: 'Rest' },
  { time: '3 PM', rate: 75, zone: 'Rest' },
  { time: '6 PM', rate: 82, zone: 'Fat Burn' },
  { time: '9 PM', rate: 70, zone: 'Rest' },
];

const workoutTypeData = [
  { name: 'Strength', value: 45, color: '#3B82F6' },
  { name: 'Cardio', value: 30, color: '#EF4444' },
  { name: 'HIIT', value: 15, color: '#F59E0B' },
  { name: 'Flexibility', value: 10, color: '#10B981' },
];

const recentWorkouts = [
  {
    id: 1,
    name: 'Morning Cardio Blast',
    type: 'Cardio',
    duration: 30,
    calories: 280,
    completed: true,
    time: '7:30 AM',
    personalRecord: false,
  },
  {
    id: 2,
    name: 'Upper Body Strength',
    type: 'Strength',
    duration: 45,
    calories: 320,
    completed: true,
    time: '6:00 PM',
    personalRecord: true,
  },
  {
    id: 3,
    name: 'Yoga Flow',
    type: 'Flexibility',
    duration: 25,
    calories: 150,
    completed: true,
    time: 'Yesterday',
    personalRecord: false,
  },
  {
    id: 4,
    name: 'HIIT Workout',
    type: 'HIIT',
    duration: 20,
    calories: 300,
    completed: false,
    time: 'Scheduled for 5:00 PM',
    personalRecord: false,
  },
];

const achievements = [
  {
    id: 1,
    title: 'Week Warrior',
    description: 'Complete 5 workouts this week',
    icon: Trophy,
    progress: 4,
    max: 5,
    unlocked: false,
  },
  {
    id: 2,
    title: 'Calorie Burner',
    description: 'Burn 2000 calories this week',
    icon: Flame,
    progress: 1850,
    max: 2000,
    unlocked: false,
  },
  {
    id: 3,
    title: 'Personal Record',
    description: 'Set a new personal record',
    icon: Star,
    progress: 1,
    max: 1,
    unlocked: true,
  },
];

const goals = [
  {
    id: 1,
    title: 'Daily Steps',
    current: 9500,
    target: 10000,
    unit: 'steps',
    icon: Activity,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
  },
  {
    id: 2,
    title: 'Water Intake',
    current: 6,
    target: 8,
    unit: 'glasses',
    icon: Droplets,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-100',
  },
  {
    id: 3,
    title: 'Workout Duration',
    current: 45,
    target: 60,
    unit: 'minutes',
    icon: Clock,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
  },
];

interface DashboardProps {
  isDarkMode: boolean;
  user?: {
    displayName?: string;
    email?: string;
  } | null;
}

export function Dashboard({ isDarkMode, user }: DashboardProps) {
  const navigate = useNavigate();
  const [selectedChart, setSelectedChart] = useState('steps');

  const todayStats = {
    steps: 9500,
    calories: 490,
    heartRate: 72,
    water: 6,
    workouts: 1,
    activeMinutes: 45,
    sleep: 7.5,
    weight: 75.2,
  };

  const weeklyStats = {
    totalWorkouts: 6,
    totalCalories: 1850,
    avgSteps: 9200,
    streak: 4,
  };

  const quickActions = [
    { 
      name: 'Start Workout', 
      icon: Play, 
      color: 'text-blue-600', 
      bgColor: 'bg-blue-100',
      action: () => navigate('/workout/start')
    },
    { 
      name: 'Add Workout', 
      icon: Plus, 
      color: 'text-green-600', 
      bgColor: 'bg-green-100',
      action: () => navigate('/workout/add')
    },
    { 
      name: 'Log Meal', 
      icon: Apple, 
      color: 'text-orange-600', 
      bgColor: 'bg-orange-100',
      action: () => navigate('/nutrition')
    },
    { 
      name: 'Add Water', 
      icon: Droplets, 
      color: 'text-cyan-600', 
      bgColor: 'bg-cyan-100',
      action: () => console.log('Add water')
    },
  ];

  const chartOptions = [
    { value: 'steps', label: 'Steps', icon: Activity },
    { value: 'calories', label: 'Calories', icon: Flame },
    { value: 'workouts', label: 'Workouts', icon: Dumbbell },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getMotivationalMessage = () => {
    const messages = [
      "Ready to crush your fitness goals today?",
      "Every workout brings you closer to your goals!",
      "You're stronger than you think!",
      "Consistency is the key to success!",
      "Make today count!",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  return (
    <div className={`space-y-6 ${isDarkMode ? 'dark' : ''}`}>
      {/* Welcome Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          {getGreeting()}, {user?.displayName || 'User'}! 👋
        </h1>
        <p className="text-muted-foreground">
          {getMotivationalMessage()}
        </p>
      </div>

      {/* Today's Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Activity className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Steps</p>
                <p className="text-xl font-bold text-card-foreground">{todayStats.steps.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  +500 from yesterday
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
                <p className="text-sm text-muted-foreground">Calories</p>
                <p className="text-xl font-bold text-card-foreground">{todayStats.calories}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <ArrowUp className="w-3 h-3 mr-1" />
                  +30 from yesterday
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-pink-100 rounded-lg">
                <Heart className="h-5 w-5 text-pink-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Heart Rate</p>
                <p className="text-xl font-bold text-card-foreground">{todayStats.heartRate} bpm</p>
                <p className="text-xs text-muted-foreground">Resting</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-cyan-100 rounded-lg">
                <Droplets className="h-5 w-5 text-cyan-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Water</p>
                <p className="text-xl font-bold text-card-foreground">{todayStats.water}/8</p>
                <p className="text-xs text-muted-foreground">glasses</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Dumbbell className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Workouts</p>
                <p className="text-xl font-bold text-card-foreground">{todayStats.workouts}</p>
                <p className="text-xs text-muted-foreground">completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-xl font-bold text-card-foreground">{todayStats.activeMinutes} min</p>
                <p className="text-xs text-muted-foreground">today</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Zap className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Sleep</p>
                <p className="text-xl font-bold text-card-foreground">{todayStats.sleep}h</p>
                <p className="text-xs text-muted-foreground">last night</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Weight</p>
                <p className="text-xl font-bold text-card-foreground">{todayStats.weight}kg</p>
                <p className="text-xs text-green-600 flex items-center">
                  <ArrowDown className="w-3 h-3 mr-1" />
                  -0.3kg this week
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goals Progress */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Today's Goals
          </CardTitle>
          <CardDescription>Track your progress towards daily targets</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {goals.map((goal) => {
              const percentage = (goal.current / goal.target) * 100;
              return (
                <div key={goal.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`p-2 rounded-lg ${goal.bgColor}`}>
                        <goal.icon className={`h-4 w-4 ${goal.color}`} />
                      </div>
                      <span className="font-medium">{goal.title}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {goal.current}/{goal.target} {goal.unit}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          percentage >= 100 ? 'bg-green-500' : 'bg-primary'
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{Math.round(percentage)}% complete</span>
                      {percentage >= 100 && (
                        <span className="text-green-600 font-medium">✓ Goal achieved!</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity Chart */}
        <Card className="card-hover lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Weekly Activity</span>
              <div className="flex gap-1">
                {chartOptions.map((option) => (
                  <Button
                    key={option.value}
                    variant={selectedChart === option.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedChart(option.value)}
                    className="flex items-center"
                  >
                    <option.icon className="w-3 h-3 mr-1" />
                    {option.label}
                  </Button>
                ))}
              </div>
            </CardTitle>
            <CardDescription>Your daily activity this week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsLineChart data={weeklyActivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))", 
                    borderRadius: "8px",
                    color: "hsl(var(--card-foreground))"
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey={selectedChart} 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={3}
                  dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                />
              </RechartsLineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Workout Types Distribution */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChart className="w-5 h-5 mr-2" />
              Workout Types
            </CardTitle>
            <CardDescription>This week's workout distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={workoutTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {workoutTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))", 
                    borderRadius: "8px",
                    color: "hsl(var(--card-foreground))"
                  }} 
                />
              </RechartsPieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {workoutTypeData.map((type) => (
                <div key={type.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: type.color }}
                    ></div>
                    <span className="text-sm">{type.name}</span>
                  </div>
                  <span className="text-sm font-medium">{type.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Zap className="w-5 h-5 mr-2" />
            Quick Actions
          </CardTitle>
          <CardDescription>Start your fitness activities quickly</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <Button
                key={action.name}
                variant="outline"
                className="h-20 flex flex-col items-center justify-center space-y-2 hover:bg-accent"
                onClick={action.action}
              >
                <div className={`p-2 rounded-lg ${action.bgColor}`}>
                  <action.icon className={`h-6 w-6 ${action.color}`} />
                </div>
                <span className="text-sm font-medium">{action.name}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Workouts & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Workouts */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Recent Workouts
              </span>
              <Button variant="outline" size="sm" onClick={() => navigate('/workouts')}>
                View All
              </Button>
            </CardTitle>
            <CardDescription>Your latest workout sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentWorkouts.map((workout) => (
                <div key={workout.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${
                      workout.completed ? 'bg-green-100' : 'bg-yellow-100'
                    }`}>
                      {workout.completed ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <Clock className="h-4 w-4 text-yellow-600" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="font-medium text-card-foreground">{workout.name}</p>
                        {workout.personalRecord && (
                          <Trophy className="h-4 w-4 text-yellow-500" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {workout.time} • {workout.duration} min • {workout.type}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-card-foreground">{workout.calories} cal</p>
                    {workout.personalRecord && (
                      <p className="text-xs text-yellow-600 font-medium">PR!</p>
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
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <Award className="w-5 h-5 mr-2" />
                Achievements
              </span>
              <Button variant="outline" size="sm" onClick={() => navigate('/progress')}>
                View All
              </Button>
            </CardTitle>
            <CardDescription>Your recent achievements and progress</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {achievements.map((achievement) => (
                <div key={achievement.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`p-2 rounded-lg ${
                        achievement.unlocked ? 'bg-yellow-100' : 'bg-gray-100'
                      }`}>
                        <achievement.icon className={`h-4 w-4 ${
                          achievement.unlocked ? 'text-yellow-600' : 'text-gray-400'
                        }`} />
                      </div>
                      <div>
                        <p className={`font-medium ${
                          achievement.unlocked ? 'text-yellow-800' : 'text-gray-600'
                        }`}>
                          {achievement.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                    {achievement.unlocked && (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">
                        {achievement.progress}/{achievement.max}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          achievement.unlocked ? 'bg-green-500' : 'bg-primary'
                        }`}
                        style={{ width: `${(achievement.progress / achievement.max) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Summary */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            This Week's Summary
          </CardTitle>
          <CardDescription>Your weekly fitness overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="p-3 bg-blue-100 rounded-lg w-fit mx-auto mb-2">
                <Dumbbell className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-card-foreground">{weeklyStats.totalWorkouts}</p>
              <p className="text-sm text-muted-foreground">Workouts</p>
              <p className="text-xs text-green-600">+1 from last week</p>
            </div>
            <div className="text-center">
              <div className="p-3 bg-red-100 rounded-lg w-fit mx-auto mb-2">
                <Flame className="h-6 w-6 text-red-600" />
              </div>
              <p className="text-2xl font-bold text-card-foreground">{weeklyStats.totalCalories}</p>
              <p className="text-sm text-muted-foreground">Calories Burned</p>
              <p className="text-xs text-green-600">+150 from last week</p>
            </div>
            <div className="text-center">
              <div className="p-3 bg-green-100 rounded-lg w-fit mx-auto mb-2">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-card-foreground">{weeklyStats.avgSteps.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Avg Steps/Day</p>
              <p className="text-xs text-green-600">+200 from last week</p>
            </div>
            <div className="text-center">
              <div className="p-3 bg-purple-100 rounded-lg w-fit mx-auto mb-2">
                <Zap className="h-6 w-6 text-purple-600" />
              </div>
              <p className="text-2xl font-bold text-card-foreground">{weeklyStats.streak}</p>
              <p className="text-sm text-muted-foreground">Day Streak</p>
              <p className="text-xs text-muted-foreground">Keep it up!</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
