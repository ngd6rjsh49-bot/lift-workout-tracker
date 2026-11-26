'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Plus } from 'lucide-react';
import { Exercise, MuscleGroup } from '@/types/workout';

interface ExercisePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  exercises: Exercise[];
  onSelectExercise: (exercise: Exercise) => void;
  onAddNewExercise: (name: string, muscleGroup: MuscleGroup) => void;
}

const MUSCLE_GROUPS: (MuscleGroup | 'Alle')[] = ['Alle', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];

export const ExercisePickerModal: React.FC<ExercisePickerModalProps> = ({
  isOpen,
  onClose,
  exercises,
  onSelectExercise,
  onAddNewExercise,
}) => {
  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'Alle'>('Alle');
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseMuscle, setNewExerciseMuscle] = useState<MuscleGroup>('Chest');

  if (!isOpen) return null;

  const filtered = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(query.toLowerCase());
    const matchesMuscle = selectedMuscle === 'Alle' || ex.muscleGroup === selectedMuscle;
    return matchesSearch && matchesMuscle;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExerciseName.trim()) return;
    onAddNewExercise(newExerciseName.trim(), newExerciseMuscle);
    setNewExerciseName('');
    setIsCreatingNew(false);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 26, stiffness: 280 }}
          className="w-full max-w-lg bg-[var(--bg-primary)] dark:bg-[#000000] border-t sm:border border-[var(--border-hairline)] rounded-t-[28px] sm:rounded-[24px] max-h-[85vh] h-[85vh] flex flex-col overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="p-4 pb-2 border-b border-[var(--border-hairline)] flex items-center justify-between">
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--text-primary)]">
              {isCreatingNew ? 'Nieuwe oefening' : 'Oefening toevoegen'}
            </h3>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X strokeWidth={1.5} className="w-5 h-5" />
            </button>
          </div>

          {!isCreatingNew ? (
            <>
              {/* Search Bar */}
              <div className="p-4 pb-2">
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[var(--bg-secondary)] dark:bg-[#121214] border border-[var(--border-hairline)]">
                  <Search strokeWidth={1.5} className="w-4 h-4 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Zoek oefening..."
                    className="w-full bg-transparent outline-none text-[15px] text-[var(--text-primary)] placeholder-[var(--text-secondary)]"
                    autoFocus
                  />
                  {query && (
                    <button onClick={() => setQuery('')}>
                      <X strokeWidth={1.5} className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    </button>
                  )}
                </div>

                {/* Muscle Group Pills */}
                <div className="flex gap-1.5 overflow-x-auto py-2.5 no-scrollbar">
                  {MUSCLE_GROUPS.map((mg) => (
                    <button
                      key={mg}
                      onClick={() => setSelectedMuscle(mg)}
                      className={`px-3 py-1 text-[12px] font-medium rounded-full whitespace-nowrap transition-all ${
                        selectedMuscle === mg
                          ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                          : 'bg-[var(--bg-secondary)] dark:bg-[#121214] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {mg}
                    </button>
                  ))}
                </div>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto px-4 divide-y divide-[var(--border-hairline)]">
                {filtered.map((exercise) => (
                  <button
                    key={exercise.id}
                    onClick={() => {
                      onSelectExercise(exercise);
                      onClose();
                    }}
                    className="w-full text-left py-3.5 flex items-center justify-between group active:opacity-60 transition-opacity"
                  >
                    <div>
                      <div className="text-[15px] font-medium text-[var(--text-primary)]">
                        {exercise.name}
                      </div>
                      <div className="text-[12px] text-[var(--text-secondary)]">
                        {exercise.muscleGroup}
                      </div>
                    </div>
                    <Plus strokeWidth={1.5} className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]" />
                  </button>
                ))}

                {filtered.length === 0 && (
                  <div className="py-12 text-center">
                    <p className="text-[14px] text-[var(--text-secondary)] mb-4">
                      Geen oefening gevonden met &ldquo;{query}&rdquo;
                    </p>
                    <button
                      onClick={() => {
                        setNewExerciseName(query);
                        setIsCreatingNew(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-[var(--text-primary)] text-[var(--bg-primary)] text-[13px] font-medium inline-flex items-center gap-2"
                    >
                      <Plus strokeWidth={1.5} className="w-4 h-4" />
                      &ldquo;{query}&rdquo; toevoegen
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Quick Create Button */}
              <div className="p-4 border-t border-[var(--border-hairline)]">
                <button
                  onClick={() => setIsCreatingNew(true)}
                  className="w-full py-2.5 rounded-xl border border-dashed border-[var(--border-hairline)] text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus strokeWidth={1.5} className="w-4 h-4" />
                  Nieuwe eigen oefening aanmaken
                </button>
              </div>
            </>
          ) : (
            /* Create New Exercise Form */
            <form onSubmit={handleCreate} className="p-4 flex flex-col flex-1 justify-between">
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)] block mb-1.5">
                    Naam van oefening
                  </label>
                  <input
                    type="text"
                    value={newExerciseName}
                    onChange={(e) => setNewExerciseName(e.target.value)}
                    placeholder="bijv. Incline Cable Curl"
                    required
                    className="w-full px-3.5 py-3 rounded-xl bg-[var(--bg-secondary)] dark:bg-[#121214] border border-[var(--border-hairline)] text-[15px] text-[var(--text-primary)] outline-none"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)] block mb-1.5">
                    Spiergroep
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {MUSCLE_GROUPS.filter((m) => m !== 'Alle').map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setNewExerciseMuscle(m as MuscleGroup)}
                        className={`py-2 rounded-xl text-[13px] font-medium transition-all ${
                          newExerciseMuscle === m
                            ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                            : 'bg-[var(--bg-secondary)] dark:bg-[#121214] text-[var(--text-secondary)]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(false)}
                  className="flex-1 py-3 rounded-xl bg-[var(--bg-secondary)] dark:bg-[#121214] text-[14px] font-medium text-[var(--text-secondary)]"
                >
                  Terug
                </button>
                <button
                  type="submit"
                  disabled={!newExerciseName.trim()}
                  className="flex-1 py-3 rounded-xl bg-[var(--text-primary)] text-[var(--bg-primary)] text-[14px] font-medium disabled:opacity-50"
                >
                  Opslaan
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
