import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined;

export function createChatSocket() {
  return io(SOCKET_URL, {
    auth: (cb) => {
      cb({ token: localStorage.getItem('olc_token') || '' });
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 2000,
    reconnectionDelayMax: 15000,
  });
}
