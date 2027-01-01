import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { signToken } from '../middleware/auth.js';
import { isUserOnline } from '../services/presence.js';

const router = Router();

export async function getUserDto(userId) {
  const res = await query(
    `SELECT u.id, u.username, u.email,
            p.display_name, p.avatar_url, p.bio, p.native_language, p.learning_language,
            s.chat_theme, s.dark_mode, s.notifications_enabled, s.preferred_translation_target
     FROM users u
     JOIN user_profiles p ON p.user_id = u.id
     JOIN user_settings s ON s.user_id = u.id
     WHERE u.id = $1`,
    [userId]
  );
  if (res.rows.length === 0) return null;
  const r = res.rows[0];
  return {
    id: r.id,
    username: r.username,
    email: r.email,
    displayName: r.display_name,
    avatarUrl: r.avatar_url,
    bio: r.bio,
    nativeLanguage: r.native_language,
    learningLanguage: r.learning_language,
    isOnline: isUserOnline(r.id),
    settings: {
      chatTheme: r.chat_theme,
      darkMode: r.dark_mode,
      notificationsEnabled: r.notifications_enabled,
      preferredTranslationTarget: r.preferred_translation_target,
    },
  };
}

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const found = await query(
      'SELECT id, username, password_hash FROM users WHERE LOWER(username) = LOWER($1) AND is_active = TRUE',
      [String(username).trim()]
    );
    if (found.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const userRow = found.rows[0];
    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const user = await getUserDto(userRow.id);
    const token = signToken(user.id, user.username);
    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
});

// Temporary quick-enter endpoint to bypass username/password during setup
router.post('/quick-enter', async (req, res, next) => {
  try {
    if (process.env.ALLOW_QUICK_ENTER === 'false') {
      return res.status(403).json({ message: 'Quick enter is disabled.' });
    }

    const role = String(req.body?.role || 'telugu').toLowerCase();
    const targetLang = role === 'hindi' ? 'Hindi' : 'Telugu';

    let found = await query(
      `SELECT u.id
       FROM users u
       JOIN user_profiles p ON p.user_id = u.id
       WHERE u.is_active = TRUE AND LOWER(p.native_language) = LOWER($1)
       ORDER BY u.id ASC
       LIMIT 1`,
      [targetLang]
    );

    if (found.rows.length === 0) {
      found = await query('SELECT id FROM users WHERE is_active = TRUE ORDER BY id ASC LIMIT 1');
    }
    if (found.rows.length === 0) {
      return res.status(404).json({ message: 'No users found in database. Please run schema/seed scripts.' });
    }

    const user = await getUserDto(found.rows[0].id);
    const token = signToken(user.id, user.username);
    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
});

export default router;
