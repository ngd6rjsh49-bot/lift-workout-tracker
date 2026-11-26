'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Trophy, ChevronRight, TrendingUp, X } from 'lucide-react';
import { Exercise, MuscleGroup } from '@/types/workout';
import { storage } from '@/lib/storage';

interface ExerciseStatsViewProps {
  exercises: Exercise[];
}

const MUSCLE_GROUPS: (MuscleGroup | 'Alle')[] = ['Alle', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];

export const ExerciseStatsView: React.FC<ExerciseStatsViewProps> = ({ exercises }) => {
  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | 'Alle'>('Alle');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  const filtered = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(query.toLowerCase());
    const matchesMuscle = selectedMuscle === 'Alle' || ex.muscleGroup === selectedMuscle;
    return matchesSearch && matchesMuscle;
  });

  // Calculate stats for detail modal
  const pr = selectedExercise ? storage.getPersonalRecord(selectedExercise.id) : null;
  const estimated1RM = selectedExercise ? storage.getEstimated1RM(selectedExercise.id) : 0;
  const points = selectedExercise ? storage.getProgressionPoints(selectedExercise.id) : [];

  return (
    <div className="pb-28 pt-safe">
      {/* Header */}
      <header className="px-5 pt-6 pb-4">
        <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
          Bibliotheek &amp; Progressie
        </span>
        <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[var(--text-primary)]">
          Oefeningen
        </h1>
      </header>

      {/* Search & Muscle Filters */}
      <div className="max-w-xl mx-auto px-4 mb-3">
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--bg-secondary)] dark:bg-[#121214] border border-[var(--border-hairline)] mb-2">
          <Search strokeWidth={1.5} className="w-4 h-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Zoek in bibliotheek..."
            className="w-full bg-transparent outline-none text-[15px] text-[var(--text-primary)] placeholder-[var(--text-secondary)]"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto py-1 no-scrollbar">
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

      {/* Exercise List */}
      <div className="max-w-xl mx-auto px-4 divide-y divide-[var(--border-hairline)]">
        {filtered.map((exercise) => {
          const itemPr = storage.getPersonalRecord(exercise.id);
          return (
            <div
              key={exercise.id}
              onClick={() => setSelectedExercise(exercise)}
              className="py-3.5 flex items-center justify-between cursor-pointer active:opacity-60 transition-opacity"
            >
              <div>
                <div className="text-[15px] font-medium text-[var(--text-primary)]">
                  {exercise.name}
                </div>
                <div className="text-[12px] text-[var(--text-secondary)] flex items-center gap-2">
                  <span>{exercise.muscleGroup}</span>
                  {itemPr && (
                    <span className="text-[11px] tabular-nums font-semibold text-[var(--text-primary)]">
                      &bull; PR {itemPr.maxWeight} kg
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-[var(--text-muted)]">
                <ChevronRight strokeWidth={1.5} className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Exercise Stats & Chart Modal */}
      <AnimatePresence>
        {selectedExercise && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              className="w-full max-w-lg bg-[var(--bg-primary)] dark:bg-[#000000] border-t sm:border border-[var(--border-hairline)] rounded-t-[28px] sm:rounded-[24px] max-h-[85vh] h-[85vh] flex flex-col overflow-hidden shadow-2xl"
            >
              {/* Header */}
              <div className="p-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
                    {selectedExercise.muscleGroup}
                  </span>
                  <h3 className="text-[18px] font-bold tracking-tight text-[var(--text-primary)]">
                    {selectedExercise.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedExercise(null)}
                  className="p-1 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <X strokeWidth={1.5} className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex-1 overflow-y-auto space-y-6">
                {/* 1RM & PR Highlight Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[var(--bg-secondary)] dark:bg-[#121214] border border-[var(--border-hairline)]">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      <Trophy strokeWidth={1.5} className="w-3.5 h-3.5 text-amber-500" />
                      Persoonlijk Record
                    </div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]">
                        {pr ? pr.maxWeight : '—'}
                      </span>
                      {pr && <span className="text-sm font-medium text-[var(--text-secondary)]">kg</span>}
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                      {pr ? `${pr.reps} reps op ${new Date(pr.date).toLocaleDateString('nl-NL')}` : 'Nog geen logs'}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--bg-secondary)] dark:bg-[#121214] border border-[var(--border-hairline)]">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      <TrendingUp strokeWidth={1.5} className="w-3.5 h-3.5 text-[#30D158]" />
                      Geschat 1RM
                    </div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold tabular-nums tracking-tight text-[var(--text-primary)]">
                        {estimated1RM > 0 ? estimated1RM : '—'}
                      </span>
                      {estimated1RM > 0 && <span className="text-sm font-medium text-[var(--text-secondary)]">kg</span>}
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                      Berekend via Epley formule
                    </p>
                  </div>
                </div>

                {/* Minimalist Line Graph (No heavy grids or cluttered axes) */}
                <div className="p-4 rounded-2xl bg-[var(--bg-secondary)]/50 dark:bg-[#121214]/50 border border-[var(--border-hairline)]">
                  <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)] block mb-3">
                    Krachtprogressie (Gewicht)
                  </span>

                  {points.length >= 2 ? (
                    <div className="pt-2">
                      <ProgressLineGraph points={points} />
                      <div className="flex justify-between items-center text-[10px] tabular-nums text-[var(--text-secondary)] mt-3 pt-2 border-t border-[var(--border-hairline)]">
                        <span>{new Date(points[0].date).toLocaleDateString('nl-NL', { month: 'short', day: 'numeric' })}</span>
                        <span>{new Date(points[points.length - 1].date).toLocaleDateString('nl-NL', { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  ) : points.length === 1 ? (
                    <div className="py-8 text-center text-[13px] text-[var(--text-secondary)]">
                      1 sessie gelogd ({points[0].maxWeight} kg). Voltooi meer trainingen om een voortgangsgrafiek te zien.
                    </div>
                  ) : (
                    <div className="py-8 text-center text-[13px] text-[var(--text-secondary)]">
                      Nog geen geschiedenis voor deze oefening.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Ultra-minimal SVG line chart without heavy grids
const ProgressLineGraph: React.FC<{ points: { date: number; maxWeight: number }[] }> = ({ points }) => {
  const width = 320;
  const height = 120;
  const paddingY = 16;
  const paddingX = 12;

  const weights = points.map((p) => p.maxWeight);
  const minWeight = Math.min(...weights);
  const maxWeight = Math.max(...weights);
  const diff = maxWeight - minWeight || 1;

  const getX = (idx: number) => paddingX + (idx / (points.length - 1)) * (width - paddingX * 2);
  const getY = (w: number) => height - paddingY - ((w - minWeight) / diff) * (height - paddingY * 2);

  const pathD = points.reduce((acc, p, idx) => {
    const x = getX(idx);
    const y = getY(p.maxWeight);
    return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, '');

  return (
    <div className="w-full flex justify-center overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32 overflow-visible">
        {/* Soft background line */}
        <path
          d={pathD}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-[var(--text-primary)]"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {points.map((p, idx) => {
          const cx = getX(idx);
          const cy = getY(p.maxWeight);
          return (
            <g key={idx}>
              <circle
                cx={cx}
                cy={cy}
                r="3.5"
                className="fill-[var(--bg-primary)] stroke-[var(--text-primary)] stroke-2"
              />
              <text
                x={cx}
                y={cy - 8}
                textAnchor="middle"
                className="fill-[var(--text-primary)] text-[9px] font-semibold tabular-nums"
              >
                {p.maxWeight}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
