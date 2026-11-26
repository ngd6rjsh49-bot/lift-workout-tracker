'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Weight, ChevronRight, Trash2, Award } from 'lucide-react';
import { WorkoutSession } from '@/types/workout';
import { triggerHaptic } from '@/lib/sound';

interface HistoryViewProps {
  history: WorkoutSession[];
  onDeleteWorkout: (id: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ history, onDeleteWorkout }) => {
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutSession | null>(null);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    if (mins < 60) return `${mins} min`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}u ${remMins}m`;
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString('nl-NL', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="pb-28 pt-safe">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
          Geschiedenis
        </span>
        <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[var(--text-primary)]">
          Workouts
        </h1>
      </header>

      {/* List */}
      <div className="max-w-xl mx-auto px-4 space-y-3">
        {history.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-[15px] text-[var(--text-secondary)] font-medium">
              Nog geen workouts opgeslagen
            </p>
            <p className="text-[13px] text-[var(--text-muted)] mt-1">
              Voltooi je eerste training in het Workout-scherm.
            </p>
          </div>
        ) : (
          history.map((session) => (
            <motion.div
              key={session.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedWorkout(session)}
              className="bg-[var(--card-bg)] border border-[var(--border-hairline)] rounded-2xl p-4 cursor-pointer hover:border-[var(--text-secondary)]/30 transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
                    {session.title}
                  </h3>
                  <div className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {formatDate(session.startTime)}
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[var(--text-muted)]">
                  {session.prCount && session.prCount > 0 ? (
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-500 mr-2 bg-amber-500/10 px-2 py-0.5 rounded-full">
                      <Award strokeWidth={1.5} className="w-3 h-3" />
                      {session.prCount} PR
                    </div>
                  ) : null}
                  <ChevronRight strokeWidth={1.5} className="w-4 h-4" />
                </div>
              </div>

              {/* Metrics Pills */}
              <div className="flex items-center gap-4 mt-3 pt-3 border-t border-[var(--border-hairline)] text-[12px] tabular-nums text-[var(--text-secondary)]">
                <span className="flex items-center gap-1">
                  <Clock strokeWidth={1.5} className="w-3.5 h-3.5" />
                  {formatDuration(session.durationSeconds)}
                </span>
                <span className="flex items-center gap-1">
                  <Weight strokeWidth={1.5} className="w-3.5 h-3.5" />
                  {session.totalVolumeKg} kg
                </span>
                <span>
                  {session.exercises.length} {session.exercises.length === 1 ? 'oefening' : 'oefeningen'}
                </span>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Workout Detail Modal */}
      <AnimatePresence>
        {selectedWorkout && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              className="w-full max-w-lg bg-[var(--bg-primary)] dark:bg-[#000000] border-t sm:border border-[var(--border-hairline)] rounded-t-[28px] sm:rounded-[24px] max-h-[90vh] h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            >
              {/* Detail Header */}
              <div className="p-5 border-b border-[var(--border-hairline)] flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
                    {formatDate(selectedWorkout.startTime)}
                  </span>
                  <h2 className="text-[20px] font-bold tracking-tight text-[var(--text-primary)]">
                    {selectedWorkout.title}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedWorkout(null)}
                  className="px-3 py-1.5 rounded-full bg-[var(--bg-secondary)] dark:bg-[#121214] text-[13px] font-medium text-[var(--text-secondary)]"
                >
                  Sluiten
                </button>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-3 gap-2 p-4 bg-[var(--bg-secondary)]/40 dark:bg-[#121214]/40 border-b border-[var(--border-hairline)] text-center">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">Duur</div>
                  <div className="text-[15px] font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                    {formatDuration(selectedWorkout.durationSeconds)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">Volume</div>
                  <div className="text-[15px] font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                    {selectedWorkout.totalVolumeKg} kg
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">PRs</div>
                  <div className="text-[15px] font-bold tabular-nums text-[var(--text-primary)] mt-0.5">
                    {selectedWorkout.prCount || 0}
                  </div>
                </div>
              </div>

              {/* Exercises Detail List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {selectedWorkout.exercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--card-bg)]"
                  >
                    <h4 className="text-[15px] font-semibold text-[var(--text-primary)] mb-2">
                      {ex.exerciseName}
                    </h4>

                    <div className="space-y-1.5">
                      {ex.sets.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center justify-between text-[13px] tabular-nums py-1 border-b border-[var(--border-hairline)]/50 last:border-none"
                        >
                          <span className="text-[var(--text-secondary)] w-12 font-medium">
                            Set {s.setNumber}
                          </span>
                          <span className="font-semibold text-[var(--text-primary)]">
                            {s.weightKg || '0'} kg &times; {s.reps || '0'} reps
                          </span>
                          <span className="w-12 text-right">
                            {s.isPR ? (
                              <span className="text-[10px] uppercase font-bold text-amber-500">PR</span>
                            ) : s.completed ? (
                              <span className="text-[#30D158]">✓</span>
                            ) : (
                              <span className="text-[var(--text-muted)]">—</span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Delete Workout Action */}
              <div className="p-4 border-t border-[var(--border-hairline)] flex justify-end">
                <button
                  onClick={() => {
                    if (confirm('Weet je zeker dat je deze workout uit de geschiedenis wilt verwijderen?')) {
                      triggerHaptic('medium');
                      onDeleteWorkout(selectedWorkout.id);
                      setSelectedWorkout(null);
                    }
                  }}
                  className="px-4 py-2 rounded-xl text-red-500 hover:bg-red-500/10 text-[13px] font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 strokeWidth={1.5} className="w-4 h-4" />
                  Workout verwijderen
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
