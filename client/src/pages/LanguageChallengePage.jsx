import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles, Trophy } from 'lucide-react';
import api from '../api/client';
import AppLayout from '../components/AppLayout';
import QuizCard from '../components/QuizCard';

export default function LanguageChallengePage() {
  const [challenge, setChallenge] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadQuiz = async () => {
    setLoading(true);
    setSubmitted(false);
    setAnswers({});
    setResult(null);
    try {
      const [quizRes, histRes] = await Promise.all([api.get('/quiz/daily'), api.get('/quiz/results/recent')]);
      setChallenge(quizRes.data);
      setHistory(histRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, []);

  const handleSubmit = async () => {
    if (!challenge) return;
    const questions = challenge.questions || [];
    let score = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correctOption) score += 1;
    });
    setSubmitted(true);
    try {
      const { data } = await api.post('/quiz/submit', { challengeId: challenge.id, score, totalQuestions: questions.length });
      setResult(data);
      setHistory((prev) => [data, ...prev]);
    } catch {
      setResult({ score, totalQuestions: questions.length });
    }
  };

  const questions = challenge?.questions || [];
  const allAnswered = questions.length > 0 && questions.every((q) => Boolean(answers[q.id]));

  return (
    <AppLayout title="Language Challenge" subtitle="Interactive Telugu & Hindi quiz with score tracking">
      <div className="max-w-4xl mx-auto space-y-6">
        {loading ? (
          <div className="h-64 rounded-3xl bg-white/60 animate-pulse" />
        ) : !challenge ? (
          <div className="rounded-3xl bg-white/90 dark:bg-night-card p-8 text-center">
            <p className="text-sm text-charcoal-muted">No active challenge found.</p>
          </div>
        ) : (
          <>
            {result && (
              <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl brand-gradient p-6 sm:p-8 text-white shadow-glow text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-white/20 flex items-center justify-center"><Trophy size={28} /></div>
                <h3 className="font-display text-2xl font-semibold">You scored {result.score} / {result.totalQuestions}!</h3>
                <p className="text-sm text-white/90">
                  {result.score === result.totalQuestions ? 'Amazing! You nailed every single phrase ✨' : 'Great effort! Every word brings you closer together ❤️'}
                </p>
                <button type="button" onClick={loadQuiz} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white text-charcoal text-sm font-semibold shadow-soft">
                  <RotateCcw size={15} />
                  Play Again
                </button>
              </motion.div>
            )}

            <div className="space-y-5">
              {questions.map((q, idx) => (
                <QuizCard key={q.id} question={q} questionNumber={idx + 1} totalQuestions={questions.length} selectedOption={answers[q.id]} isSubmitted={submitted} onSelectOption={(opt) => setAnswers((prev) => ({ ...prev, [q.id]: opt }))} />
              ))}
            </div>

            {!submitted && questions.length > 0 && (
              <div className="flex justify-end">
                <button type="button" disabled={!allAnswered} onClick={handleSubmit} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl brand-gradient text-white font-semibold text-sm shadow-glow disabled:opacity-40">
                  <Sparkles size={16} />
                  Submit Challenge
                </button>
              </div>
            )}

            {history.length > 0 && (
              <div className="rounded-3xl bg-white/90 dark:bg-night-card border border-lavender/20 p-5 shadow-soft">
                <h4 className="font-display font-semibold text-base mb-3 text-charcoal dark:text-cream-100">Recent Scores</h4>
                <div className="space-y-2">
                  {history.slice(0, 5).map((item, idx) => (
                    <div key={item.id || idx} className="flex items-center justify-between text-sm px-3.5 py-2 rounded-2xl bg-lavender-50/70 dark:bg-night-bg/60">
                      <span className="font-medium text-charcoal dark:text-cream-100">{item.challengeTitle || 'Daily Challenge'}</span>
                      <span className="font-semibold text-roseAccent">{item.score} / {item.totalQuestions}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
