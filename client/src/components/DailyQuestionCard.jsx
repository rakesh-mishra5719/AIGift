import React, { useState } from 'react';
import { HelpCircle, Send } from 'lucide-react';

export default function DailyQuestionCard({ question, answers = [], onSubmitAnswer, submitting }) {
  const [answerText, setAnswerText] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answerText.trim()) return;
    await onSubmitAnswer(question.id, answerText.trim());
    setAnswerText('');
  };

  return (
    <div className="rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-9 h-9 rounded-2xl bg-pastelPink-100 dark:bg-roseAccent/20 text-roseAccent-600 dark:text-pastelPink-200 flex items-center justify-center">
          <HelpCircle size={18} />
        </div>
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-lavender-600 dark:text-lavender-300">Daily Question</span>
          {question?.questionDate && <p className="text-[11px] text-charcoal-muted">{new Date(question.questionDate).toLocaleDateString()}</p>}
        </div>
      </div>

      <h3 className="font-display text-xl font-semibold text-charcoal dark:text-cream-100 mb-5">
        {question?.questionText || 'What makes a perfect day for you?'}
      </h3>

      <div className="space-y-3 mb-5">
        {answers.length === 0 ? (
          <p className="text-sm text-charcoal-muted italic">No answers yet today — be the first to share your thoughts!</p>
        ) : (
          answers.map((ans) => (
            <div key={ans.id} className="p-3.5 rounded-2xl bg-lavender-50/70 dark:bg-night-bg/60 border border-lavender/15">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-lavender-600 dark:text-lavender-300">{ans.displayName}</span>
                <span className="text-[11px] text-charcoal-muted">{new Date(ans.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <p className="text-sm text-charcoal dark:text-cream-100 leading-relaxed">{ans.answerText}</p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input type="text" value={answerText} onChange={(e) => setAnswerText(e.target.value)} placeholder="Write your answer..." className="flex-1 px-4 py-2.5 rounded-2xl bg-cream-100 dark:bg-night-bg border border-lavender/25 dark:border-night-border text-sm focus:outline-none focus:ring-2 focus:ring-lavender/50" />
        <button type="submit" disabled={!answerText.trim() || submitting} className="px-4 py-2.5 rounded-2xl brand-gradient text-white text-sm font-medium shadow-soft hover:opacity-95 disabled:opacity-40 flex items-center gap-1.5">
          <Send size={15} />
          <span>Share</span>
        </button>
      </form>
    </div>
  );
}
