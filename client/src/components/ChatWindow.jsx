import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Search, Sparkles, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useTheme } from '../context/ThemeContext';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';

export default function ChatWindow() {
  const { user } = useAuth();
  const {
    activeConversation,
    messages,
    hasMore,
    loadingMessages,
    partnerOnline,
    partnerTyping,
    loadMessages,
    sendMessage,
    deleteMessage,
    reactToMessage,
    markConversationRead,
    sendTyping,
  } = useChat();
  const { currentChatTheme } = useTheme();

  const [replyTo, setReplyTo] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [surpriseModal, setSurpriseModal] = useState(null);
  const [page, setPage] = useState(1);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, partnerTyping]);

  useEffect(() => {
    const handleResize = () => {
      bottomRef.current?.scrollIntoView({ behavior: 'auto' });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (activeConversation?.id) markConversationRead(activeConversation.id);
  }, [activeConversation?.id, messages.length, markConversationRead]);

  const handleLoadOlder = async () => {
    if (!activeConversation?.id) return;
    const nextPage = page + 1;
    setPage(nextPage);
    await loadMessages(activeConversation.id, nextPage, true);
  };

  const handleOpenSurprise = async () => {
    try {
      const { data } = await api.get('/surprises/random');
      setSurpriseModal(data);
    } catch {
      setSurpriseModal({
        title: 'A Little Note',
        content: 'Learning a new language is difficult, but somehow learning it with you makes it interesting.',
      });
    }
  };

  const filteredMessages = searchQuery.trim()
    ? messages.filter((m) => m.content?.toLowerCase().includes(searchQuery.trim().toLowerCase()))
    : messages;

  const partner = activeConversation?.partner;

  return (
    <div className={`flex-1 flex flex-col h-full min-h-0 overflow-hidden ${currentChatTheme.bgClass} transition-colors duration-300`}>
      <div className="shrink-0 px-3 sm:px-6 py-2.5 sm:py-3 glass border-b border-lavender/15 dark:border-night-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl brand-gradient text-white font-semibold flex items-center justify-center shadow-sm">
              {(partner?.displayName || 'P')[0].toUpperCase()}
            </div>
            <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-night-card ${partnerOnline ? 'bg-emerald-400' : 'bg-gray-300'}`} />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-sm sm:text-base text-charcoal dark:text-cream-100 truncate">
              {partner?.displayName || 'Private Space'}
            </h3>
            <p className="text-xs text-charcoal-muted dark:text-cream-200/60">
              {partnerTyping ? (
                <span className="text-roseAccent font-medium animate-pulse">Someone is typing...</span>
              ) : partnerOnline ? (
                'Online now'
              ) : (
                'Offline'
              )}
            </p>
          </div>
        </div>

        <button type="button" onClick={() => setSearchOpen((s) => !s)} className="p-2 rounded-xl bg-white/80 dark:bg-night-card border border-lavender/20 text-charcoal-light hover:text-charcoal dark:text-cream-200" title="Search messages">
          <Search size={18} />
        </button>
      </div>

      {searchOpen && (
        <div className="px-4 sm:px-6 py-2.5 bg-white/85 dark:bg-night-card/90 border-b border-lavender/15 flex items-center gap-2">
          <Search size={16} className="text-charcoal-muted" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search in conversation..." className="flex-1 bg-transparent text-sm focus:outline-none text-charcoal dark:text-cream-100" />
          {searchQuery && <button type="button" onClick={() => setSearchQuery('')} className="text-xs text-roseAccent">Clear</button>}
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 sm:px-6 py-4 scrollbar-thin">
        {hasMore && (
          <div className="flex justify-center mb-4">
            <button type="button" disabled={loadingMessages} onClick={handleLoadOlder} className="px-4 py-1.5 rounded-full text-xs font-medium bg-white/85 dark:bg-night-card border border-lavender/25 text-charcoal-light hover:border-lavender shadow-sm">
              {loadingMessages ? 'Loading...' : 'Load earlier messages'}
            </button>
          </div>
        )}

        {filteredMessages.length === 0 && !loadingMessages && (
          <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
            <div className="w-14 h-14 rounded-3xl brand-gradient text-white flex items-center justify-center mb-3 shadow-soft">
              <Sparkles size={24} />
            </div>
            <h4 className="font-display text-lg font-semibold text-charcoal dark:text-cream-100">Start your conversation</h4>
            <p className="text-sm text-charcoal-muted dark:text-cream-200/70 max-w-sm mt-1">
              Say hello in Telugu or Hindi, send a voice note, or tap the gift icon for a sweet surprise.
            </p>
          </div>
        )}

        {filteredMessages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isMine={msg.senderId === user?.id} onReply={(m) => setReplyTo(m)} onDelete={deleteMessage} onReact={reactToMessage} />
        ))}

        {partnerTyping && (
          <div className="flex items-center gap-2 text-xs text-charcoal-muted dark:text-cream-200/70 py-1">
            <div className="flex gap-1 px-3 py-2 rounded-2xl bg-white/85 dark:bg-night-card border border-lavender/20">
              <span className="w-1.5 h-1.5 rounded-full bg-roseAccent animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-lavender animate-bounce [animation-delay:0.15s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-pastelPink-400 animate-bounce [animation-delay:0.3s]" />
            </div>
            <span>Someone is typing...</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <MessageInput onSendMessage={sendMessage} onTyping={sendTyping} onOpenSurprise={handleOpenSurprise} replyTo={replyTo} onCancelReply={() => setReplyTo(null)} />

      <AnimatePresence>
        {surpriseModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 backdrop-blur-sm p-4" onClick={() => setSurpriseModal(null)}>
            <motion.div initial={{ scale: 0.88, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="max-w-md w-full rounded-3xl bg-white dark:bg-night-card p-6 border border-pastelPink shadow-glow text-center relative">
              <button type="button" onClick={() => setSurpriseModal(null)} className="absolute top-4 right-4 p-1.5 rounded-full text-charcoal-muted hover:bg-lavender-100/60">
                <X size={16} />
              </button>
              <div className="w-14 h-14 mx-auto rounded-2xl brand-gradient text-white flex items-center justify-center mb-4 shadow-soft">
                <Gift size={26} />
              </div>
              <h4 className="font-display text-xl font-semibold text-charcoal dark:text-cream-100 mb-2">
                {surpriseModal.title || 'A Little Surprise'}
              </h4>
              <p className="text-sm sm:text-base text-charcoal-light dark:text-cream-200/90 leading-relaxed italic">
                “{surpriseModal.content}”
              </p>
              <button
                type="button"
                onClick={async () => {
                  await sendMessage({ content: `🎁 ${surpriseModal.content}`, messageType: 'surprise' });
                  setSurpriseModal(null);
                }}
                className="mt-5 w-full py-2.5 rounded-2xl brand-gradient text-white text-sm font-medium shadow-soft"
              >
                Share in Chat
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
