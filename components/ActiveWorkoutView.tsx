'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, MoreHorizontal, Plus, Trash2, Clock, ChevronDown, Award } from 'lucide-react';
import { WorkoutSession, WorkoutExercise, WorkoutSet, Exercise } from '@/types/workout';
import { storage } from '@/lib/storage';
import { triggerHaptic } from '@/lib/sound';
import { ExercisePickerModal } from './ExercisePickerModal';
import { FloatingRestTimer } from './FloatingRestTimer';

interface ActiveWorkoutViewProps {
  workout: WorkoutSession;
  onUpdateWorkout: (workout: WorkoutSession) => void;
  onFinishWorkout: (workout: WorkoutSession) => void;
  onCancelWorkout: () => void;
  availableExercises: Exercise[];
  onAddNewGlobalExercise: (name: string, muscleGroup: any) => Exercise;
}

export const ActiveWorkoutView: React.FC<ActiveWorkoutViewProps> = ({
  workout,
  onUpdateWorkout,
  onFinishWorkout,
  onCancelWorkout,
  availableExercises,
  onAddNewGlobalExercise,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(workout.durationSeconds || 0);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(workout.title);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [exerciseMenuId, setExerciseMenuId] = useState<string | null>(null);

  // Active rest timer
  const [restTimerOpen, setRestTimerOpen] = useState(false);
  const [restTimerSeconds, setRestTimerSeconds] = useState(90);

  // Stop watch timer
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        // Autosave duration every 5s
        if (next % 5 === 0) {
          onUpdateWorkout({ ...workout, durationSeconds: next });
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [workout, onUpdateWorkout]);

  const formatElapsed = (sec: number) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    if (hrs > 0) {
      return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Add Exercise
  const handleSelectExercise = (exercise: Exercise) => {
    // Look up previous set 1 for reference
    const prevData = storage.getPreviousSetData(exercise.id, 0);

    const newEx: WorkoutExercise = {
      id: `we-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      restSeconds: exercise.defaultRestSeconds || 90,
      sets: [
        {
          id: `s-${Date.now()}-1`,
          setNumber: 1,
          weightKg: '',
          reps: '',
          completed: false,
          previousWeightKg: prevData?.weightKg,
          previousReps: prevData?.reps,
        },
      ],
    };

    const updated = {
      ...workout,
      exercises: [...workout.exercises, newEx],
    };
    onUpdateWorkout(updated);
  };

  // Add Set
  const handleAddSet = (exerciseIndex: number) => {
    triggerHaptic('light');
    const updatedExercises = [...workout.exercises];
    const targetEx = updatedExercises[exerciseIndex];
    const nextSetNumber = targetEx.sets.length + 1;
    const prevSet = targetEx.sets[targetEx.sets.length - 1];

    // Look up previous history for this set number
    const prevHistory = storage.getPreviousSetData(targetEx.exerciseId, nextSetNumber - 1);

    const newSet: WorkoutSet = {
      id: `s-${Date.now()}-${nextSetNumber}`,
      setNumber: nextSetNumber,
      weightKg: prevSet?.weightKg || '',
      reps: prevSet?.reps || '',
      completed: false,
      previousWeightKg: prevHistory?.weightKg,
      previousReps: prevHistory?.reps,
    };

    targetEx.sets.push(newSet);
    onUpdateWorkout({ ...workout, exercises: updatedExercises });
  };

  // Remove Set
  const handleRemoveSet = (exerciseIndex: number, setIndex: number) => {
    triggerHaptic('medium');
    const updatedExercises = [...workout.exercises];
    const targetEx = updatedExercises[exerciseIndex];
    targetEx.sets.splice(setIndex, 1);
    // Renumber remaining sets
    targetEx.sets.forEach((s, idx) => {
      s.setNumber = idx + 1;
    });
    onUpdateWorkout({ ...workout, exercises: updatedExercises });
  };

  // Update Set Value
  const handleSetChange = (
    exerciseIndex: number,
    setIndex: number,
    field: 'weightKg' | 'reps',
    value: string
  ) => {
    const updatedExercises = [...workout.exercises];
    updatedExercises[exerciseIndex].sets[setIndex][field] = value;
    onUpdateWorkout({ ...workout, exercises: updatedExercises });
  };

  // Quick fill from previous value
  const handleQuickFillPrevious = (exerciseIndex: number, setIndex: number) => {
    const currentSet = workout.exercises[exerciseIndex].sets[setIndex];
    if (currentSet.previousWeightKg || currentSet.previousReps) {
      triggerHaptic('light');
      const updatedExercises = [...workout.exercises];
      if (currentSet.previousWeightKg) {
        updatedExercises[exerciseIndex].sets[setIndex].weightKg = currentSet.previousWeightKg;
      }
      if (currentSet.previousReps) {
        updatedExercises[exerciseIndex].sets[setIndex].reps = currentSet.previousReps;
      }
      onUpdateWorkout({ ...workout, exercises: updatedExercises });
    }
  };

  // Toggle Set Complete (triggers timer + haptic)
  const handleToggleSetComplete = (exerciseIndex: number, setIndex: number) => {
    const targetEx = workout.exercises[exerciseIndex];
    const targetSet = targetEx.sets[setIndex];
    const nextCompleted = !targetSet.completed;

    triggerHaptic(nextCompleted ? 'medium' : 'light');

    // Check if new PR
    let isPR = false;
    if (nextCompleted && targetSet.weightKg) {
      const currentPr = storage.getPersonalRecord(targetEx.exerciseId);
      const curWeight = parseFloat(targetSet.weightKg);
      if (!isNaN(curWeight) && (!currentPr || curWeight > currentPr.maxWeight)) {
        isPR = true;
      }
    }

    const updatedExercises = [...workout.exercises];
    updatedExercises[exerciseIndex].sets[setIndex] = {
      ...targetSet,
      completed: nextCompleted,
      isPR,
    };

    onUpdateWorkout({ ...workout, exercises: updatedExercises });

    // If set is completed, start floating rest timer
    if (nextCompleted) {
      const restTime = targetEx.restSeconds || 90;
      setRestTimerSeconds(restTime);
      setRestTimerOpen(true);
    }
  };

  // Finish Workout
  const handleFinish = () => {
    triggerHaptic('success');
    // Calculate total volume
    let totalVolume = 0;
    let prCount = 0;

    workout.exercises.forEach((ex) => {
      ex.sets.forEach((s) => {
        if (s.completed && s.weightKg && s.reps) {
          const w = parseFloat(s.weightKg) || 0;
          const r = parseInt(s.reps, 10) || 0;
          totalVolume += w * r;
          if (s.isPR) prCount++;
        }
      });
    });

    const finishedSession: WorkoutSession = {
      ...workout,
      durationSeconds: elapsedSeconds,
      endTime: Date.now(),
      totalVolumeKg: Math.round(totalVolume * 10) / 10,
      prCount,
    };

    onFinishWorkout(finishedSession);
  };

  // Remove Entire Exercise
  const handleRemoveExercise = (exerciseIndex: number) => {
    const updatedExercises = [...workout.exercises];
    updatedExercises.splice(exerciseIndex, 1);
    onUpdateWorkout({ ...workout, exercises: updatedExercises });
    setExerciseMenuId(null);
  };

  // Adjust Exercise Rest Time
  const handleUpdateExerciseRest = (exerciseIndex: number, seconds: number) => {
    const updatedExercises = [...workout.exercises];
    updatedExercises[exerciseIndex].restSeconds = seconds;
    onUpdateWorkout({ ...workout, exercises: updatedExercises });
    setExerciseMenuId(null);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] dark:bg-[#000000] pb-32 pt-safe">
      {/* Sticky Ultra-Clean Header */}
      <header className="sticky top-0 z-30 bg-[var(--bg-primary)]/90 dark:bg-[#000000]/90 backdrop-blur-xl border-b border-[var(--border-hairline)] px-4 py-3 flex items-center justify-between">
        <div className="flex-1 mr-2">
          {isEditingTitle ? (
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={() => {
                setIsEditingTitle(false);
                if (titleInput.trim()) {
                  onUpdateWorkout({ ...workout, title: titleInput.trim() });
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setIsEditingTitle(false);
                  if (titleInput.trim()) {
                    onUpdateWorkout({ ...workout, title: titleInput.trim() });
                  }
                }
              }}
              autoFocus
              className="text-[17px] font-semibold bg-transparent border-b border-[var(--text-primary)] outline-none text-[var(--text-primary)] w-full"
            />
          ) : (
            <button
              onClick={() => setIsEditingTitle(true)}
              className="text-left group flex items-center gap-1.5"
            >
              <h2 className="text-[18px] font-semibold tracking-tight text-[var(--text-primary)] truncate max-w-[200px] sm:max-w-xs">
                {workout.title}
              </h2>
              <span className="text-[11px] text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 transition-opacity">
                ✎
              </span>
            </button>
          )}

          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[12px] tabular-nums font-mono text-[var(--text-secondary)]">
              {formatElapsed(elapsedSeconds)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (confirm('Weet je zeker dat je deze workout wilt annuleren?')) {
                onCancelWorkout();
              }
            }}
            className="px-3 py-1.5 rounded-full text-[13px] font-medium text-[var(--text-secondary)] hover:text-red-500 transition-colors"
          >
            Annuleren
          </button>
          <button
            onClick={handleFinish}
            className="px-4 py-1.5 rounded-full bg-[var(--text-primary)] text-[var(--bg-primary)] text-[13px] font-semibold tracking-tight active:scale-95 transition-all shadow-sm"
          >
            Voltooien
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-xl mx-auto px-4 py-4 space-y-6">
        {workout.exercises.map((exerciseItem, exIdx) => (
          <section
            key={exerciseItem.id}
            className="bg-[var(--card-bg)] border border-[var(--border-hairline)] rounded-2xl p-4 transition-all"
          >
            {/* Exercise Header */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
                  {exerciseItem.exerciseName}
                </h3>
                <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] mt-0.5">
                  <span className="flex items-center gap-1">
                    <Clock strokeWidth={1.5} className="w-3 h-3" />
                    {exerciseItem.restSeconds}s rust
                  </span>
                  {exerciseItem.notes && (
                    <span className="italic truncate max-w-[160px]">&bull; {exerciseItem.notes}</span>
                  )}
                </div>
              </div>

              {/* Three dots menu */}
              <div className="relative">
                <button
                  onClick={() =>
                    setExerciseMenuId(exerciseMenuId === exerciseItem.id ? null : exerciseItem.id)
                  }
                  className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:bg-black/5 dark:active:bg-white/5"
                  aria-label="Opties"
                >
                  <MoreHorizontal strokeWidth={1.5} className="w-5 h-5" />
                </button>

                {exerciseMenuId === exerciseItem.id && (
                  <div className="absolute right-0 top-8 z-20 w-44 bg-[var(--bg-secondary)] dark:bg-[#1C1C1E] border border-[var(--border-hairline)] rounded-xl shadow-xl py-1 text-[13px]">
                    <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      Rusttijd instellen
                    </div>
                    {[60, 90, 120, 180].map((sec) => (
                      <button
                        key={sec}
                        onClick={() => handleUpdateExerciseRest(exIdx, sec)}
                        className={`w-full text-left px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/5 tabular-nums flex items-center justify-between ${
                          exerciseItem.restSeconds === sec ? 'font-semibold text-[#30D158]' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        <span>{sec} seconden</span>
                        {exerciseItem.restSeconds === sec && <span>✓</span>}
                      </button>
                    ))}
                    <div className="h-[1px] bg-[var(--border-hairline)] my-1" />
                    <button
                      onClick={() => handleRemoveExercise(exIdx)}
                      className="w-full text-left px-3 py-1.5 text-red-500 hover:bg-red-500/10 flex items-center gap-1.5"
                    >
                      <Trash2 strokeWidth={1.5} className="w-3.5 h-3.5" />
                      Oefening verwijderen
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Set Table */}
            <div className="space-y-1.5">
              {/* Table Column Labels */}
              <div className="grid grid-cols-12 gap-2 px-1 text-[10px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)] mb-1">
                <div className="col-span-2 text-center">SET</div>
                <div className="col-span-3 text-center">VORIGE</div>
                <div className="col-span-3 text-center">KG</div>
                <div className="col-span-2 text-center">REPS</div>
                <div className="col-span-2 text-center">✓</div>
              </div>

              {/* Set Rows */}
              {exerciseItem.sets.map((set, setIdx) => {
                const isCompleted = set.completed;
                return (
                  <motion.div
                    key={set.id}
                    layout
                    className={`grid grid-cols-12 gap-2 items-center py-1 px-1 rounded-xl transition-colors ${
                      isCompleted
                        ? 'bg-[var(--row-active)] opacity-85'
                        : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
                    }`}
                  >
                    {/* SET NUMBER */}
                    <div className="col-span-2 text-center">
                      <span className="text-[13px] font-semibold tabular-nums text-[var(--text-primary)]">
                        {set.setNumber}
                      </span>
                    </div>

                    {/* PREVIOUS RECORD (Click to quick-fill) */}
                    <div className="col-span-3 text-center">
                      {set.previousWeightKg && set.previousReps ? (
                        <button
                          type="button"
                          onClick={() => handleQuickFillPrevious(exIdx, setIdx)}
                          title="Klik om over te nemen"
                          className="text-[12px] tabular-nums text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors active:scale-95"
                        >
                          {set.previousWeightKg} &times; {set.previousReps}
                        </button>
                      ) : (
                        <span className="text-[12px] text-[var(--text-muted)]">—</span>
                      )}
                    </div>

                    {/* WEIGHT KG INPUT */}
                    <div className="col-span-3">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={set.weightKg}
                        placeholder={set.previousWeightKg || '0'}
                        onChange={(e) => handleSetChange(exIdx, setIdx, 'weightKg', e.target.value)}
                        className="w-full text-center py-2 rounded-lg bg-[var(--input-bg)] text-[15px] font-semibold tabular-nums text-[var(--text-primary)] outline-none border border-transparent focus:border-[var(--text-secondary)]/40 transition-all"
                      />
                    </div>

                    {/* REPS INPUT */}
                    <div className="col-span-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={set.reps}
                        placeholder={set.previousReps || '0'}
                        onChange={(e) => handleSetChange(exIdx, setIdx, 'reps', e.target.value)}
                        className="w-full text-center py-2 rounded-lg bg-[var(--input-bg)] text-[15px] font-semibold tabular-nums text-[var(--text-primary)] outline-none border border-transparent focus:border-[var(--text-secondary)]/40 transition-all"
                      />
                    </div>

                    {/* CHECKBOX BUTTON */}
                    <div className="col-span-2 flex justify-center">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        onClick={() => handleToggleSetComplete(exIdx, setIdx)}
                        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                          isCompleted
                            ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] shadow-sm'
                            : 'bg-[var(--input-bg)] border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                        aria-label="Complete set"
                      >
                        <motion.div
                          initial={false}
                          animate={{ scale: isCompleted ? 1 : 0.7 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                        >
                          <Check strokeWidth={2.2} className="w-4 h-4" />
                        </motion.div>
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom Actions for Exercise (+ Set, Remove Set) */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => handleAddSet(exIdx)}
                className="text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 transition-colors py-1 px-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
              >
                <Plus strokeWidth={1.5} className="w-3.5 h-3.5" />
                Set toevoegen
              </button>

              {exerciseItem.sets.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveSet(exIdx, exerciseItem.sets.length - 1)}
                  className="text-[11px] text-[var(--text-muted)] hover:text-red-500 transition-colors py-1 px-2"
                >
                  Laatste set wissen
                </button>
              )}
            </div>
          </section>
        ))}

        {/* Big Add Exercise Button */}
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="w-full py-4 rounded-2xl border border-dashed border-[var(--border-hairline)] bg-transparent hover:bg-[var(--bg-secondary)]/50 active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-[14px] font-medium text-[var(--text-primary)]"
        >
          <Plus strokeWidth={1.5} className="w-4 h-4" />
          Oefening toevoegen
        </button>
      </main>

      {/* Floating Rest Timer Component */}
      <FloatingRestTimer
        isOpen={restTimerOpen}
        initialSeconds={restTimerSeconds}
        onClose={() => setRestTimerOpen(false)}
      />

      {/* Exercise Picker Modal */}
      <ExercisePickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        exercises={availableExercises}
        onSelectExercise={handleSelectExercise}
        onAddNewExercise={(name, muscle) => {
          const created = onAddNewGlobalExercise(name, muscle);
          handleSelectExercise(created);
        }}
      />
    </div>
  );
};
