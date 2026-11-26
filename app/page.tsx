'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Play, ChevronRight, Settings, Moon, Sun, Download, Upload, Dumbbell } from 'lucide-react';
import { storage } from '@/lib/storage';
import { WorkoutSession, RoutineTemplate, Exercise, UserSettings, MuscleGroup } from '@/types/workout';
import { triggerHaptic } from '@/lib/sound';
import { ActivityHeatmap } from '@/components/ActivityHeatmap';
import { BottomNav } from '@/components/BottomNav';
import { ActiveWorkoutView } from '@/components/ActiveWorkoutView';
import { HistoryView } from '@/components/HistoryView';
import { ExerciseStatsView } from '@/components/ExerciseStatsView';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'workout' | 'history' | 'stats'>('workout');
  
  // App state
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [templates, setTemplates] = useState<RoutineTemplate[]>([]);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'dark',
    defaultRestSeconds: 90,
    soundEnabled: true,
    weightUnit: 'kg',
  });

  const [settingsOpen, setSettingsOpen] = useState(false);

  // Initialize data on mount
  useEffect(() => {
    setMounted(true);
    const loadedEx = storage.getExercises();
    const loadedTemplates = storage.getTemplates();
    const loadedHist = storage.getHistory();
    const loadedActive = storage.getActiveWorkout();
    const loadedSettings = storage.getSettings();

    setExercises(loadedEx);
    setTemplates(loadedTemplates);
    setHistory(loadedHist);
    setActiveWorkout(loadedActive);
    setSettings(loadedSettings);

    // Register service worker if available
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      const swUrl = `${window.location.pathname.replace(/\/$/, '')}/sw.js`;
      navigator.serviceWorker.register(swUrl).catch(() => {});
    }
  }, []);

  // Theme effect
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else if (settings.theme === 'light') {
      root.classList.remove('dark');
    } else {
      // System mode
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
    storage.saveSettings(settings);
  }, [settings, mounted]);

  // Handle active workout sync
  const handleUpdateActiveWorkout = (updated: WorkoutSession) => {
    setActiveWorkout(updated);
    storage.saveActiveWorkout(updated);
  };

  const handleCancelWorkout = () => {
    setActiveWorkout(null);
    storage.saveActiveWorkout(null);
  };

  const handleFinishWorkout = (finished: WorkoutSession) => {
    setActiveWorkout(null);
    storage.saveActiveWorkout(null);
    const updatedHistory = storage.addCompletedWorkout(finished);
    setHistory(updatedHistory);
    setActiveTab('history');
  };

  // Start Empty Workout
  const handleStartEmptyWorkout = () => {
    triggerHaptic('medium');
    const newSession: WorkoutSession = {
      id: `session-${Date.now()}`,
      title: 'Workout',
      startTime: Date.now(),
      durationSeconds: 0,
      exercises: [],
      totalVolumeKg: 0,
    };
    setActiveWorkout(newSession);
    storage.saveActiveWorkout(newSession);
  };

  // Start From Template
  const handleStartTemplate = (template: RoutineTemplate) => {
    triggerHaptic('medium');
    const workoutExercises = template.exercises.map((item, idx) => {
      const sets = [];
      for (let s = 1; s <= item.targetSets; s++) {
        const prevData = storage.getPreviousSetData(item.exerciseId, s - 1);
        sets.push({
          id: `set-${Date.now()}-${idx}-${s}`,
          setNumber: s,
          weightKg: '',
          reps: '',
          completed: false,
          previousWeightKg: prevData?.weightKg,
          previousReps: prevData?.reps,
        });
      }

      return {
        id: `we-${Date.now()}-${idx}`,
        exerciseId: item.exerciseId,
        exerciseName: item.exerciseName,
        restSeconds: item.restSeconds || 90,
        sets,
      };
    });

    const session: WorkoutSession = {
      id: `session-${Date.now()}`,
      title: template.name,
      startTime: Date.now(),
      durationSeconds: 0,
      exercises: workoutExercises,
      totalVolumeKg: 0,
    };

    setActiveWorkout(session);
    storage.saveActiveWorkout(session);
  };

  const handleAddNewGlobalExercise = (name: string, muscleGroup: MuscleGroup): Exercise => {
    const newEx: Exercise = {
      id: `custom-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name,
      muscleGroup,
      defaultRestSeconds: 90,
    };
    const updated = storage.addExercise(newEx);
    setExercises(updated);
    return newEx;
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = storage.deleteCompletedWorkout(id);
    setHistory(updated);
  };

  // Backup Import/Export
  const handleExportData = () => {
    const json = storage.exportDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lift-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (storage.importDataJson(content)) {
        alert('Back-up succesvol hersteld!');
        window.location.reload();
      } else {
        alert('Fout bij het importeren van back-upbestand.');
      }
    };
    reader.readAsText(file);
  };

  if (!mounted) return null;

  // If in active workout mode, show Active Workout Fullscreen view
  if (activeWorkout) {
    return (
      <ActiveWorkoutView
        workout={activeWorkout}
        onUpdateWorkout={handleUpdateActiveWorkout}
        onFinishWorkout={handleFinishWorkout}
        onCancelWorkout={handleCancelWorkout}
        availableExercises={exercises}
        onAddNewGlobalExercise={handleAddNewGlobalExercise}
      />
    );
  }

  // Today's formatted uppercase date
  const todayFormatted = new Date().toLocaleDateString('nl-NL', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).toUpperCase();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] dark:bg-[#000000] text-[var(--text-primary)]">
      {/* Tab: Workout (Home) */}
      {activeTab === 'workout' && (
        <main className="max-w-xl mx-auto px-5 pt-safe pb-28">
          {/* Top Bar with Date & Settings */}
          <div className="flex items-center justify-between pt-6 pb-2">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-[var(--text-secondary)]">
              {todayFormatted}
            </span>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full transition-colors"
              aria-label="Instellingen"
            >
              <Settings strokeWidth={1.5} className="w-5 h-5" />
            </button>
          </div>

          <h1 className="text-[28px] font-bold tracking-[-0.03em] text-[var(--text-primary)] mb-4">
            Workout
          </h1>

          {/* Activity Heatmap */}
          <div className="mb-6 p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-hairline)]">
            <ActivityHeatmap history={history} />
          </div>

          {/* Big Start Empty Workout Button */}
          <button
            onClick={handleStartEmptyWorkout}
            className="w-full py-4 px-5 rounded-2xl bg-[var(--text-primary)] text-[var(--bg-primary)] font-semibold text-[15px] tracking-tight flex items-center justify-between active:scale-[0.98] transition-all shadow-sm mb-6"
          >
            <span className="flex items-center gap-2.5">
              <Plus strokeWidth={2.2} className="w-5 h-5" />
              Start lege workout
            </span>
            <span className="text-[12px] opacity-70">Direct beginnen</span>
          </button>

          {/* Templates Section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
                Routines &amp; Templates
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]">
                {templates.length} beschikbaar
              </span>
            </div>

            <div className="space-y-2.5">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  onClick={() => handleStartTemplate(tpl)}
                  className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--border-hairline)] hover:border-[var(--text-secondary)]/30 cursor-pointer active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
                        {tpl.name}
                      </h3>
                      <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                        {tpl.exercises.map((e) => e.exerciseName).join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[var(--bg-secondary)] dark:bg-[#1C1C1E] flex items-center justify-center text-[var(--text-primary)]">
                        <Play strokeWidth={1.5} className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* Tab: Geschiedenis */}
      {activeTab === 'history' && (
        <HistoryView history={history} onDeleteWorkout={handleDeleteHistoryItem} />
      )}

      {/* Tab: Oefeningen / Stats */}
      {activeTab === 'stats' && <ExerciseStatsView exercises={exercises} />}

      {/* Bottom Floating Navigation Bar */}
      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Settings Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              className="w-full max-w-lg bg-[var(--bg-primary)] dark:bg-[#000000] border-t sm:border border-[var(--border-hairline)] rounded-t-[28px] sm:rounded-[24px] p-5 pb-8 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <h3 className="text-[17px] font-semibold text-[var(--text-primary)]">
                  Instellingen
                </h3>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="text-[13px] font-medium text-[var(--text-secondary)]"
                >
                  Gereed
                </button>
              </div>

              {/* Theme Toggle */}
              <div>
                <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)] block mb-2">
                  Thema (Esthetiek)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['system', 'light', 'dark'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setSettings({ ...settings, theme: t })}
                      className={`py-2.5 rounded-xl text-[13px] font-medium capitalize transition-all ${
                        settings.theme === t
                          ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                          : 'bg-[var(--bg-secondary)] dark:bg-[#121214] text-[var(--text-secondary)]'
                      }`}
                    >
                      {t === 'system' ? 'Systeem' : t === 'light' ? 'Light' : 'OLED Dark'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Default Rest Time */}
              <div>
                <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)] block mb-2">
                  Standaard Rusttimer
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {[60, 90, 120, 150].map((sec) => (
                    <button
                      key={sec}
                      onClick={() => setSettings({ ...settings, defaultRestSeconds: sec })}
                      className={`py-2 rounded-xl text-[13px] font-medium tabular-nums transition-all ${
                        settings.defaultRestSeconds === sec
                          ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                          : 'bg-[var(--bg-secondary)] dark:bg-[#121214] text-[var(--text-secondary)]'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              {/* Data Backup & Restore */}
              <div className="pt-2 border-t border-[var(--border-hairline)] space-y-2">
                <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)] block mb-2">
                  Lokale Back-up
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={handleExportData}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[var(--bg-secondary)] dark:bg-[#121214] border border-[var(--border-hairline)] text-[13px] font-medium text-[var(--text-primary)] flex items-center justify-center gap-1.5"
                  >
                    <Download strokeWidth={1.5} className="w-4 h-4" />
                    Exporteren (JSON)
                  </button>

                  <label className="flex-1 py-2.5 px-3 rounded-xl bg-[var(--bg-secondary)] dark:bg-[#121214] border border-[var(--border-hairline)] text-[13px] font-medium text-[var(--text-primary)] flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload strokeWidth={1.5} className="w-4 h-4" />
                    Importeren
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportData}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
