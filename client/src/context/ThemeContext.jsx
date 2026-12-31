import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export const CHAT_THEMES = [
  {
    id: 'lavender-dreams',
    name: 'Lavender Dreams',
    description: 'Soft twilight lavender & gentle mist',
    preview: 'linear-gradient(135deg, #F2EBF6 0%, #E2D3EB 50%, #F9F6FB 100%)',
    bgClass: 'bg-gradient-to-br from-[#F9F6FB] via-[#F2EBF6] to-[#E9DDF2] dark:from-[#1E1928] dark:via-[#251E32] dark:to-[#1A1622]',
  },
  {
    id: 'pink-clouds',
    name: 'Pink Clouds',
    description: 'Warm pastel rose & sunset blush',
    preview: 'linear-gradient(135deg, #FEF7FA 0%, #FCEEF4 50%, #F8DCE9 100%)',
    bgClass: 'bg-gradient-to-br from-[#FEF7FA] via-[#FCEEF4] to-[#F8DCE9] dark:from-[#261A22] dark:via-[#2C1D28] dark:to-[#1D151B]',
  },
  {
    id: 'minimal-cream',
    name: 'Minimal Cream',
    description: 'Clean warm ivory paper aesthetic',
    preview: 'linear-gradient(135deg, #FFF9F5 0%, #FDF0E8 100%)',
    bgClass: 'bg-gradient-to-b from-[#FFF9F5] to-[#FDF0E8] dark:from-[#18151D] dark:to-[#201C26]',
  },
  {
    id: 'night-sky',
    name: 'Night Sky',
    description: 'Deep starry plum & soft moonlight',
    preview: 'linear-gradient(135deg, #1E1928 0%, #2D233D 55%, #18151D 100%)',
    bgClass: 'bg-gradient-to-br from-[#1B1724] via-[#261F34] to-[#15121B] text-cream-100',
  },
];

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('olc_dark_mode') === 'true');
  const [chatTheme, setChatTheme] = useState(() => localStorage.getItem('olc_chat_theme') || 'lavender-dreams');

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('olc_dark_mode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('olc_chat_theme', chatTheme);
  }, [chatTheme]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const currentChatTheme = CHAT_THEMES.find((t) => t.id === chatTheme) || CHAT_THEMES[0];

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode, toggleDarkMode, chatTheme, setChatTheme, currentChatTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
