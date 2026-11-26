import { Exercise, RoutineTemplate } from '@/types/workout';

export const INITIAL_EXERCISES: Exercise[] = [
  // Chest
  { id: 'bench-press', name: 'Barbell Bench Press', muscleGroup: 'Chest', defaultRestSeconds: 120 },
  { id: 'incline-dumbbell-press', name: 'Incline Dumbbell Press', muscleGroup: 'Chest', defaultRestSeconds: 90 },
  { id: 'cable-chest-fly', name: 'Cable Chest Fly', muscleGroup: 'Chest', defaultRestSeconds: 60 },
  { id: 'dips', name: 'Chest Dips', muscleGroup: 'Chest', defaultRestSeconds: 90 },
  { id: 'push-ups', name: 'Push-Ups', muscleGroup: 'Chest', defaultRestSeconds: 60 },

  // Back
  { id: 'lat-pulldown', name: 'Lat Pulldown', muscleGroup: 'Back', defaultRestSeconds: 90 },
  { id: 'barbell-row', name: 'Barbell Row', muscleGroup: 'Back', defaultRestSeconds: 90 },
  { id: 'seated-cable-row', name: 'Seated Cable Row', muscleGroup: 'Back', defaultRestSeconds: 75 },
  { id: 'pull-ups', name: 'Pull-Ups', muscleGroup: 'Back', defaultRestSeconds: 120 },
  { id: 'deadlift', name: 'Conventional Deadlift', muscleGroup: 'Back', defaultRestSeconds: 150 },

  // Legs
  { id: 'barbell-squat', name: 'Barbell Back Squat', muscleGroup: 'Legs', defaultRestSeconds: 150 },
  { id: 'romanian-deadlift', name: 'Romanian Deadlift (RDL)', muscleGroup: 'Legs', defaultRestSeconds: 120 },
  { id: 'leg-press', name: 'Leg Press', muscleGroup: 'Legs', defaultRestSeconds: 90 },
  { id: 'leg-curl', name: 'Lying Leg Curl', muscleGroup: 'Legs', defaultRestSeconds: 60 },
  { id: 'leg-extension', name: 'Leg Extension', muscleGroup: 'Legs', defaultRestSeconds: 60 },
  { id: 'standing-calf-raise', name: 'Standing Calf Raise', muscleGroup: 'Legs', defaultRestSeconds: 60 },

  // Shoulders
  { id: 'overhead-press', name: 'Overhead Barbell Press', muscleGroup: 'Shoulders', defaultRestSeconds: 120 },
  { id: 'dumbbell-lateral-raise', name: 'Dumbbell Lateral Raise', muscleGroup: 'Shoulders', defaultRestSeconds: 60 },
  { id: 'rear-delt-fly', name: 'Rear Delt Fly / Reverse Pec Deck', muscleGroup: 'Shoulders', defaultRestSeconds: 60 },
  { id: 'cable-face-pull', name: 'Face Pull', muscleGroup: 'Shoulders', defaultRestSeconds: 60 },

  // Arms
  { id: 'barbell-bicep-curl', name: 'Barbell Bicep Curl', muscleGroup: 'Arms', defaultRestSeconds: 60 },
  { id: 'incline-dumbbell-curl', name: 'Incline Dumbbell Curl', muscleGroup: 'Arms', defaultRestSeconds: 60 },
  { id: 'tricep-rope-pushdown', name: 'Tricep Rope Pushdown', muscleGroup: 'Arms', defaultRestSeconds: 60 },
  { id: 'skull-crusher', name: 'Lying Tricep Extension (Skull Crusher)', muscleGroup: 'Arms', defaultRestSeconds: 75 },
  { id: 'hammer-curl', name: 'Dumbbell Hammer Curl', muscleGroup: 'Arms', defaultRestSeconds: 60 },

  // Core
  { id: 'hanging-leg-raise', name: 'Hanging Leg Raise', muscleGroup: 'Core', defaultRestSeconds: 60 },
  { id: 'cable-crunch', name: 'Kneeling Cable Crunch', muscleGroup: 'Core', defaultRestSeconds: 60 },
  { id: 'plank', name: 'Weighted Plank', muscleGroup: 'Core', defaultRestSeconds: 60 }
];

export const INITIAL_TEMPLATES: RoutineTemplate[] = [
  {
    id: 'push-day',
    name: 'Push (Borst, Schouders, Triceps)',
    exercises: [
      { exerciseId: 'bench-press', exerciseName: 'Barbell Bench Press', targetSets: 4, restSeconds: 120 },
      { exerciseId: 'incline-dumbbell-press', exerciseName: 'Incline Dumbbell Press', targetSets: 3, restSeconds: 90 },
      { exerciseId: 'dumbbell-lateral-raise', exerciseName: 'Dumbbell Lateral Raise', targetSets: 4, restSeconds: 60 },
      { exerciseId: 'tricep-rope-pushdown', exerciseName: 'Tricep Rope Pushdown', targetSets: 3, restSeconds: 60 }
    ]
  },
  {
    id: 'pull-day',
    name: 'Pull (Rug, Achterkant Schouders, Biceps)',
    exercises: [
      { exerciseId: 'lat-pulldown', exerciseName: 'Lat Pulldown', targetSets: 4, restSeconds: 90 },
      { exerciseId: 'seated-cable-row', exerciseName: 'Seated Cable Row', targetSets: 3, restSeconds: 75 },
      { exerciseId: 'rear-delt-fly', exerciseName: 'Rear Delt Fly / Reverse Pec Deck', targetSets: 4, restSeconds: 60 },
      { exerciseId: 'barbell-bicep-curl', exerciseName: 'Barbell Bicep Curl', targetSets: 3, restSeconds: 60 }
    ]
  },
  {
    id: 'legs-day',
    name: 'Legs (Quadriceps, Hamstrings, Kuiten)',
    exercises: [
      { exerciseId: 'barbell-squat', exerciseName: 'Barbell Back Squat', targetSets: 4, restSeconds: 150 },
      { exerciseId: 'romanian-deadlift', exerciseName: 'Romanian Deadlift (RDL)', targetSets: 3, restSeconds: 120 },
      { exerciseId: 'leg-extension', exerciseName: 'Leg Extension', targetSets: 3, restSeconds: 60 },
      { exerciseId: 'standing-calf-raise', exerciseName: 'Standing Calf Raise', targetSets: 4, restSeconds: 60 }
    ]
  }
];
