import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Apple, 
  Calendar, 
  Droplets, 
  Flame, 
  Plus, 
  Target,
  TrendingUp,
  Zap
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
}

interface NutritionProps {
  isDarkMode: boolean;
}

export function Nutrition({ isDarkMode }: NutritionProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const meals: Meal[] = [
    {
      id: '1',
      name: 'Oatmeal with Berries',
      type: 'breakfast',
      calories: 320,
      protein: 12,
      carbs: 58,
      fat: 8,
      time: '8:00 AM',
    },
    {
      id: '2',
      name: 'Grilled Chicken Salad',
      type: 'lunch',
      calories: 450,
      protein: 35,
      carbs: 25,
      fat: 22,
      time: '1:00 PM',
    },
    {
      id: '3',
      name: 'Greek Yogurt',
      type: 'snack',
      calories: 150,
      protein: 15,
      carbs: 12,
      fat: 5,
      time: '4:00 PM',
    },
    {
      id: '4',
      name: 'Salmon with Quinoa',
      type: 'dinner',
      calories: 520,
      protein: 42,
      carbs: 45,
      fat: 18,
      time: '7:00 PM',
    },
  ];

  const dailyTotals = meals.reduce(
    (totals, meal) => ({
      calories: totals.calories + meal.calories,
      protein: totals.protein + meal.protein,
      carbs: totals.carbs + meal.carbs,
      fat: totals.fat + meal.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const macroData = [
    { name: 'Protein', value: dailyTotals.protein, color: '#3b82f6' },
    { name: 'Carbs', value: dailyTotals.carbs, color: '#10b981' },
    { name: 'Fat', value: dailyTotals.fat, color: '#f59e0b' },
  ];

  const weeklyCalories = [
    { day: 'Mon', calories: 1850 },
    { day: 'Tue', calories: 2100 },
    { day: 'Wed', calories: 1950 },
    { day: 'Thu', calories: 2200 },
    { day: 'Fri', calories: 1800 },
    { day: 'Sat', calories: 2400 },
    { day: 'Sun', calories: 2000 },
  ];

  const getMealTypeColor = (type: string) => {
    const colors = {
      breakfast: 'text-orange-600 bg-orange-100',
      lunch: 'text-blue-600 bg-blue-100',
      dinner: 'text-purple-600 bg-purple-100',
      snack: 'text-green-600 bg-green-100',
    };
    return colors[type as keyof typeof colors] || 'text-gray-600 bg-gray-100';
  };

  const getMealTypeIcon = (type: string) => {
    const icons = {
      breakfast: '🌅',
      lunch: '☀️',
      dinner: '🌙',
      snack: '🍎',
    };
    return icons[type as keyof typeof icons] || '🍽️';
  };

  return (
    <div className={`space-y-6 ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Nutrition</h1>
          <p className="text-muted-foreground">Track your daily nutrition and meal planning</p>
        </div>
        <div className="flex gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-input rounded-md bg-background text-foreground"
          />
          <Button className="flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Log Meal</span>
          </Button>
        </div>
      </div>

      {/* Daily Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-red-100 rounded-lg">
                <Flame className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Calories</p>
                <p className="text-xl font-bold text-card-foreground">{dailyTotals.calories}</p>
                <p className="text-xs text-muted-foreground">/ 2000 goal</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Target className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Protein</p>
                <p className="text-xl font-bold text-card-foreground">{dailyTotals.protein}g</p>
                <p className="text-xs text-muted-foreground">/ 150g goal</p>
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
                <p className="text-sm text-muted-foreground">Carbs</p>
                <p className="text-xl font-bold text-card-foreground">{dailyTotals.carbs}g</p>
                <p className="text-xs text-muted-foreground">/ 250g goal</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Zap className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Fat</p>
                <p className="text-xl font-bold text-card-foreground">{dailyTotals.fat}g</p>
                <p className="text-xs text-muted-foreground">/ 65g goal</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Macro Distribution */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Macro Distribution</CardTitle>
            <CardDescription>Today's macronutrient breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={macroData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {macroData.map((entry, index) => (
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
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center space-x-6 mt-4">
              {macroData.map((macro) => (
                <div key={macro.name} className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: macro.color }}
                  />
                  <span className="text-sm text-muted-foreground">{macro.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Calories */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Weekly Calories</CardTitle>
            <CardDescription>Daily calorie intake this week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyCalories}>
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
                <Bar dataKey="calories" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Meals List */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Today's Meals</CardTitle>
          <CardDescription>Your meals logged for {new Date(selectedDate).toLocaleDateString()}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {meals.map((meal) => (
              <div key={meal.id} className="flex items-center justify-between p-4 rounded-lg bg-secondary/50">
                <div className="flex items-center space-x-4">
                  <div className="text-2xl">{getMealTypeIcon(meal.type)}</div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium text-card-foreground">{meal.name}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMealTypeColor(meal.type)}`}>
                        {meal.type}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{meal.time}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-card-foreground">{meal.calories} cal</p>
                  <p className="text-sm text-muted-foreground">
                    P: {meal.protein}g • C: {meal.carbs}g • F: {meal.fat}g
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Water Intake */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Water Intake</CardTitle>
          <CardDescription>Track your daily hydration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-cyan-100 rounded-lg">
                <Droplets className="h-6 w-6 text-cyan-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-card-foreground">6 glasses</p>
                <p className="text-sm text-muted-foreground">/ 8 glasses goal</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <Droplets className="h-4 w-4 mr-2" />
                Add Glass
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-secondary rounded-full h-2">
              <div className="bg-cyan-600 h-2 rounded-full" style={{ width: '75%' }}></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
