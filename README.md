# Our Little Corner ❤️
**Two Languages, One Connection.**  
A private, responsive, installable PWA for Telugu–Hindi language exchange, real-time chat, voice messages, quizzes, daily questions, surprises, and shared memories.

---

## Stack (100% Free, Zero Credit Card / Autopay)
- **Frontend**: React 18 + Vite + Tailwind CSS + Framer Motion + Socket.io Client + PWA → **Vercel Hobby**
- **Backend**: Node.js (Express) + Socket.io + `pg` + JWT → **Render Free**
- **Database**: PostgreSQL → **Neon.tech** (or **Supabase**)
- **Media Storage**: **Cloudinary Free Tier**

---

## Running Locally

### 1. Live Free Database (Neon.tech)
1. Sign up on **Neon.tech** with GitHub (no credit card).
2. Create a project (`our-little-corner`), open the **SQL Editor**, and run:
   - `database/01_schema_postgres.sql`
   - `database/02_seed_postgres.sql`
3. Copy your `DATABASE_URL` connection string.

### 2. Backend (`backend/`)
```powershell
cd backend
copy .env.example .env
# Edit .env and paste your DATABASE_URL and JWT_SECRET
npm install
npm run dev
```

### 3. Frontend (`client/`)
```powershell
cd client
npm install
npm run dev
```
Open `http://localhost:5173` and sign in with `telugu_partner` / `ChangeMeTelugu123!` or `hindi_partner` / `ChangeMeHindi123!`.
