# Our Little Corner — API Documentation

Base URL (local): `http://localhost:5000/api`  
Socket.io URL: `http://localhost:5000` (pass JWT via `auth: { token }`)

All endpoints except `GET /api/health` and `POST /api/auth/login` require `Authorization: Bearer <jwt>`.

## Health & Authentication
- `GET /api/health` — Returns `{ status: "ok", utc }`.
- `POST /api/auth/login` — Body: `{ username, password }`. Returns `{ token, user }`.

## Users & Settings
- `GET /api/users/me`
- `PUT /api/users/profile`
- `PUT /api/users/settings`
- `PUT /api/users/password`

## Chat & Messages
- `GET /api/chat/conversations`
- `GET /api/chat/conversations/:conversationId/messages?page=1&pageSize=30`
- `POST /api/chat/conversations/:conversationId/read`
- `POST /api/messages`
- `DELETE /api/messages/:messageId`
- `POST /api/messages/:messageId/reactions`

## Learning, Quizzes, Surprises, Memories, Upload & Translation
- `GET/POST /api/vocabulary`, `GET /api/vocabulary/word-of-the-day`, `GET /api/vocabulary/word-of-the-day/history`, `GET /api/vocabulary/favourites`, `POST /api/vocabulary/:id/favourite`, `POST /api/vocabulary/:id/learned`
- `GET /api/quiz/daily`, `POST /api/quiz/submit`, `GET /api/quiz/results/recent`
- `GET /api/daily-questions/today`, `GET /api/daily-questions/history`, `POST /api/daily-questions/:questionId/answers`
- `GET/POST /api/surprises`, `GET /api/surprises/random`
- `GET/POST /api/memories`, `DELETE /api/memories/:id`
- `POST /api/upload?folder=chat|voice|memories|avatars`
- `POST /api/translate`
