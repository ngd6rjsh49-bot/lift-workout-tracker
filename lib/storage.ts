import { Exercise, RoutineTemplate, WorkoutSession, UserSettings } from '@/types/workout';
import { INITIAL_EXERCISES, INITIAL_TEMPLATES } from './initialData';

const STORAGE_KEYS = {
  EXERCISES: 'lift_exercises_v1',
  TEMPLATES: 'lift_templates_v1',
  HISTORY: 'lift_history_v1',
  ACTIVE_WORKOUT: 'lift_active_workout_v1',
  SETTINGS: 'lift_settings_v1',
};

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  defaultRestSeconds: 90,
  soundEnabled: true,
  weightUnit: 'kg',
};

export const storage = {
  getExercises: (): Exercise[] => {
    if (typeof window === 'undefined') return INITIAL_EXERCISES;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EXERCISES);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(INITIAL_EXERCISES));
        return INITIAL_EXERCISES;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_EXERCISES;
    }
  },

  saveExercises: (exercises: Exercise[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.EXERCISES, JSON.stringify(exercises));
  },

  addExercise: (exercise: Exercise): Exercise[] => {
    const list = storage.getExercises();
    const updated = [exercise, ...list];
    storage.saveExercises(updated);
    return updated;
  },

  getTemplates: (): RoutineTemplate[] => {
    if (typeof window === 'undefined') return INITIAL_TEMPLATES;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(INITIAL_TEMPLATES));
        return INITIAL_TEMPLATES;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_TEMPLATES;
    }
  },

  saveTemplates: (templates: RoutineTemplate[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  },

  getHistory: (): WorkoutSession[] => {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveHistory: (history: WorkoutSession[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  },

  addCompletedWorkout: (workout: WorkoutSession): WorkoutSession[] => {
    const list = storage.getHistory();
    const updated = [workout, ...list];
    storage.saveHistory(updated);
    return updated;
  },

  deleteCompletedWorkout: (id: string): WorkoutSession[] => {
    const list = storage.getHistory();
    const updated = list.filter((w) => w.id !== id);
    storage.saveHistory(updated);
    return updated;
  },

  getActiveWorkout: (): WorkoutSession | null => {
    if (typeof window === 'undefined') return null;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACTIVE_WORKOUT);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  saveActiveWorkout: (workout: WorkoutSession | null) => {
    if (typeof window === 'undefined') return;
    if (workout) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_WORKOUT, JSON.stringify(workout));
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_WORKOUT);
    }
  },

  getSettings: (): UserSettings => {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings: (settings: UserSettings) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },

  // Export all user data as JSON
  exportDataJson: (): string => {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        exercises: storage.getExercises(),
        templates: storage.getTemplates(),
        history: storage.getHistory(),
        settings: storage.getSettings(),
      },
      null,
      2
    );
  },

  // Import data backup
  importDataJson: (jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      if (data.exercises) storage.saveExercises(data.exercises);
      if (data.templates) storage.saveTemplates(data.templates);
      if (data.history) storage.saveHistory(data.history);
      if (data.settings) storage.saveSettings(data.settings);
      return true;
    } catch {
      return false;
    }
  },

  // Get previous set data for a specific exercise and set index from history
  getPreviousSetData: (exerciseId: string, setIndex: number): { weightKg?: string; reps?: string } | null => {
    const history = storage.getHistory();
    for (const session of history) {
      const matchEx = session.exercises.find((e) => e.exerciseId === exerciseId);
      if (matchEx && matchEx.sets && matchEx.sets[setIndex]) {
        const s = matchEx.sets[setIndex];
        if (s.completed && s.weightKg && s.reps) {
          return { weightKg: s.weightKg, reps: s.reps };
        }
      }
    }
    return null;
  },

  // Get Personal Record (heaviest completed weight) for an exercise
  getPersonalRecord: (exerciseId: string): { maxWeight: number; reps: number; date: number } | null => {
    const history = storage.getHistory();
    let best = { maxWeight: 0, reps: 0, date: 0 };
    for (const session of history) {
      const matchEx = session.exercises.find((e) => e.exerciseId === exerciseId);
      if (matchEx) {
        for (const s of matchEx.sets) {
          if (s.completed && s.weightKg) {
            const w = parseFloat(s.weightKg);
            const r = parseInt(s.reps || '1', 10);
            if (!isNaN(w) && w > best.maxWeight) {
              best = { maxWeight: w, reps: r, date: session.startTime };
            }
          }
        }
      }
    }
    return best.maxWeight > 0 ? best : null;
  },

  // Estimated 1RM via Epley formula: 1RM = Weight * (1 + Reps / 30)
  getEstimated1RM: (exerciseId: string): number => {
    const history = storage.getHistory();
    let highest1RM = 0;
    for (const session of history) {
      const matchEx = session.exercises.find((e) => e.exerciseId === exerciseId);
      if (matchEx) {
        for (const s of matchEx.sets) {
          if (s.completed && s.weightKg && s.reps) {
            const w = parseFloat(s.weightKg);
            const r = parseInt(s.reps, 10);
            if (!isNaN(w) && !isNaN(r) && w > 0 && r > 0) {
              const epley = r === 1 ? w : w * (1 + r / 30);
              if (epley > highest1RM) {
                highest1RM = epley;
              }
            }
          }
        }
      }
    }
    return Math.round(highest1RM * 10) / 10;
  },

  // Get progression history points for an exercise
  getProgressionPoints: (exerciseId: string): { date: number; maxWeight: number; volume: number }[] => {
    const history = storage.getHistory().slice().reverse(); // Chronological order
    const points: { date: number; maxWeight: number; volume: number }[] = [];

    for (const session of history) {
      const matchEx = session.exercises.find((e) => e.exerciseId === exerciseId);
      if (matchEx) {
        let maxW = 0;
        let vol = 0;
        for (const s of matchEx.sets) {
          if (s.completed && s.weightKg && s.reps) {
            const w = parseFloat(s.weightKg);
            const r = parseInt(s.reps, 10);
            if (!isNaN(w) && !isNaN(r)) {
              if (w > maxW) maxW = w;
              vol += w * r;
            }
          }
        }
        if (maxW > 0) {
          points.push({ date: session.startTime, maxWeight: maxW, volume: vol });
        }
      }
    }
    return points;
  },
};
