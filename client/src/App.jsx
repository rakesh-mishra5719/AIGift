import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import WelcomePage from './pages/WelcomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ChatPage from './pages/ChatPage';
import TeluguClassroomPage from './pages/TeluguClassroomPage';
import HindiClassroomPage from './pages/HindiClassroomPage';
import WordOfTheDayPage from './pages/WordOfTheDayPage';
import LanguageChallengePage from './pages/LanguageChallengePage';
import DailyQuestionPage from './pages/DailyQuestionPage';
import LittleSurprisesPage from './pages/LittleSurprisesPage';
import MemoriesPage from './pages/MemoriesPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<WelcomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
      <Route path="/telugu" element={<ProtectedRoute><TeluguClassroomPage /></ProtectedRoute>} />
      <Route path="/hindi" element={<ProtectedRoute><HindiClassroomPage /></ProtectedRoute>} />
      <Route path="/word-of-the-day" element={<ProtectedRoute><WordOfTheDayPage /></ProtectedRoute>} />
      <Route path="/challenge" element={<ProtectedRoute><LanguageChallengePage /></ProtectedRoute>} />
      <Route path="/daily-question" element={<ProtectedRoute><DailyQuestionPage /></ProtectedRoute>} />
      <Route path="/surprises" element={<ProtectedRoute><LittleSurprisesPage /></ProtectedRoute>} />
      <Route path="/memories" element={<ProtectedRoute><MemoriesPage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
