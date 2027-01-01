import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './swagger.js';
import { verifyToken } from './middleware/auth.js';
import { query } from './db.js';
import { ensureSeeded } from './services/seed.js';
import { userConnected, userDisconnected } from './services/presence.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import chatRoutes, { isParticipant } from './routes/chat.js';
import messageRoutes from './routes/messages.js';
import vocabularyRoutes from './routes/vocabulary.js';
import contentRoutes from './routes/content.js';

const app = express();
const server = http.createServer(app);

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const corsOptions = {
  origin: allowedOrigins,
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));

if (process.env.NODE_ENV !== 'production') {
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
}

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Our Little Corner API',
    health: '/api/health',
    swagger: '/swagger',
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    const dbRes = await query('SELECT COUNT(*)::int AS user_count FROM users');
    res.json({
      status: 'ok',
      database: 'connected',
      seededUsers: dbRes.rows[0]?.user_count ?? 0,
      utc: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      error: err.message,
      utc: new Date().toISOString(),
    });
  }
});

app.get('/swagger.json', (_req, res) => {
  res.json(swaggerSpec);
});

app.use('/swagger', swaggerUi.serve, swaggerUi.setup(null, { swaggerOptions: { url: '/swagger.json' } }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/vocabulary', vocabularyRoutes);
app.use('/api', contentRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'An unexpected error occurred.' });
});

const io = new Server(server, {
  cors: corsOptions,
  transports: ['websocket', 'polling'],
});
app.set('io', io);

io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    const payload = verifyToken(token);
    socket.userId = Number(payload.sub);
    return next();
  } catch {
    return next(new Error('Invalid token'));
  }
});

io.on('connection', async (socket) => {
  const userId = socket.userId;
  const becameOnline = userConnected(userId, socket.id);

  try {
    const convs = await query(
      'SELECT conversation_id FROM conversation_participants WHERE user_id = $1',
      [userId]
    );
    for (const row of convs.rows) {
      socket.join(`conv:${row.conversation_id}`);
    }
  } catch (err) {
    console.warn('Socket room join failed:', err.message);
  }

  if (becameOnline) {
    socket.broadcast.emit('UserStatusChanged', { userId, isOnline: true });
  }

  socket.on('SendTyping', async ({ conversationId, isTyping }) => {
    if (await isParticipant(Number(conversationId), userId)) {
      socket.to(`conv:${conversationId}`).emit('UserTyping', { conversationId, userId, isTyping });
    }
  });

  socket.on('disconnect', () => {
    const wentOffline = userDisconnected(userId, socket.id);
    if (wentOffline) {
      socket.broadcast.emit('UserStatusChanged', { userId, isOnline: false });
    }
  });
});

const port = Number(process.env.PORT) || 5000;
server.listen(port, () => {
  console.log(`Our Little Corner backend listening on port ${port}`);
  ensureSeeded();
});
