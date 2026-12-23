'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import { Sun, Moon } from 'lucide-react';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'tripbutler_theme_v1';
const THEME_EVENT = 'tripbutler-theme-change';

function subscribeTheme(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

function getThemeServerSnapshot(): ThemeMode {
  return 'dark';
}

export function setAppTheme(theme: ThemeMode) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
  document.documentElement.setAttribute('data-theme', theme);
  window.dispatchEvent(new Event(THEME_EVENT));
}

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export default function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  // Sync DOM attribute with stored theme on mount and updates
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  if (compact) {
    return (
      <div
        role="group"
        aria-label="Theme selector"
        className={`inline-flex items-center p-0.5 rounded-xl bg-surface border border-border-subtle ${className}`}
      >
        <button
          type="button"
          onClick={() => setAppTheme('light')}
          aria-label="Switch to light theme"
          aria-pressed={theme === 'light'}
          title="Light theme"
          className={`min-w-[34px] min-h-[34px] sm:min-w-[36px] sm:min-h-[36px] short:min-w-[30px] short:min-h-[30px] px-2 rounded-lg flex items-center justify-center gap-1 text-xs font-medium transition-all cursor-pointer ${
            theme === 'light'
              ? 'bg-accent text-on-accent shadow-sm'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
          }`}
        >
          <Sun size={14} aria-hidden="true" />
          <span className="hidden lg:inline short:hidden">Light</span>
        </button>
        <button
          type="button"
          onClick={() => setAppTheme('dark')}
          aria-label="Switch to dark theme"
          aria-pressed={theme === 'dark'}
          title="Dark theme"
          className={`min-w-[34px] min-h-[34px] sm:min-w-[36px] sm:min-h-[36px] short:min-w-[30px] short:min-h-[30px] px-2 rounded-lg flex items-center justify-center gap-1 text-xs font-medium transition-all cursor-pointer ${
            theme === 'dark'
              ? 'bg-accent text-on-accent shadow-sm'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
          }`}
        >
          <Moon size={14} aria-hidden="true" />
          <span className="hidden lg:inline short:hidden">Dark</span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme selector"
      className={`inline-flex items-center p-1 rounded-2xl glass-strong border border-border shadow-xl ${className}`}
    >
      <button
        type="button"
        onClick={() => setAppTheme('light')}
        aria-label="Switch to light theme"
        aria-pressed={theme === 'light'}
        title="Light theme"
        className={`min-h-[36px] px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${
          theme === 'light'
            ? 'bg-accent text-on-accent shadow-sm'
            : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover/70'
        }`}
      >
        <Sun size={14} aria-hidden="true" />
        <span>Light</span>
      </button>
      <button
        type="button"
        onClick={() => setAppTheme('dark')}
        aria-label="Switch to dark theme"
        aria-pressed={theme === 'dark'}
        title="Dark theme"
        className={`min-h-[36px] px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${
          theme === 'dark'
            ? 'bg-accent text-on-accent shadow-sm'
            : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover/70'
        }`}
      >
        <Moon size={14} aria-hidden="true" />
        <span>Dark</span>
      </button>
    </div>
  );
}
