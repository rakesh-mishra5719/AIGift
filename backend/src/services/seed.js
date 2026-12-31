import bcrypt from 'bcryptjs';
import { query } from '../db.js';

async function ensureUser({ username, email, password, displayName, nativeLanguage, learningLanguage, preferredTarget }) {
  const existing = await query('SELECT id FROM users WHERE username = $1', [username]);
  if (existing.rows.length > 0) return existing.rows[0].id;

  const passwordHash = await bcrypt.hash(password, 10);
  const res = await query(
    'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
    [username, email, passwordHash]
  );
  const userId = res.rows[0].id;

  await query(
    `INSERT INTO user_profiles (user_id, display_name, native_language, learning_language)
     VALUES ($1, $2, $3, $4)`,
    [userId, displayName, nativeLanguage, learningLanguage]
  );

  await query(
    `INSERT INTO user_settings (user_id, preferred_translation_target)
     VALUES ($1, $2)`,
    [userId, preferredTarget]
  );

  return userId;
}

export async function ensureSeeded() {
  try {
    const teluguId = await ensureUser({
      username: process.env.SEED_TELUGU_USERNAME || 'telugu_partner',
      email: process.env.SEED_TELUGU_EMAIL || 'telugu@ourlittlecorner.local',
      password: process.env.SEED_TELUGU_PASSWORD || 'ChangeMeTelugu123!',
      displayName: process.env.SEED_TELUGU_NAME || 'Telugu Teacher',
      nativeLanguage: 'Telugu',
      learningLanguage: 'Hindi',
      preferredTarget: 'hi',
    });

    const hindiId = await ensureUser({
      username: process.env.SEED_HINDI_USERNAME || 'hindi_partner',
      email: process.env.SEED_HINDI_EMAIL || 'hindi@ourlittlecorner.local',
      password: process.env.SEED_HINDI_PASSWORD || 'ChangeMeHindi123!',
      displayName: process.env.SEED_HINDI_NAME || 'Hindi Teacher',
      nativeLanguage: 'Hindi',
      learningLanguage: 'Telugu',
      preferredTarget: 'te',
    });

    const convCheck = await query('SELECT id FROM conversations LIMIT 1');
    if (convCheck.rows.length === 0) {
      const conv = await query("INSERT INTO conversations (title) VALUES ('Our Little Corner') RETURNING id");
      const convId = conv.rows[0].id;
      await query('INSERT INTO conversation_participants (conversation_id, user_id) VALUES ($1, $2), ($1, $3)', [
        convId,
        teluguId,
        hindiId,
      ]);
    }
  } catch (err) {
    console.warn('Database seed skipped or failed (run 01_schema_postgres.sql first):', err.message);
  }
}
