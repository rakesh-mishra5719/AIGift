import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { getUserDto } from './auth.js';

const router = Router();
router.use(requireAuth);

router.get('/me', async (req, res, next) => {
  try {
    const user = await getUserDto(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    return res.json(user);
  } catch (err) {
    return next(err);
  }
});

router.put('/profile', async (req, res, next) => {
  try {
    const { displayName, bio, nativeLanguage, learningLanguage, avatarUrl } = req.body || {};
    await query(
      `UPDATE user_profiles
       SET display_name = $1,
           bio = $2,
           native_language = $3,
           learning_language = $4,
           avatar_url = COALESCE($5, avatar_url),
           updated_at = NOW()
       WHERE user_id = $6`,
      [displayName, bio || null, nativeLanguage, learningLanguage, avatarUrl || null, req.userId]
    );
    const updated = await getUserDto(req.userId);
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const { chatTheme, darkMode, notificationsEnabled, preferredTranslationTarget } = req.body || {};
    await query(
      `UPDATE user_settings
       SET chat_theme = COALESCE($1, chat_theme),
           dark_mode = COALESCE($2, dark_mode),
           notifications_enabled = COALESCE($3, notifications_enabled),
           preferred_translation_target = COALESCE($4, preferred_translation_target),
           updated_at = NOW()
       WHERE user_id = $5`,
      [
        chatTheme ?? null,
        typeof darkMode === 'boolean' ? darkMode : null,
        typeof notificationsEnabled === 'boolean' ? notificationsEnabled : null,
        preferredTranslationTarget ?? null,
        req.userId,
      ]
    );
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

router.put('/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }
    const found = await query('SELECT password_hash FROM users WHERE id = $1', [req.userId]);
    if (found.rows.length === 0) return res.status(404).json({ message: 'User not found.' });

    const ok = await bcrypt.compare(currentPassword || '', found.rows[0].password_hash);
    if (!ok) return res.status(400).json({ message: 'Current password is incorrect.' });

    const newHash = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [newHash, req.userId]);
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;
