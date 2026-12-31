import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const mapVocab = (r) => ({
  id: r.id,
  language: r.language,
  nativeWord: r.native_word,
  romanTransliteration: r.roman_transliteration,
  partnerPronunciation: r.partner_pronunciation,
  partnerMeaning: r.partner_meaning,
  englishMeaning: r.english_meaning,
  exampleSentence: r.example_sentence,
  category: r.category,
  wordOfTheDayDate: r.word_of_the_day_date,
  isFavourite: Boolean(r.is_favourite),
  isLearned: Boolean(r.is_learned),
});

router.get('/', async (req, res, next) => {
  try {
    const lang = String(req.query.language || 'telugu').toLowerCase();
    const result = await query(
      `SELECT v.*, COALESCE(f.is_favourite, FALSE) AS is_favourite, COALESCE(f.is_learned, FALSE) AS is_learned
       FROM vocabulary v
       LEFT JOIN vocabulary_favourites f ON f.vocabulary_id = v.id AND f.user_id = $2
       WHERE v.language = $1
       ORDER BY v.created_at DESC`,
      [lang, req.userId]
    );
    return res.json(result.rows.map(mapVocab));
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const {
      language,
      nativeWord,
      romanTransliteration,
      partnerPronunciation,
      partnerMeaning,
      englishMeaning,
      exampleSentence,
      category,
    } = req.body || {};

    const result = await query(
      `INSERT INTO vocabulary
         (language, native_word, roman_transliteration, partner_pronunciation, partner_meaning, english_meaning, example_sentence, category, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        String(language).toLowerCase(),
        nativeWord,
        romanTransliteration || null,
        partnerPronunciation,
        partnerMeaning,
        englishMeaning,
        exampleSentence || null,
        category || 'Daily Conversation',
        req.userId,
      ]
    );
    return res.json(mapVocab({ ...result.rows[0], is_favourite: false, is_learned: false }));
  } catch (err) {
    return next(err);
  }
});

router.get('/word-of-the-day', async (req, res, next) => {
  try {
    const sql = `
      SELECT v.*, COALESCE(f.is_favourite, FALSE) AS is_favourite, COALESCE(f.is_learned, FALSE) AS is_learned
      FROM vocabulary v
      LEFT JOIN vocabulary_favourites f ON f.vocabulary_id = v.id AND f.user_id = $2
      WHERE v.language = $1
      ORDER BY CASE WHEN v.word_of_the_day_date = CURRENT_DATE THEN 0 ELSE 1 END,
               v.word_of_the_day_date DESC NULLS LAST, v.id DESC
      LIMIT 1`;

    const [te, hi] = await Promise.all([
      query(sql, ['telugu', req.userId]),
      query(sql, ['hindi', req.userId]),
    ]);

    return res.json({
      telugu: te.rows[0] ? mapVocab(te.rows[0]) : null,
      hindi: hi.rows[0] ? mapVocab(hi.rows[0]) : null,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/word-of-the-day/history', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT v.*, COALESCE(f.is_favourite, FALSE) AS is_favourite, COALESCE(f.is_learned, FALSE) AS is_learned
       FROM vocabulary v
       LEFT JOIN vocabulary_favourites f ON f.vocabulary_id = v.id AND f.user_id = $1
       WHERE v.word_of_the_day_date IS NOT NULL
       ORDER BY v.word_of_the_day_date DESC`,
      [req.userId]
    );
    return res.json(result.rows.map(mapVocab));
  } catch (err) {
    return next(err);
  }
});

router.get('/favourites', async (req, res, next) => {
  try {
    const result = await query(
      `SELECT v.*, f.is_favourite, f.is_learned
       FROM vocabulary v
       JOIN vocabulary_favourites f ON f.vocabulary_id = v.id AND f.user_id = $1
       WHERE f.is_favourite = TRUE
       ORDER BY f.updated_at DESC`,
      [req.userId]
    );
    return res.json(result.rows.map(mapVocab));
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/favourite', async (req, res, next) => {
  try {
    const vocabId = Number(req.params.id);
    const result = await query(
      `INSERT INTO vocabulary_favourites (vocabulary_id, user_id, is_favourite, is_learned)
       VALUES ($1, $2, TRUE, FALSE)
       ON CONFLICT (vocabulary_id, user_id)
       DO UPDATE SET is_favourite = NOT vocabulary_favourites.is_favourite, updated_at = NOW()
       RETURNING is_favourite, is_learned`,
      [vocabId, req.userId]
    );
    return res.json({
      isFavourite: result.rows[0].is_favourite,
      isLearned: result.rows[0].is_learned,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/learned', async (req, res, next) => {
  try {
    const vocabId = Number(req.params.id);
    const result = await query(
      `INSERT INTO vocabulary_favourites (vocabulary_id, user_id, is_favourite, is_learned)
       VALUES ($1, $2, FALSE, TRUE)
       ON CONFLICT (vocabulary_id, user_id)
       DO UPDATE SET is_learned = NOT vocabulary_favourites.is_learned, updated_at = NOW()
       RETURNING is_favourite, is_learned`,
      [vocabId, req.userId]
    );
    return res.json({
      isFavourite: result.rows[0].is_favourite,
      isLearned: result.rows[0].is_learned,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
