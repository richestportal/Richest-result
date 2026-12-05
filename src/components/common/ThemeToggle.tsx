import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

interface ThemeToggleProps {
  variant?: 'icon' | 'pill' | 'button';
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'icon',
  className = ''
}) => {
  const { theme, isDark, toggleTheme } = useTheme();

  if (variant === 'pill') {
    return (
      <button
        type="button"
        id="theme-toggle-pill"
        onClick={toggleTheme}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        className={`relative inline-flex items-center h-7 w-14 rounded-full transition-colors focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
          isDark ? 'bg-emerald-950 border border-emerald-500/50' : 'bg-slate-200 border border-slate-300'
        } ${className}`}
      >
        <span className="sr-only">Toggle theme</span>
        <span
          className={`inline-block w-5 h-5 transform rounded-full bg-white shadow-md transition-transform flex items-center justify-center ${
            isDark ? 'translate-x-7 bg-slate-900 text-amber-300' : 'translate-x-1 bg-white text-slate-700'
          }`}
        >
          {isDark ? (
            <Moon className="w-3 h-3 text-amber-300 fill-amber-300/30" />
          ) : (
            <Sun className="w-3 h-3 text-amber-500 fill-amber-500/30" />
          )}
        </span>
      </button>
    );
  }

  if (variant === 'button') {
    return (
      <button
        type="button"
        id="theme-toggle-button"
        onClick={toggleTheme}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
          isDark
            ? 'bg-slate-900 hover:bg-slate-800 text-amber-300 border-slate-700'
            : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-xs'
        } ${className}`}
      >
        {isDark ? (
          <>
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span>Light Mode</span>
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5 text-slate-600" />
            <span>Dark Mode</span>
          </>
        )}
      </button>
    );
  }

  // Default icon button
  return (
    <button
      type="button"
      id="theme-toggle-icon"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
      className={`p-2 rounded-xl transition-colors border cursor-pointer ${
        isDark
          ? 'bg-slate-900 hover:bg-slate-800 text-amber-300 border-slate-700 hover:border-amber-400/50'
          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 hover:text-emerald-700'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-300 transition-transform hover:rotate-45" />
      ) : (
        <Moon className="w-4 h-4 text-slate-600 transition-transform hover:-rotate-12" />
      )}
    </button>
  );
};
