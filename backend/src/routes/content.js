import { Router } from 'express';
import multer from 'multer';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadMedia } from '../services/cloudinary.js';
import { translateText } from '../services/translate.js';

const router = Router();
router.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.get('/quiz/daily', async (_req, res, next) => {
  try {
    const chRes = await query(
      'SELECT id, title, description FROM language_challenges ORDER BY challenge_date DESC, id DESC LIMIT 1'
    );
    if (chRes.rows.length === 0) return res.status(404).json({ message: 'No active challenge.' });
    const challenge = chRes.rows[0];

    const qRes = await query(
      `SELECT id, prompt, question_type, option_a, option_b, option_c, option_d, correct_option
       FROM challenge_questions WHERE challenge_id = $1`,
      [challenge.id]
    );

    return res.json({
      id: challenge.id,
      title: challenge.title,
      description: challenge.description,
      questions: qRes.rows.map((q) => ({
        id: q.id,
        prompt: q.prompt,
        questionType: q.question_type,
        optionA: q.option_a,
        optionB: q.option_b,
        optionC: q.option_c,
        optionD: q.option_d,
        correctOption: q.correct_option,
      })),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/quiz/submit', async (req, res, next) => {
  try {
    const { challengeId, score, totalQuestions } = req.body || {};
    const ins = await query(
      `INSERT INTO challenge_results (challenge_id, user_id, score, total_questions)
       VALUES ($1, $2, $3, $4)
       RETURNING id, completed_at`,
      [challengeId, req.userId, score, totalQuestions]
    );
    return res.json({
      id: ins.rows[0].id,
      challengeId,
      challengeTitle: 'Daily Challenge',
      score,
      totalQuestions,
      completedAt: ins.rows[0].completed_at,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/quiz/results/recent', async (req, res, next) => {
  try {
    const resList = await query(
      `SELECT cr.id, cr.challenge_id, lc.title AS challenge_title, cr.score, cr.total_questions, cr.completed_at
       FROM challenge_results cr
       JOIN language_challenges lc ON lc.id = cr.challenge_id
       WHERE cr.user_id = $1
       ORDER BY cr.completed_at DESC
       LIMIT 10`,
      [req.userId]
    );
    return res.json(
      resList.rows.map((r) => ({
        id: r.id,
        challengeId: r.challenge_id,
        challengeTitle: r.challenge_title,
        score: r.score,
        totalQuestions: r.total_questions,
        completedAt: r.completed_at,
      }))
    );
  } catch (err) {
    return next(err);
  }
});

async function getAnswers(questionId) {
  const resList = await query(
    `SELECT da.id, da.question_id, da.user_id, up.display_name, da.answer_text, da.created_at
     FROM daily_answers da
     JOIN user_profiles up ON up.user_id = da.user_id
     WHERE da.question_id = $1
     ORDER BY da.created_at ASC`,
    [questionId]
  );
  return resList.rows.map((r) => ({
    id: r.id,
    questionId: r.question_id,
    userId: r.user_id,
    displayName: r.display_name,
    answerText: r.answer_text,
    createdAt: r.created_at,
  }));
}

router.get('/daily-questions/today', async (_req, res, next) => {
  try {
    const qRes = await query(
      `SELECT id, question_text, question_date
       FROM daily_questions
       ORDER BY CASE WHEN question_date = CURRENT_DATE THEN 0 ELSE 1 END, question_date DESC, id DESC
       LIMIT 1`
    );
    if (qRes.rows.length === 0) return res.json({ question: null, answers: [] });
    const q = qRes.rows[0];
    const answers = await getAnswers(q.id);
    return res.json({
      question: { id: q.id, questionText: q.question_text, questionDate: q.question_date },
      answers,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/daily-questions/history', async (_req, res, next) => {
  try {
    const qRes = await query(
      'SELECT id, question_text, question_date FROM daily_questions ORDER BY question_date DESC, id DESC LIMIT 10'
    );
    const history = [];
    for (const q of qRes.rows.slice(1)) {
      const answers = await getAnswers(q.id);
      history.push({
        question: { id: q.id, questionText: q.question_text, questionDate: q.question_date },
        answers,
      });
    }
    return res.json(history);
  } catch (err) {
    return next(err);
  }
});

router.post('/daily-questions/:questionId/answers', async (req, res, next) => {
  try {
    const questionId = Number(req.params.questionId);
    const answerText = String(req.body?.answerText || '').trim();
    if (!answerText) return res.status(400).json({ message: 'Answer text is required.' });

    const ins = await query(
      'INSERT INTO daily_answers (question_id, user_id, answer_text) VALUES ($1, $2, $3) RETURNING id, created_at',
      [questionId, req.userId, answerText]
    );
    const prof = await query('SELECT display_name FROM user_profiles WHERE user_id = $1', [req.userId]);
    return res.json({
      id: ins.rows[0].id,
      questionId,
      userId: req.userId,
      displayName: prof.rows[0]?.display_name || 'User',
      answerText,
      createdAt: ins.rows[0].created_at,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/surprises', async (_req, res, next) => {
  try {
    const r = await query('SELECT id, title, content, category FROM surprise_messages ORDER BY created_at DESC');
    return res.json(r.rows);
  } catch (err) {
    return next(err);
  }
});

router.get('/surprises/random', async (_req, res, next) => {
  try {
    const r = await query('SELECT id, title, content, category FROM surprise_messages ORDER BY RANDOM() LIMIT 1');
    if (r.rows.length === 0) return res.status(404).json({ message: 'No surprises found.' });
    return res.json(r.rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.post('/surprises', async (req, res, next) => {
  try {
    const { title, content, category = 'Sweet Note' } = req.body || {};
    const ins = await query(
      'INSERT INTO surprise_messages (title, content, category, created_by_user_id) VALUES ($1, $2, $3, $4) RETURNING id, title, content, category',
      [title, content, category, req.userId]
    );
    return res.json(ins.rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.get('/memories', async (_req, res, next) => {
  try {
    const r = await query(
      'SELECT id, image_url, caption, memory_date, created_by_user_id FROM memories ORDER BY memory_date DESC, created_at DESC'
    );
    return res.json(
      r.rows.map((m) => ({
        id: m.id,
        imageUrl: m.image_url,
        caption: m.caption,
        memoryDate: m.memory_date,
        createdByUserId: m.created_by_user_id,
      }))
    );
  } catch (err) {
    return next(err);
  }
});

router.post('/memories', async (req, res, next) => {
  try {
    const { imageUrl, caption, memoryDate } = req.body || {};
    const ins = await query(
      'INSERT INTO memories (image_url, caption, memory_date, created_by_user_id) VALUES ($1, $2, $3, $4) RETURNING id, image_url, caption, memory_date, created_by_user_id',
      [imageUrl, caption, memoryDate, req.userId]
    );
    const m = ins.rows[0];
    return res.json({
      id: m.id,
      imageUrl: m.image_url,
      caption: m.caption,
      memoryDate: m.memory_date,
      createdByUserId: m.created_by_user_id,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/memories/:id', async (req, res, next) => {
  try {
    await query('DELETE FROM memories WHERE id = $1', [Number(req.params.id)]);
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    const folder = String(req.query.folder || 'general');
    const result = await uploadMedia(req.file, folder);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

router.post('/translate', async (req, res) => {
  try {
    const { text, sourceLang, targetLang } = req.body || {};
    if (!text || !targetLang) {
      return res.status(400).json({ message: 'Text and targetLang are required.' });
    }
    const result = await translateText({ text, sourceLang, targetLang });
    return res.json(result);
  } catch (err) {
    return res.status(503).json({ message: err.message || 'Translation service unavailable.' });
  }
});

export default router;
