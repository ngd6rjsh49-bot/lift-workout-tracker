'use client';

import React from 'react';
import { Dumbbell, History, LineChart } from 'lucide-react';

interface BottomNavProps {
  activeTab: 'workout' | 'history' | 'stats';
  onSelectTab: (tab: 'workout' | 'history' | 'stats') => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 pb-safe pointer-events-none">
      <div className="max-w-md mx-auto px-6 pb-4 pt-2">
        <div className="pointer-events-auto h-14 bg-[var(--bg-secondary)]/85 dark:bg-[#121214]/85 backdrop-blur-xl border border-[var(--border-hairline)] rounded-full flex items-center justify-around px-4 shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
          <button
            onClick={() => onSelectTab('workout')}
            className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-200 ${
              activeTab === 'workout'
                ? 'text-[var(--text-primary)] scale-110'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            aria-label="Workout"
          >
            <Dumbbell strokeWidth={1.5} className="w-5 h-5" />
          </button>

          <button
            onClick={() => onSelectTab('history')}
            className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-200 ${
              activeTab === 'history'
                ? 'text-[var(--text-primary)] scale-110'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            aria-label="Geschiedenis"
          >
            <History strokeWidth={1.5} className="w-5 h-5" />
          </button>

          <button
            onClick={() => onSelectTab('stats')}
            className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-200 ${
              activeTab === 'stats'
                ? 'text-[var(--text-primary)] scale-110'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            aria-label="Oefeningen & Stats"
          >
            <LineChart strokeWidth={1.5} className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
};
