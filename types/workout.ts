export type MuscleGroup = 
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  defaultRestSeconds?: number;
  notes?: string;
}

export interface WorkoutSet {
  id: string;
  setNumber: number;
  weightKg: string;
  reps: string;
  completed: boolean;
  previousWeightKg?: string;
  previousReps?: string;
  isPR?: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  notes?: string;
  restSeconds: number;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  title: string;
  startTime: number; // timestamp
  endTime?: number;
  durationSeconds: number;
  exercises: WorkoutExercise[];
  totalVolumeKg: number;
  prCount?: number;
}

export interface RoutineTemplate {
  id: string;
  name: string;
  exercises: {
    exerciseId: string;
    exerciseName: string;
    targetSets: number;
    restSeconds: number;
  }[];
}

export interface UserSettings {
  theme: 'system' | 'light' | 'dark';
  defaultRestSeconds: number;
  soundEnabled: boolean;
  weightUnit: 'kg';
}
