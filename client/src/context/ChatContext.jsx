import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../api/client';
import { createChatSocket } from '../api/socket';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [partnerOnline, setPartnerOnline] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [heartBurst, setHeartBurst] = useState(null);
  const [connectionState, setConnectionState] = useState('disconnected');

  const connectionRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const activeConvIdRef = useRef(null);

  useEffect(() => {
    activeConvIdRef.current = activeConversation?.id || null;
  }, [activeConversation]);

  const fetchConversations = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const { data } = await api.get('/chat/conversations');
      setConversations(data);
      setUnreadCount(data.reduce((sum, c) => sum + (c.unreadCount || 0), 0));
      if (data.length > 0 && !activeConvIdRef.current) {
        setActiveConversation(data[0]);
        setPartnerOnline(Boolean(data[0].partner?.isOnline));
      }
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    }
  }, [isAuthenticated]);

  const loadMessages = useCallback(async (conversationId, page = 1, append = false) => {
    if (!conversationId) return;
    setLoadingMessages(true);
    try {
      const { data } = await api.get(`/chat/conversations/${conversationId}/messages`, {
        params: { page, pageSize: 30 },
      });
      setHasMore(data.hasMore);
      setMessages((prev) => (append ? [...data.items, ...prev] : data.items));
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (activeConversation?.id) {
      loadMessages(activeConversation.id, 1, false);
    }
  }, [activeConversation?.id, loadMessages]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (connectionRef.current) {
        connectionRef.current.disconnect();
        connectionRef.current = null;
      }
      setConnectionState('disconnected');
      return;
    }

    fetchConversations();

    const socket = createChatSocket();
    connectionRef.current = socket;

    socket.on('connect', () => setConnectionState('connected'));
    socket.on('disconnect', () => setConnectionState('disconnected'));
    socket.io.on('reconnect_attempt', () => setConnectionState('reconnecting'));

    socket.on('ReceiveMessage', (msg) => {
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      if (msg.senderId !== user?.id) setUnreadCount((c) => c + 1);
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === msg.conversationId
            ? { ...conv, lastMessage: msg.content || '[Media]', lastMessageAt: msg.createdAt }
            : conv
        )
      );
    });

    socket.on('MessageDeleted', ({ messageId }) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, isDeleted: true, content: 'This message was deleted' } : m))
      );
    });

    socket.on('ReactionUpdated', ({ messageId, reactions }) => {
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions } : m)));
      if (reactions?.some((r) => r.emoji === '❤️' || r.emoji === '❤')) {
        setHeartBurst({ id: Date.now(), messageId });
        setTimeout(() => setHeartBurst(null), 1600);
      }
    });

    socket.on('MessagesRead', ({ messageIds, readerId }) => {
      if (readerId !== user?.id) {
        setMessages((prev) => prev.map((m) => (messageIds.includes(m.id) ? { ...m, isRead: true } : m)));
      }
    });

    socket.on('UserTyping', ({ userId, isTyping }) => {
      if (userId !== user?.id) {
        setPartnerTyping(isTyping);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        if (isTyping) typingTimeoutRef.current = setTimeout(() => setPartnerTyping(false), 3500);
      }
    });

    socket.on('UserStatusChanged', ({ userId, isOnline }) => {
      if (userId !== user?.id) setPartnerOnline(isOnline);
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, user?.id, fetchConversations]);

  const sendMessage = async ({ content, messageType = 'text', replyToMessageId = null, attachment = null }) => {
    if (!activeConversation?.id) return null;
    const { data } = await api.post('/messages', {
      conversationId: activeConversation.id,
      content,
      messageType,
      replyToMessageId,
      attachment,
    });
    setMessages((prev) => (prev.some((m) => m.id === data.id) ? prev : [...prev, data]));
    return data;
  };

  const deleteMessage = async (messageId) => {
    await api.delete(`/messages/${messageId}`);
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, isDeleted: true, content: 'This message was deleted' } : m))
    );
  };

  const reactToMessage = async (messageId, emoji) => {
    const { data } = await api.post(`/messages/${messageId}/reactions`, { emoji });
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reactions: data } : m)));
    if (emoji === '❤️' || emoji === '❤') {
      setHeartBurst({ id: Date.now(), messageId });
      setTimeout(() => setHeartBurst(null), 1600);
    }
  };

  const markConversationRead = useCallback(async (conversationId) => {
    if (!conversationId) return;
    try {
      await api.post(`/chat/conversations/${conversationId}/read`);
      setUnreadCount(0);
      setConversations((prev) => prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c)));
    } catch {
      // ignore
    }
  }, []);

  const sendTyping = (isTyping) => {
    if (connectionRef.current?.connected && activeConversation?.id) {
      connectionRef.current.emit('SendTyping', { conversationId: activeConversation.id, isTyping });
    }
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        setActiveConversation,
        messages,
        hasMore,
        loadingMessages,
        partnerOnline,
        partnerTyping,
        unreadCount,
        heartBurst,
        connectionState,
        fetchConversations,
        loadMessages,
        sendMessage,
        deleteMessage,
        reactToMessage,
        markConversationRead,
        sendTyping,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used inside ChatProvider');
  return ctx;
}
