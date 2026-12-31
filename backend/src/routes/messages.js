import { Router } from 'express';
import pool, { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { isParticipant } from './chat.js';

const router = Router();
router.use(requireAuth);

router.post('/', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { conversationId, content, messageType = 'text', replyToMessageId = null, attachment = null } = req.body || {};
    if (!(await isParticipant(Number(conversationId), req.userId))) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    await client.query('BEGIN');
    const msgRes = await client.query(
      `INSERT INTO messages (conversation_id, sender_id, content, message_type, reply_to_message_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, created_at`,
      [conversationId, req.userId, content ?? null, messageType, replyToMessageId]
    );
    const { id: messageId, created_at: createdAt } = msgRes.rows[0];

    if (attachment?.fileUrl) {
      await client.query(
        `INSERT INTO message_attachments (message_id, file_url, file_type, file_name, file_size)
         VALUES ($1, $2, $3, $4, $5)`,
        [messageId, attachment.fileUrl, attachment.fileType, attachment.fileName || null, attachment.fileSize || null]
      );
    }

    await client.query('COMMIT');

    const profileRes = await query('SELECT display_name FROM user_profiles WHERE user_id = $1', [req.userId]);
    const senderName = profileRes.rows[0]?.display_name || 'User';

    const dto = {
      id: messageId,
      conversationId: Number(conversationId),
      senderId: req.userId,
      senderName,
      content: content ?? null,
      messageType,
      replyToMessageId,
      replyToPreview: null,
      replyToSenderName: null,
      isDeleted: false,
      isRead: false,
      createdAt,
      attachment: attachment || null,
      reactions: [],
    };

    req.app.get('io')?.to(`conv:${conversationId}`).emit('ReceiveMessage', dto);
    return res.json(dto);
  } catch (err) {
    await client.query('ROLLBACK');
    return next(err);
  } finally {
    client.release();
  }
});

router.delete('/:messageId', async (req, res, next) => {
  try {
    const messageId = Number(req.params.messageId);
    const result = await query(
      `UPDATE messages
       SET is_deleted = TRUE, content = 'This message was deleted'
       WHERE id = $1 AND sender_id = $2
       RETURNING conversation_id`,
      [messageId, req.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Message not found or not owned by you.' });
    }
    const convId = result.rows[0].conversation_id;
    req.app.get('io')?.to(`conv:${convId}`).emit('MessageDeleted', { messageId });
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

router.post('/:messageId/reactions', async (req, res, next) => {
  try {
    const messageId = Number(req.params.messageId);
    const { emoji } = req.body || {};
    if (!emoji) return res.status(400).json({ message: 'Emoji is required.' });

    const existing = await query(
      'SELECT id FROM message_reactions WHERE message_id = $1 AND user_id = $2 AND emoji = $3',
      [messageId, req.userId, emoji]
    );

    if (existing.rows.length > 0) {
      await query('DELETE FROM message_reactions WHERE id = $1', [existing.rows[0].id]);
    } else {
      await query(
        'INSERT INTO message_reactions (message_id, user_id, emoji) VALUES ($1, $2, $3)',
        [messageId, req.userId, emoji]
      );
    }

    const msgRes = await query('SELECT conversation_id FROM messages WHERE id = $1', [messageId]);
    const convId = msgRes.rows[0]?.conversation_id;

    const listRes = await query(
      'SELECT user_id, emoji FROM message_reactions WHERE message_id = $1',
      [messageId]
    );
    const reactions = listRes.rows.map((r) => ({ userId: r.user_id, emoji: r.emoji }));

    if (convId) {
      req.app.get('io')?.to(`conv:${convId}`).emit('ReactionUpdated', { messageId, reactions });
    }
    return res.json(reactions);
  } catch (err) {
    return next(err);
  }
});

export default router;
