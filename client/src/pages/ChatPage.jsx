import React from 'react';
import AppLayout from '../components/AppLayout';
import ChatWindow from '../components/ChatWindow';
import ProfileCard from '../components/ProfileCard';
import ThemeSelector from '../components/ThemeSelector';
import { useChat } from '../context/ChatContext';
import api from '../api/client';

export default function ChatPage() {
  const { activeConversation, partnerOnline } = useChat();

  const handleThemeSelect = async (themeId) => {
    try {
      await api.put('/users/settings', { chatTheme: themeId });
    } catch {
      // already saved locally
    }
  };

  return (
    <AppLayout
      title="Private Chat"
      subtitle="Real-time Telugu & Hindi conversation"
      fullHeight
      rightPanel={
        <div className="space-y-6">
          <ProfileCard profile={activeConversation?.partner} isOnline={partnerOnline} />
          <ThemeSelector onSelect={handleThemeSelect} />
        </div>
      }
    >
      <ChatWindow />
    </AppLayout>
  );
}
