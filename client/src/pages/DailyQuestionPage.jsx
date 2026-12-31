import React, { useEffect, useState } from 'react';
import api from '../api/client';
import AppLayout from '../components/AppLayout';
import DailyQuestionCard from '../components/DailyQuestionCard';

export default function DailyQuestionPage() {
  const [todayData, setTodayData] = useState({ question: null, answers: [] });
  const [history, setHistory] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/daily-questions/today'), api.get('/daily-questions/history')])
      .then(([todayRes, histRes]) => {
        setTodayData(todayRes.data);
        setHistory(histRes.data || []);
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSubmitAnswer = async (questionId, answerText) => {
    setSubmitting(true);
    try {
      const { data } = await api.post(`/daily-questions/${questionId}/answers`, { answerText });
      setTodayData((prev) => ({ ...prev, answers: [...prev.answers, data] }));
    } catch (err) {
      alert(err.response?.data?.message || 'Could not submit answer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout title="Daily Question" subtitle="One thoughtful question every day for both of you">
      <div className="max-w-4xl mx-auto space-y-8">
        {todayData.question && (
          <DailyQuestionCard question={todayData.question} answers={todayData.answers} onSubmitAnswer={handleSubmitAnswer} submitting={submitting} />
        )}
        {history.length > 0 && (
          <section className="space-y-4">
            <h4 className="font-display text-lg font-semibold text-charcoal dark:text-cream-100">Previous Questions & Answers</h4>
            <div className="space-y-4">
              {history.map((item) => (
                <div key={item.question.id} className="rounded-3xl bg-white/85 dark:bg-night-card border border-lavender/20 p-5 shadow-soft">
                  <p className="font-display font-semibold text-charcoal dark:text-cream-100 mb-3">{item.question.questionText}</p>
                  <div className="space-y-2">
                    {(item.answers || []).map((ans) => (
                      <div key={ans.id} className="text-sm px-3.5 py-2 rounded-2xl bg-lavender-50/70 dark:bg-night-bg/60">
                        <span className="font-semibold text-lavender-600 dark:text-lavender-300">{ans.displayName}: </span>
                        <span className="text-charcoal dark:text-cream-100">{ans.answerText}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppLayout>
  );
}
