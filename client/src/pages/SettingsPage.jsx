import React, { useState } from 'react';
import { Bell, Lock, Save, Upload } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AppLayout from '../components/AppLayout';
import ProfileCard from '../components/ProfileCard';
import ThemeSelector from '../components/ThemeSelector';

export default function SettingsPage() {
  const { user, updateUserState } = useAuth();
  const { darkMode, setDarkMode, chatTheme } = useTheme();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [nativeLanguage, setNativeLanguage] = useState(user?.nativeLanguage || 'Telugu');
  const [learningLanguage, setLearningLanguage] = useState(user?.learningLanguage || 'Hindi');
  const [notificationsEnabled, setNotificationsEnabled] = useState(user?.settings?.notificationsEnabled ?? true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const uploadRes = await api.post('/upload?folder=avatars', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      const { data } = await api.put('/users/profile', { displayName, bio, nativeLanguage, learningLanguage, avatarUrl: uploadRes.data.url });
      updateUserState(data);
      setStatusMessage('Profile picture updated!');
    } catch (err) {
      setStatusMessage(err.response?.data?.message || 'Avatar upload failed.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage('');
    try {
      const { data } = await api.put('/users/profile', { displayName, bio, nativeLanguage, learningLanguage, avatarUrl: user?.avatarUrl || null });
      await api.put('/users/settings', {
        chatTheme,
        darkMode,
        notificationsEnabled,
        preferredTranslationTarget: learningLanguage === 'Telugu' ? 'te' : 'hi',
      });
      updateUserState(data);
      setStatusMessage('Profile & preferences saved!');
    } catch (err) {
      setStatusMessage(err.response?.data?.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    try {
      await api.put('/users/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setStatusMessage('Password updated successfully!');
    } catch (err) {
      setStatusMessage(err.response?.data?.message || 'Failed to update password.');
    }
  };

  return (
    <AppLayout title="Profile & Settings" subtitle="Customize your profile, theme, and language preferences">
      <div className="max-w-4xl mx-auto space-y-6">
        {statusMessage && (
          <div className="px-4 py-3 rounded-2xl bg-lavender-100 dark:bg-lavender/20 text-sm font-medium text-lavender-600 dark:text-lavender-200">
            {statusMessage}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1"><ProfileCard profile={user} isOnline /></div>
          <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/90 dark:bg-night-card border border-lavender/25 text-sm font-semibold shadow-soft hover:border-lavender">
            <Upload size={16} />
            <span>Change Photo</span>
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </label>
        </div>

        <form onSubmit={handleSaveProfile} className="rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft space-y-5">
          <h3 className="font-display text-lg font-semibold text-charcoal dark:text-cream-100">Profile & Preferences</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Display Name</label>
              <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Bio</label>
              <input value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A short note about you..." className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Language I Teach</label>
              <select value={nativeLanguage} onChange={(e) => setNativeLanguage(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm">
                <option value="Telugu">Telugu</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Language I Am Learning</label>
              <select value={learningLanguage} onChange={(e) => setLearningLanguage(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm">
                <option value="Hindi">Hindi</option>
                <option value="Telugu">Telugu</option>
              </select>
            </div>
          </div>

          <ThemeSelector />

          <div className="flex flex-wrap gap-4 pt-2">
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm">
              <input type="checkbox" checked={notificationsEnabled} onChange={(e) => setNotificationsEnabled(e.target.checked)} className="rounded text-roseAccent focus:ring-lavender" />
              <Bell size={15} className="text-lavender-500" />
              <span>Enable message notifications</span>
            </label>
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm">
              <input type="checkbox" checked={darkMode} onChange={(e) => setDarkMode(e.target.checked)} className="rounded text-roseAccent focus:ring-lavender" />
              <span>Dark mode</span>
            </label>
          </div>

          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl brand-gradient text-white font-semibold text-sm shadow-soft">
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </form>

        <form onSubmit={handlePasswordChange} className="rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2">
            <Lock size={17} className="text-roseAccent" />
            <h3 className="font-display text-lg font-semibold text-charcoal dark:text-cream-100">Update Password</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password" className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
            <input type="password" required minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (min 6 chars)" className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-2xl bg-lavender-100 hover:bg-lavender-200 dark:bg-lavender/20 text-lavender-600 dark:text-lavender-200 text-sm font-semibold transition-colors">
            Change Password
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
