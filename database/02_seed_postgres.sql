-- Seed Vocabulary, Language Challenges, Daily Questions, and Surprises (PostgreSQL)

INSERT INTO vocabulary
    (language, native_word, roman_transliteration, partner_pronunciation, partner_meaning, english_meaning, example_sentence, category, word_of_the_day_date)
SELECT * FROM (VALUES
    ('telugu', 'నువ్వు ఎలా ఉన్నావు?', 'Nuvvu ela unnaavu?', 'नुव्वु एला उन्नावु?', 'तुम कैसे हो?', 'How are you?', 'నమస్తే! నువ్వు ఎలా ఉన్నావు?', 'Greetings', CURRENT_DATE),
    ('telugu', 'బాగున్నావా?', 'Baagunnaavaa?', 'बागुन्नावा?', 'क्या तुम ठीक हो?', 'Are you doing well?', 'ఈరోజు బాగున్నావా?', 'Greetings', CURRENT_DATE - INTERVAL '1 day'),
    ('telugu', 'ధన్యవాదాలు', 'Dhanyavaadaalu', 'धन्यवादालु', 'धन्यवाद', 'Thank you', 'నీ సహాయానికి ధన్యవాదాలు.', 'Politeness', CURRENT_DATE - INTERVAL '2 days'),
    ('telugu', 'మంచి రాత్రి', 'Manchi raatri', 'मंचि रात्रि', 'शुभ रात्रि', 'Good night', 'మంచి రాత్రి, రేపు మాట్లాడుకుందాం.', 'Daily Conversation', NULL::DATE),
    ('hindi', 'तुम कैसे हो?', 'Tum kaise ho?', 'తుమ్ కైసే హో?', 'నువ్వు ఎలా ఉన్నావు?', 'How are you?', 'नमस्ते, आज तुम कैसे हो?', 'Greetings', CURRENT_DATE),
    ('hindi', 'बहुत अच्छा', 'Bahut accha', 'బహుత్ అచ్చా', 'చాలా బాగుంది', 'Very good', 'यह गाना बहुत अच्छा है।', 'Expressions', CURRENT_DATE - INTERVAL '1 day'),
    ('hindi', 'शुक्रिया', 'Shukriya', 'శుక్రియా', 'ధన్యవాదాలు', 'Thank you', 'इतनी मदद के लिए शुक्रिया।', 'Politeness', CURRENT_DATE - INTERVAL '2 days'),
    ('hindi', 'शुभ रात्रि', 'Shubh raatri', 'శుభ్ రాత్రి', 'శుభ రాత్రి', 'Good night', 'शुभ रात्रि, कल बात करते हैं।', 'Daily Conversation', NULL::DATE)
) AS v(language, native_word, roman_transliteration, partner_pronunciation, partner_meaning, english_meaning, example_sentence, category, word_of_the_day_date)
WHERE NOT EXISTS (SELECT 1 FROM vocabulary LIMIT 1);

DO $$
DECLARE
    cid INT;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM language_challenges) THEN
        INSERT INTO language_challenges (title, description, challenge_date)
        VALUES ('Telugu & Hindi Essentials', 'Test your everyday phrases in both languages!', CURRENT_DATE)
        RETURNING id INTO cid;

        INSERT INTO challenge_questions (challenge_id, prompt, question_type, option_a, option_b, option_c, option_d, correct_option)
        VALUES
            (cid, 'What does "Bagunnava?" mean in English?', 'Guess Meaning', 'Where are you?', 'Are you doing well?', 'What are you eating?', 'Good night', 'B'),
            (cid, 'What is the Hindi meaning of "ధన్యవాదాలు"?', 'Translation', 'शुभ रात्रि', 'तुम कैसे हो?', 'धन्यवाद', 'बहुत अच्छा', 'C'),
            (cid, 'How do you say "Very good" in Hindi?', 'Match Meaning', 'Bahut accha', 'Shukriya', 'Tum kaise ho?', 'Shubh raatri', 'A'),
            (cid, 'What does "నువ్వు ఎలా ఉన్నావు?" mean?', 'Translation', 'Where are you going?', 'How are you?', 'Good morning', 'See you tomorrow', 'B');
    END IF;
END $$;

INSERT INTO daily_questions (question_text, question_date)
SELECT * FROM (VALUES
    ('What makes a perfect day for you?', CURRENT_DATE),
    ('What is one thing that always makes you smile?', CURRENT_DATE - INTERVAL '1 day'),
    ('Which place would you love to visit together someday?', CURRENT_DATE - INTERVAL '2 days')
) AS q(question_text, question_date)
WHERE NOT EXISTS (SELECT 1 FROM daily_questions LIMIT 1);

INSERT INTO surprise_messages (title, content, category)
SELECT * FROM (VALUES
    ('A Little Note', 'Learning a new language is difficult, but somehow learning it with you makes it interesting.', 'Quote'),
    ('Two Scripts, One Smile', 'Whether in తెలుగు or हिन्दी, hearing from you always brightens my day.', 'Sweet Note'),
    ('Gentle Reminder', 'Take a deep breath, smile, and know that someone appreciates you today.', 'Compliment')
) AS s(title, content, category)
WHERE NOT EXISTS (SELECT 1 FROM surprise_messages LIMIT 1);
