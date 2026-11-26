'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Volume2, VolumeX } from 'lucide-react';
import { playTimerCompleteBeep, triggerHaptic } from '@/lib/sound';

interface FloatingRestTimerProps {
  initialSeconds: number;
  isOpen: boolean;
  onClose: () => void;
  soundEnabled?: boolean;
}

export const FloatingRestTimer: React.FC<FloatingRestTimerProps> = ({
  initialSeconds,
  isOpen,
  onClose,
  soundEnabled = true,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(initialSeconds);
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [sound, setSound] = useState(soundEnabled);

  useEffect(() => {
    setSecondsRemaining(initialSeconds);
    setTotalSeconds(initialSeconds);
  }, [initialSeconds, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    if (secondsRemaining <= 0) {
      if (sound) playTimerCompleteBeep();
      triggerHaptic('success');
      const timer = setTimeout(() => {
        onClose();
      }, 1500);
      return () => clearTimeout(timer);
    }

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, secondsRemaining, sound, onClose]);

  const addTime = (delta: number) => {
    triggerHaptic('light');
    setSecondsRemaining((prev) => {
      const next = Math.max(0, prev + delta);
      if (next > totalSeconds) setTotalSeconds(next);
      return next;
    });
  };

  const progress = totalSeconds > 0 ? (secondsRemaining / totalSeconds) * 100 : 0;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: 80, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 80, opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', damping: 24, stiffness: 300 }}
          className="fixed bottom-20 left-0 right-0 z-40 px-4 pointer-events-none"
        >
          <div className="max-w-sm mx-auto pointer-events-auto bg-[var(--bg-secondary)]/95 dark:bg-[#121214]/95 backdrop-blur-2xl border border-[var(--border-hairline)] rounded-2xl p-3 shadow-2xl relative overflow-hidden">
            {/* Subtle Green Progress Line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-black/5 dark:bg-white/5">
              <motion.div
                className="h-full bg-[#30D158] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              {/* Left: Time and label */}
              <div className="flex items-baseline gap-2 pl-1">
                <span className="text-[10px] font-semibold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
                  Rust
                </span>
                <span className="text-2xl font-bold tabular-nums tracking-tight text-[var(--text-primary)]">
                  {formatTime(secondsRemaining)}
                </span>
              </div>

              {/* Center controls (-15s, +15s) */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => addTime(-15)}
                  className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 text-[11px] tabular-nums font-medium text-[var(--text-secondary)] transition-all flex items-center gap-0.5"
                >
                  <Minus strokeWidth={1.5} className="w-3 h-3" />
                  15s
                </button>
                <button
                  onClick={() => addTime(15)}
                  className="px-2 py-1 rounded-lg bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 active:scale-95 text-[11px] tabular-nums font-medium text-[var(--text-secondary)] transition-all flex items-center gap-0.5"
                >
                  <Plus strokeWidth={1.5} className="w-3 h-3" />
                  15s
                </button>
              </div>

              {/* Right: Sound toggle and Skip */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSound(!sound)}
                  className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-lg"
                  aria-label="Toggle sound"
                >
                  {sound ? <Volume2 strokeWidth={1.5} className="w-4 h-4 text-[#30D158]" /> : <VolumeX strokeWidth={1.5} className="w-4 h-4 opacity-40" />}
                </button>

                <button
                  onClick={() => {
                    triggerHaptic('light');
                    onClose();
                  }}
                  className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-lg bg-black/5 dark:bg-white/5"
                  aria-label="Skip rest timer"
                >
                  <X strokeWidth={1.5} className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
