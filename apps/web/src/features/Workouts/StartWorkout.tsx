import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Play, 
  Pause, 
  Square, 
  Clock, 
  Flame, 
  Target, 
  CheckCircle, 
  RotateCcw,
  ArrowLeft,
  Timer,
  Zap,
  TrendingUp,
  Heart
} from 'lucide-react';

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  duration?: number;
  restTime: number;
  completed: boolean;
  notes?: string;
}

interface WorkoutSessionProps {
  isDarkMode: boolean;
}

export const StartWorkout: React.FC<WorkoutSessionProps> = ({ isDarkMode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get workout data from location state or use default
  const workoutData = location.state?.workout || {
    id: '1',
    name: 'Morning Cardio Blast',
    type: 'Cardio',
    duration: 30,
    calories: 280,
    exercises: 5,
  };

  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [workoutCompleted, setWorkoutCompleted] = useState(false);
  const [caloriesBurned, setCaloriesBurned] = useState(0);

  const [exercises, setExercises] = useState<Exercise[]>([
    {
      id: '1',
      name: 'Push-ups',
      sets: 3,
      reps: 15,
      restTime: 60,
      completed: false,
    },
    {
      id: '2',
      name: 'Squats',
      sets: 3,
      reps: 20,
      restTime: 60,
      completed: false,
    },
    {
      id: '3',
      name: 'Plank',
      sets: 3,
      duration: 30,
      restTime: 45,
      completed: false,
    },
    {
      id: '4',
      name: 'Jumping Jacks',
      sets: 3,
      reps: 25,
      restTime: 60,
      completed: false,
    },
    {
      id: '5',
      name: 'Burpees',
      sets: 3,
      reps: 10,
      restTime: 90,
      completed: false,
    },
  ]);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && !isPaused) {
      interval = setInterval(() => {
        setTimeElapsed(time => time + 1);
        // Calculate calories burned (rough estimate: 10 calories per minute)
        setCaloriesBurned(Math.floor((timeElapsed + 1) * 10));
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isPaused, timeElapsed]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startWorkout = () => {
    setWorkoutStarted(true);
    setIsActive(true);
  };

  const pauseWorkout = () => {
    setIsPaused(!isPaused);
  };

  const stopWorkout = () => {
    setIsActive(false);
    setIsPaused(false);
    setWorkoutCompleted(true);
  };

  const completeExercise = (exerciseId: string) => {
    setExercises(prev => prev.map(ex => 
      ex.id === exerciseId ? { ...ex, completed: true } : ex
    ));
    
    // Move to next exercise if not the last one
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
    }
  };

  const resetExercise = (exerciseId: string) => {
    setExercises(prev => prev.map(ex => 
      ex.id === exerciseId ? { ...ex, completed: false } : ex
    ));
  };

  const finishWorkout = () => {
    // Save workout data (in a real app, this would save to database)
    const completedWorkout = {
      ...workoutData,
      duration: timeElapsed,
      calories: caloriesBurned,
      exercises: exercises.filter(ex => ex.completed).length,
      completedAt: new Date().toISOString(),
    };
    
    console.log('Workout completed:', completedWorkout);
    navigate('/workouts', { state: { completedWorkout } });
  };

  const goBack = () => {
    if (workoutStarted && !workoutCompleted) {
      if (window.confirm('Are you sure you want to leave? Your progress will be lost.')) {
        navigate('/workouts');
      }
    } else {
      navigate('/workouts');
    }
  };

  const currentExercise = exercises[currentExerciseIndex];
  const completedExercises = exercises.filter(ex => ex.completed).length;
  const progressPercentage = (completedExercises / exercises.length) * 100;

  if (workoutCompleted) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <Card className="card-hover">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <CardTitle className="text-2xl text-green-600">Workout Complete!</CardTitle>
                <p className="text-muted-foreground">Great job finishing your workout</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Clock className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="text-xl font-bold">{formatTime(timeElapsed)}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Flame className="w-6 h-6 text-red-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Calories</p>
                    <p className="text-xl font-bold">{caloriesBurned}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Exercises</p>
                    <p className="text-xl font-bold">{completedExercises}/{exercises.length}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-green-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Progress</p>
                    <p className="text-xl font-bold">{Math.round(progressPercentage)}%</p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <Button onClick={finishWorkout} className="flex-1">
                    Finish & Save
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/workouts')}>
                    Back to Workouts
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={goBack} className="flex items-center">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-foreground">{workoutData.name}</h1>
          <div className="w-20"></div> {/* Spacer for centering */}
        </div>

        {!workoutStarted ? (
          /* Pre-workout screen */
          <div className="max-w-2xl mx-auto">
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="text-center">Ready to Start?</CardTitle>
                <p className="text-center text-muted-foreground">
                  {workoutData.name} - {workoutData.exercises} exercises
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Clock className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Estimated Duration</p>
                    <p className="text-lg font-semibold">{workoutData.duration} min</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Exercises</p>
                    <p className="text-lg font-semibold">{exercises.length}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold">Workout Plan:</h3>
                  {exercises.map((exercise, index) => (
                    <div key={exercise.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium mr-3">
                          {index + 1}
                        </span>
                        <div>
                          <p className="font-medium">{exercise.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {exercise.sets} sets × {exercise.reps || exercise.duration} 
                            {exercise.reps ? ' reps' : ' sec'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Button onClick={startWorkout} size="lg" className="w-full">
                  <Play className="w-5 h-5 mr-2" />
                  Start Workout
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Active workout screen */
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Timer and Controls */}
              <div className="lg:col-span-1">
                <Card className="card-hover">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Timer className="w-5 h-5 mr-2" />
                      Workout Timer
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-primary mb-2">
                        {formatTime(timeElapsed)}
                      </div>
                      <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                        <Flame className="w-4 h-4" />
                        <span>{caloriesBurned} calories burned</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        onClick={pauseWorkout} 
                        variant={isPaused ? "default" : "outline"}
                        className="flex-1"
                      >
                        {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                        {isPaused ? 'Resume' : 'Pause'}
                      </Button>
                      <Button onClick={stopWorkout} variant="destructive">
                        <Square className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{completedExercises}/{exercises.length}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progressPercentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Current Exercise */}
              <div className="lg:col-span-2">
                <Card className="card-hover">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Current Exercise</span>
                      <span className="text-sm font-normal text-muted-foreground">
                        {currentExerciseIndex + 1} of {exercises.length}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="text-center">
                      <h2 className="text-2xl font-bold mb-2">{currentExercise.name}</h2>
                      <div className="flex justify-center space-x-6 text-muted-foreground">
                        <div className="flex items-center">
                          <Target className="w-4 h-4 mr-1" />
                          <span>{currentExercise.sets} sets</span>
                        </div>
                        <div className="flex items-center">
                          <Zap className="w-4 h-4 mr-1" />
                          <span>{currentExercise.reps || currentExercise.duration} 
                            {currentExercise.reps ? ' reps' : ' sec'}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          <span>{currentExercise.restTime}s rest</span>
                        </div>
                      </div>
                    </div>

                    {!currentExercise.completed ? (
                      <div className="space-y-4">
                        <div className="text-center">
                          <p className="text-muted-foreground mb-4">
                            Complete all sets and reps for this exercise
                          </p>
                          <Button 
                            onClick={() => completeExercise(currentExercise.id)}
                            size="lg"
                            className="w-full"
                          >
                            <CheckCircle className="w-5 h-5 mr-2" />
                            Mark as Complete
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center space-y-4">
                        <div className="flex items-center justify-center text-green-600 mb-4">
                          <CheckCircle className="w-8 h-8 mr-2" />
                          <span className="text-lg font-semibold">Exercise Complete!</span>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => resetExercise(currentExercise.id)}
                            variant="outline"
                            className="flex-1"
                          >
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Redo Exercise
                          </Button>
                          {currentExerciseIndex < exercises.length - 1 && (
                            <Button 
                              onClick={() => setCurrentExerciseIndex(prev => prev + 1)}
                              className="flex-1"
                            >
                              Next Exercise
                            </Button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Exercise Notes */}
                    <div>
                      <label className="block text-sm font-medium mb-2">Notes (optional)</label>
                      <Input 
                        placeholder="Add notes about this exercise..."
                        value={currentExercise.notes || ''}
                        onChange={(e) => {
                          setExercises(prev => prev.map(ex => 
                            ex.id === currentExercise.id ? { ...ex, notes: e.target.value } : ex
                          ));
                        }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Exercise List */}
            <Card className="card-hover mt-6">
              <CardHeader>
                <CardTitle>Exercise List</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {exercises.map((exercise, index) => (
                    <div 
                      key={exercise.id} 
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        index === currentExerciseIndex 
                          ? 'border-primary bg-primary/5' 
                          : exercise.completed 
                            ? 'border-green-200 bg-green-50' 
                            : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium mr-3 ${
                          exercise.completed 
                            ? 'bg-green-500 text-white' 
                            : index === currentExerciseIndex 
                              ? 'bg-primary text-primary-foreground' 
                              : 'bg-gray-200 text-gray-600'
                        }`}>
                          {exercise.completed ? <CheckCircle className="w-4 h-4" /> : index + 1}
                        </span>
                        <div>
                          <p className={`font-medium ${
                            exercise.completed ? 'text-green-700' : ''
                          }`}>
                            {exercise.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {exercise.sets} sets × {exercise.reps || exercise.duration} 
                            {exercise.reps ? ' reps' : ' sec'}
                          </p>
                        </div>
                      </div>
                      {exercise.completed && (
                        <span className="text-green-600 text-sm font-medium">Completed</span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
