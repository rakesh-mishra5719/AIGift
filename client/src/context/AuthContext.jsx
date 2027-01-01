import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { setChatTheme, setDarkMode } = useTheme();
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('olc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const applyUserSettings = useCallback(
    (userData) => {
      if (userData?.settings?.chatTheme) setChatTheme(userData.settings.chatTheme);
      if (typeof userData?.settings?.darkMode === 'boolean') setDarkMode(userData.settings.darkMode);
    },
    [setChatTheme, setDarkMode]
  );

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('olc_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/users/me');
      setUser(data);
      localStorage.setItem('olc_user', JSON.stringify(data));
      applyUserSettings(data);
      return data;
    } catch {
      localStorage.removeItem('olc_token');
      localStorage.removeItem('olc_user');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [applyUserSettings]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password });
    localStorage.setItem('olc_token', data.token);
    localStorage.setItem('olc_user', JSON.stringify(data.user));
    setUser(data.user);
    applyUserSettings(data.user);
    return data.user;
  };

  const quickEnter = async (role = 'telugu') => {
    const { data } = await api.post('/auth/quick-enter', { role });
    localStorage.setItem('olc_token', data.token);
    localStorage.setItem('olc_user', JSON.stringify(data.user));
    setUser(data.user);
    applyUserSettings(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('olc_token');
    localStorage.removeItem('olc_user');
    setUser(null);
  };

  const updateUserState = (updated) => {
    setUser(updated);
    localStorage.setItem('olc_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: Boolean(user), login, quickEnter, logout, refreshProfile, updateUserState }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
