import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Save, 
  Clock, 
  Target, 
  Dumbbell,
  Activity,
  Flame,
  Edit3,
  Check
} from 'lucide-react';
import { authService } from '@/lib/firebase';

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  duration?: number;
  restTime: number;
  notes?: string;
}

interface AddWorkoutProps {
  isDarkMode: boolean;
}

export const AddWorkout: React.FC<AddWorkoutProps> = ({ isDarkMode }) => {
  const navigate = useNavigate();
  
  const [workoutName, setWorkoutName] = useState('');
  const [workoutType, setWorkoutType] = useState('Strength');
  const [workoutDescription, setWorkoutDescription] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState(30);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isAddingExercise, setIsAddingExercise] = useState(false);
  const [editingExercise, setEditingExercise] = useState<string | null>(null);

  const workoutTypes = ['Strength', 'Cardio', 'HIIT', 'Flexibility', 'Yoga', 'CrossFit'];

  const exerciseDatabase = [
    // Strength exercises
    { name: 'Push-ups', category: 'Strength', defaultSets: 3, defaultReps: 15 },
    { name: 'Squats', category: 'Strength', defaultSets: 3, defaultReps: 20 },
    { name: 'Pull-ups', category: 'Strength', defaultSets: 3, defaultReps: 8 },
    { name: 'Deadlifts', category: 'Strength', defaultSets: 3, defaultReps: 10 },
    { name: 'Bench Press', category: 'Strength', defaultSets: 3, defaultReps: 10 },
    { name: 'Shoulder Press', category: 'Strength', defaultSets: 3, defaultReps: 12 },
    { name: 'Bicep Curls', category: 'Strength', defaultSets: 3, defaultReps: 12 },
    { name: 'Tricep Dips', category: 'Strength', defaultSets: 3, defaultReps: 10 },
    { name: 'Lunges', category: 'Strength', defaultSets: 3, defaultReps: 12 },
    { name: 'Plank', category: 'Strength', defaultSets: 3, defaultDuration: 30 },
    
    // Cardio exercises
    { name: 'Running', category: 'Cardio', defaultSets: 1, defaultDuration: 20 },
    { name: 'Cycling', category: 'Cardio', defaultSets: 1, defaultDuration: 30 },
    { name: 'Jumping Jacks', category: 'Cardio', defaultSets: 3, defaultReps: 25 },
    { name: 'Burpees', category: 'Cardio', defaultSets: 3, defaultReps: 10 },
    { name: 'Mountain Climbers', category: 'Cardio', defaultSets: 3, defaultDuration: 30 },
    { name: 'High Knees', category: 'Cardio', defaultSets: 3, defaultDuration: 30 },
    { name: 'Jump Rope', category: 'Cardio', defaultSets: 3, defaultDuration: 60 },
    
    // HIIT exercises
    { name: 'Sprint Intervals', category: 'HIIT', defaultSets: 4, defaultDuration: 30 },
    { name: 'Tabata Burpees', category: 'HIIT', defaultSets: 4, defaultDuration: 20 },
    { name: 'Battle Ropes', category: 'HIIT', defaultSets: 3, defaultDuration: 30 },
    { name: 'Box Jumps', category: 'HIIT', defaultSets: 3, defaultReps: 15 },
    
    // Flexibility exercises
    { name: 'Downward Dog', category: 'Flexibility', defaultSets: 1, defaultDuration: 60 },
    { name: 'Warrior Pose', category: 'Flexibility', defaultSets: 1, defaultDuration: 45 },
    { name: 'Child\'s Pose', category: 'Flexibility', defaultSets: 1, defaultDuration: 60 },
    { name: 'Cat-Cow Stretch', category: 'Flexibility', defaultSets: 1, defaultDuration: 30 },
    { name: 'Hip Flexor Stretch', category: 'Flexibility', defaultSets: 1, defaultDuration: 45 },
  ];

  const addExerciseFromDatabase = (exercise: typeof exerciseDatabase[0]) => {
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: exercise.name,
      sets: exercise.defaultSets,
      reps: exercise.defaultReps || 0,
      duration: exercise.defaultDuration || 0,
      restTime: 60,
    };
    setExercises(prev => [...prev, newExercise]);
    setIsAddingExercise(false);
  };

  const updateExercise = (exerciseId: string, updates: Partial<Exercise>) => {
    setExercises(prev => prev.map(ex => 
      ex.id === exerciseId ? { ...ex, ...updates } : ex
    ));
  };

  const removeExercise = (exerciseId: string) => {
    setExercises(prev => prev.filter(ex => ex.id !== exerciseId));
  };

  const calculateEstimatedDuration = () => {
    let totalMinutes = 0;
    exercises.forEach(exercise => {
      // Estimate 2 minutes per set (including rest time)
      totalMinutes += exercise.sets * 2;
    });
    return Math.max(totalMinutes, 15); // Minimum 15 minutes
  };

  const saveWorkout = async () => {
    if (!workoutName.trim()) {
      alert('Please enter a workout name');
      return;
    }
    
    if (exercises.length === 0) {
      alert('Please add at least one exercise');
      return;
    }

    try {
      console.log('💾 Saving workout to Firebase...');
      
      const workoutData = {
        name: workoutName,
        description: workoutDescription,
        type: workoutType,
        category: workoutType.toLowerCase(),
        duration: calculateEstimatedDuration(),
        caloriesBurned: Math.floor(calculateEstimatedDuration() * 10), // Rough estimate
        difficulty: 'intermediate', // Default difficulty
        tags: [workoutType.toLowerCase()],
        equipment: [], // Could be enhanced to track equipment
        bodyParts: [], // Could be enhanced to track body parts
        exercises: exercises.map(exercise => ({
          id: exercise.id,
          name: exercise.name,
          category: workoutType.toLowerCase(),
          sets: Array.from({ length: exercise.sets }, (_, i) => ({
            reps: exercise.reps,
            weight: exercise.weight || 0,
            duration: exercise.duration || 0,
            restTime: exercise.restTime,
            completed: false,
          })),
          notes: exercise.notes || '',
          restTime: exercise.restTime,
          order: exercises.indexOf(exercise),
        })),
        isTemplate: true, // This is a template workout
        isPublic: false, // Private by default
        metadata: {
          averageRating: 0,
          totalRatings: 0,
          timesUsed: 0,
        },
      };

      const workoutId = await authService.createWorkout(workoutData);
      console.log('✅ Workout saved successfully with ID:', workoutId);
      
      // Navigate back to workouts page with success message
      navigate('/workouts', { state: { message: 'Workout created successfully!' } });
    } catch (error: any) {
      console.error('❌ Failed to save workout:', error);
      alert(`Failed to save workout: ${error.message}`);
    }
  };

  const goBack = () => {
    if (workoutName || exercises.length > 0) {
      if (window.confirm('Are you sure you want to leave? Your progress will be lost.')) {
        navigate('/workouts');
      }
    } else {
      navigate('/workouts');
    }
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={goBack} className="flex items-center">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-foreground">Create New Workout</h1>
          <div className="w-20"></div> {/* Spacer for centering */}
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {/* Workout Details */}
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Edit3 className="w-5 h-5 mr-2" />
                Workout Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Workout Name *</label>
                  <Input
                    placeholder="e.g., Morning Cardio Blast"
                    value={workoutName}
                    onChange={(e) => setWorkoutName(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Workout Type</label>
                  <select
                    value={workoutType}
                    onChange={(e) => setWorkoutType(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    } focus:ring-2 focus:ring-primary focus:border-transparent`}
                  >
                    {workoutTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  placeholder="Describe your workout..."
                  value={workoutDescription}
                  onChange={(e) => setWorkoutDescription(e.target.value)}
                  rows={3}
                  className={`w-full px-3 py-2 rounded-lg border ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-white border-gray-300 text-gray-900'
                  } focus:ring-2 focus:ring-primary focus:border-transparent`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Clock className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Estimated Duration</p>
                  <p className="text-lg font-semibold">{calculateEstimatedDuration()} min</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Exercises</p>
                  <p className="text-lg font-semibold">{exercises.length}</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Flame className="w-6 h-6 text-red-600 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Est. Calories</p>
                  <p className="text-lg font-semibold">{Math.floor(calculateEstimatedDuration() * 10)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exercises */}
          <Card className="card-hover">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <Dumbbell className="w-5 h-5 mr-2" />
                  Exercises ({exercises.length})
                </CardTitle>
                <Button 
                  onClick={() => setIsAddingExercise(true)}
                  className="flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Exercise
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {exercises.length === 0 ? (
                <div className="text-center py-8">
                  <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No exercises added yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Add exercises to build your workout routine
                  </p>
                  <Button onClick={() => setIsAddingExercise(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Exercise
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {exercises.map((exercise, index) => (
                    <div key={exercise.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium mr-3">
                            {index + 1}
                          </span>
                          <h3 className="font-semibold">{exercise.name}</h3>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingExercise(exercise.id)}
                          >
                            <Edit3 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeExercise(exercise.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {editingExercise === exercise.id ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div>
                            <label className="block text-xs font-medium mb-1">Sets</label>
                            <Input
                              type="number"
                              value={exercise.sets}
                              onChange={(e) => updateExercise(exercise.id, { sets: Number(e.target.value) })}
                              min="1"
                              className="text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">
                              {exercise.duration ? 'Duration (sec)' : 'Reps'}
                            </label>
                            <Input
                              type="number"
                              value={exercise.duration || exercise.reps}
                              onChange={(e) => {
                                if (exercise.duration) {
                                  updateExercise(exercise.id, { duration: Number(e.target.value) });
                                } else {
                                  updateExercise(exercise.id, { reps: Number(e.target.value) });
                                }
                              }}
                              min="1"
                              className="text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium mb-1">Rest (sec)</label>
                            <Input
                              type="number"
                              value={exercise.restTime}
                              onChange={(e) => updateExercise(exercise.id, { restTime: Number(e.target.value) })}
                              min="0"
                              className="text-sm"
                            />
                          </div>
                          <div className="flex items-end">
                            <Button
                              size="sm"
                              onClick={() => setEditingExercise(null)}
                              className="w-full"
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <div className="flex items-center space-x-4">
                            <span>{exercise.sets} sets</span>
                            <span>× {exercise.reps || exercise.duration} {exercise.reps ? 'reps' : 'sec'}</span>
                            <span>{exercise.restTime}s rest</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Exercise Database */}
          {isAddingExercise && (
            <Card className="card-hover">
              <CardHeader>
                <CardTitle>Choose Exercise</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {exerciseDatabase
                    .filter(ex => workoutType === 'All' || ex.category === workoutType)
                    .map((exercise) => (
                      <Button
                        key={exercise.name}
                        variant="outline"
                        onClick={() => addExerciseFromDatabase(exercise)}
                        className="h-auto p-3 flex flex-col items-start"
                      >
                        <span className="font-medium">{exercise.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {exercise.defaultSets} sets × {exercise.defaultReps || exercise.defaultDuration} 
                          {exercise.defaultReps ? ' reps' : ' sec'}
                        </span>
                      </Button>
                    ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" onClick={() => setIsAddingExercise(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Save Button */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={goBack}>
              Cancel
            </Button>
            <Button onClick={saveWorkout} disabled={!workoutName.trim() || exercises.length === 0}>
              <Save className="w-4 h-4 mr-2" />
              Save Workout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
