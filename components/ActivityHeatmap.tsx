'use client';

import React from 'react';
import { WorkoutSession } from '@/types/workout';

interface ActivityHeatmapProps {
  history: WorkoutSession[];
}

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({ history }) => {
  // 8 weeks = 56 days. 7 rows (Mon-Sun), 8 columns (weeks).
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Set of workout date strings 'YYYY-MM-DD'
  const workoutDates = new Set(
    history.map((h) => {
      const d = new Date(h.startTime);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );

  // Generate 8 weeks ending at the end of current week or today
  const days: { date: Date; dateStr: string; hasWorkout: boolean }[] = [];
  const totalDays = 56; // 8 weeks * 7 days

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateStr = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    days.push({
      date: d,
      dateStr,
      hasWorkout: workoutDates.has(dateStr),
    });
  }

  // Group into 8 columns of 7 days
  const weeks: typeof days[] = [];
  for (let i = 0; i < totalDays; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="py-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-medium tracking-[0.08em] uppercase text-[var(--text-secondary)]">
          Activiteit (Laatste 8 Weken)
        </span>
        <span className="text-[11px] tabular-nums text-[var(--text-secondary)]">
          {history.length} {history.length === 1 ? 'workout' : 'workouts'}
        </span>
      </div>
      
      <div className="flex gap-[6px] justify-between items-center py-1">
        {weeks.map((week, wIndex) => (
          <div key={wIndex} className="flex flex-col gap-[6px]">
            {week.map((day, dIndex) => (
              <div
                key={dIndex}
                title={day.date.toLocaleDateString('nl-NL', { weekday: 'short', month: 'short', day: 'numeric' })}
                className={`w-[11px] h-[11px] rounded-[3px] transition-all duration-300 ${
                  day.hasWorkout
                    ? 'bg-[var(--text-primary)] scale-105'
                    : 'bg-[var(--bg-secondary)] dark:bg-[#1A1A1E]'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
