import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import FloatingHearts from './FloatingHearts';
import { useChat } from '../context/ChatContext';

export default function AppLayout({ title, subtitle, rightPanel = null, headerRight = null, fullHeight = false, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { heartBurst } = useChat();

  return (
    <div className={`${fullHeight ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'} flex soft-gradient relative`}>
      <FloatingHearts burstKey={heartBurst?.id} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 min-h-0 relative z-10">
        <Header title={title} subtitle={subtitle} onMenuClick={() => setSidebarOpen(true)} rightSlot={headerRight} />

        <div className={`flex-1 flex min-h-0 ${fullHeight ? 'overflow-hidden' : ''}`}>
          <main className={`flex-1 min-w-0 min-h-0 ${fullHeight ? 'flex flex-col h-full overflow-hidden' : 'p-4 sm:p-6 lg:p-8'}`}>
            {children}
          </main>

          {rightPanel && (
            <aside className="hidden xl:block w-80 shrink-0 border-l border-lavender/15 dark:border-night-border p-5 overflow-y-auto bg-white/40 dark:bg-night-card/40 backdrop-blur-md">
              {rightPanel}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
