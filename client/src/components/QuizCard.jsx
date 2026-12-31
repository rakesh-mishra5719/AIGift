import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';

export default function QuizCard({ question, selectedOption, isSubmitted, onSelectOption, questionNumber, totalQuestions }) {
  const options = [
    { key: 'A', text: question.optionA },
    { key: 'B', text: question.optionB },
    { key: 'C', text: question.optionC },
    { key: 'D', text: question.optionD },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft">
      <div className="flex items-center justify-between text-xs font-semibold text-lavender-600 dark:text-lavender-300 mb-3">
        <span>Question {questionNumber} of {totalQuestions}</span>
        <span className="px-2.5 py-0.5 rounded-full bg-pastelPink-100 dark:bg-roseAccent/20 text-roseAccent-600 dark:text-pastelPink-200">
          {question.questionType || 'Meaning'}
        </span>
      </div>

      <h3 className="font-display text-xl font-semibold text-charcoal dark:text-cream-100 mb-5">{question.prompt}</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt) => {
          const isSelected = selectedOption === opt.key;
          const isCorrect = question.correctOption === opt.key;

          let stateClass = 'border-lavender/25 bg-cream-50/70 hover:border-lavender dark:bg-night-bg/60 dark:border-night-border';
          if (isSubmitted) {
            if (isCorrect) stateClass = 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100';
            else if (isSelected && !isCorrect) stateClass = 'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-500/20 dark:text-rose-100';
          } else if (isSelected) {
            stateClass = 'border-roseAccent bg-pastelPink-50 dark:bg-roseAccent/20 shadow-sm';
          }

          return (
            <button key={opt.key} type="button" disabled={isSubmitted} onClick={() => onSelectOption(opt.key)} className={`flex items-center justify-between gap-3 p-4 rounded-2xl border text-left transition-all ${stateClass}`}>
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 h-7 rounded-xl bg-white/90 dark:bg-night-card border border-lavender/25 text-xs font-bold flex items-center justify-center shrink-0">
                  {opt.key}
                </span>
                <span className="text-sm font-medium truncate">{opt.text}</span>
              </div>
              {isSubmitted && isCorrect && <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />}
              {isSubmitted && isSelected && !isCorrect && <XCircle size={18} className="text-rose-500 shrink-0" />}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
