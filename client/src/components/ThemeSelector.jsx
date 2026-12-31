import React from 'react';
import { Check, Palette } from 'lucide-react';
import { CHAT_THEMES, useTheme } from '../context/ThemeContext';

export default function ThemeSelector({ onSelect }) {
  const { chatTheme, setChatTheme } = useTheme();

  const handleChoose = (themeId) => {
    setChatTheme(themeId);
    if (onSelect) onSelect(themeId);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-semibold text-charcoal dark:text-cream-100">
        <Palette size={16} className="text-lavender-500" />
        <span>Chat Background Theme</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CHAT_THEMES.map((theme) => {
          const active = chatTheme === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => handleChoose(theme.id)}
              className={`group flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                active
                  ? 'border-roseAccent bg-pastelPink/20 shadow-soft dark:bg-roseAccent/15'
                  : 'border-lavender/20 bg-white/80 hover:border-lavender dark:bg-night-card dark:border-night-border'
              }`}
            >
              <div
                className="w-11 h-11 rounded-xl shrink-0 border border-black/5 shadow-inner flex items-center justify-center"
                style={{ background: theme.preview }}
              >
                {active && <Check size={16} className={theme.id === 'night-sky' ? 'text-white' : 'text-charcoal'} />}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-charcoal dark:text-cream-100 truncate">{theme.name}</p>
                <p className="text-xs text-charcoal-muted dark:text-cream-200/60 line-clamp-1">{theme.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
