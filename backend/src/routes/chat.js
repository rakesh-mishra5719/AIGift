import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { isUserOnline } from '../services/presence.js';

const router = Router();
router.use(requireAuth);

export async function isParticipant(conversationId, userId) {
  const res = await query(
    'SELECT 1 FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2',
    [conversationId, userId]
  );
  return res.rows.length > 0;
}

router.get('/conversations', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT c.id, c.title,
              lm.content AS last_message,
              lm.created_at AS last_message_at,
              (SELECT COUNT(*)::int
               FROM messages m2
               LEFT JOIN message_read_receipts rr ON rr.message_id = m2.id AND rr.user_id = $1
               WHERE m2.conversation_id = c.id AND m2.sender_id <> $1 AND rr.id IS NULL AND m2.is_deleted = FALSE) AS unread_count,
              pu.id AS partner_id, pu.username, pp.display_name, pp.avatar_url, pp.bio, pp.native_language, pp.learning_language
       FROM conversations c
       JOIN conversation_participants cp ON cp.conversation_id = c.id AND cp.user_id = $1
       LEFT JOIN conversation_participants cp2 ON cp2.conversation_id = c.id AND cp2.user_id <> $1
       LEFT JOIN users pu ON pu.id = cp2.user_id
       LEFT JOIN user_profiles pp ON pp.user_id = pu.id
       LEFT JOIN LATERAL (
         SELECT content, created_at
         FROM messages m
         WHERE m.conversation_id = c.id
         ORDER BY m.created_at DESC
         LIMIT 1
       ) lm ON TRUE
       ORDER BY COALESCE(lm.created_at, c.created_at) DESC`,
      [req.userId]
    );

    const list = result.rows.map((r) => ({
      id: r.id,
      title: r.title,
      lastMessage: r.last_message,
      lastMessageAt: r.last_message_at,
      unreadCount: r.unread_count,
      partner: r.partner_id
        ? {
            id: r.partner_id,
            username: r.username,
            displayName: r.display_name,
            avatarUrl: r.avatar_url,
            bio: r.bio,
            nativeLanguage: r.native_language,
            learningLanguage: r.learning_language,
            isOnline: isUserOnline(r.partner_id),
          }
        : null,
    }));

    return res.json(list);
  } catch (err) {
    return next(err);
  }
});

router.get('/conversations/:conversationId/messages', async (req, res, next) => {
  try {
    const conversationId = Number(req.params.conversationId);
    if (!(await isParticipant(conversationId, req.userId))) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 30));
    const offset = (page - 1) * pageSize;

    const msgRes = await query(
      `SELECT m.id, m.conversation_id, m.sender_id, sp.display_name AS sender_name,
              m.content, m.message_type, m.reply_to_message_id,
              rm.content AS reply_preview, rp.display_name AS reply_sender_name,
              m.is_deleted, m.created_at,
              EXISTS (
                SELECT 1 FROM message_read_receipts rr
                WHERE rr.message_id = m.id AND rr.user_id <> m.sender_id
              ) AS is_read,
              a.file_url, a.file_type, a.file_name, a.file_size
       FROM messages m
       JOIN user_profiles sp ON sp.user_id = m.sender_id
       LEFT JOIN messages rm ON rm.id = m.reply_to_message_id
       LEFT JOIN user_profiles rp ON rp.user_id = rm.sender_id
       LEFT JOIN message_attachments a ON a.message_id = m.id
       WHERE m.conversation_id = $1
       ORDER BY m.created_at DESC
       LIMIT $2 OFFSET $3`,
      [conversationId, pageSize + 1, offset]
    );

    const hasMore = msgRes.rows.length > pageSize;
    const sliced = hasMore ? msgRes.rows.slice(0, pageSize) : msgRes.rows;
    sliced.reverse();

    const items = sliced.map((r) => ({
      id: r.id,
      conversationId: r.conversation_id,
      senderId: r.sender_id,
      senderName: r.sender_name,
      content: r.content,
      messageType: r.message_type,
      replyToMessageId: r.reply_to_message_id,
      replyToPreview: r.reply_preview,
      replyToSenderName: r.reply_sender_name,
      isDeleted: r.is_deleted,
      isRead: r.is_read,
      createdAt: r.created_at,
      attachment: r.file_url
        ? {
            fileUrl: r.file_url,
            fileType: r.file_type,
            fileName: r.file_name,
            fileSize: r.file_size ? Number(r.file_size) : null,
          }
        : null,
      reactions: [],
    }));

    if (items.length > 0) {
      const ids = items.map((m) => m.id);
      const reactRes = await query(
        'SELECT message_id, user_id, emoji FROM message_reactions WHERE message_id = ANY($1::int[])',
        [ids]
      );
      const map = new Map(items.map((m) => [m.id, m]));
      for (const rr of reactRes.rows) {
        map.get(rr.message_id)?.reactions.push({ userId: rr.user_id, emoji: rr.emoji });
      }
    }

    return res.json({ items, hasMore });
  } catch (err) {
    return next(err);
  }
});

router.post('/conversations/:conversationId/read', async (req, res, next) => {
  try {
    const conversationId = Number(req.params.conversationId);
    if (!(await isParticipant(conversationId, req.userId))) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const inserted = await query(
      `INSERT INTO message_read_receipts (message_id, user_id)
       SELECT m.id, $2
       FROM messages m
       WHERE m.conversation_id = $1
         AND m.sender_id <> $2
         AND NOT EXISTS (
           SELECT 1 FROM message_read_receipts rr WHERE rr.message_id = m.id AND rr.user_id = $2
         )
       RETURNING message_id`,
      [conversationId, req.userId]
    );

    const messageIds = inserted.rows.map((r) => r.message_id);
    if (messageIds.length > 0) {
      req.app.get('io')?.to(`conv:${conversationId}`).emit('MessagesRead', {
        conversationId,
        readerId: req.userId,
        messageIds,
      });
    }
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;
