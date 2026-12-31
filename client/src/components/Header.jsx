import React from 'react';
import { Menu, Moon, Sun, Wifi, WifiOff } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useChat } from '../context/ChatContext';

export default function Header({ title, subtitle, onMenuClick, rightSlot }) {
  const { darkMode, toggleDarkMode } = useTheme();
  const { connectionState } = useChat();

  return (
    <header className="sticky top-0 z-30 glass px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl bg-white/80 dark:bg-night-card border border-lavender/20 text-charcoal dark:text-cream-100"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <h2 className="font-display font-semibold text-lg sm:text-xl text-charcoal dark:text-cream-100 truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-charcoal-muted dark:text-cream-200/60 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {rightSlot}
        <span
          title={`Real-time status: ${connectionState}`}
          className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
            connectionState === 'connected'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
          }`}
        >
          {connectionState === 'connected' ? <Wifi size={12} /> : <WifiOff size={12} />}
          {connectionState === 'connected' ? 'Live' : 'Connecting'}
        </span>

        <button
          type="button"
          onClick={toggleDarkMode}
          className="p-2.5 rounded-xl bg-white/80 dark:bg-night-card border border-lavender/20 dark:border-night-border text-charcoal-light dark:text-cream-200 hover:border-lavender transition-colors"
          aria-label="Toggle dark mode"
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}
