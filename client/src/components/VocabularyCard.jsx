import React from 'react';
import { motion } from 'framer-motion';
import { Bookmark, CheckCircle2, Volume2 } from 'lucide-react';

export default function VocabularyCard({ item, mode = 'telugu', onToggleFavourite, onMarkLearned }) {
  const speakWord = (text, lang) => {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'telugu' ? 'te-IN' : 'hi-IN';
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }} className="rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-5 shadow-soft flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-lavender-100 text-lavender-600 dark:bg-lavender/20 dark:text-lavender-200">
            {item.category || (mode === 'telugu' ? 'Telugu Phrase' : 'Hindi Phrase')}
          </span>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => speakWord(item.nativeWord, mode)} className="p-1.5 rounded-xl text-charcoal-muted hover:text-lavender-600 hover:bg-lavender-50 dark:hover:bg-night-border transition-colors" title="Listen pronunciation">
              <Volume2 size={16} />
            </button>
            {onToggleFavourite && (
              <button type="button" onClick={() => onToggleFavourite(item.id)} className={`p-1.5 rounded-xl transition-colors ${item.isFavourite ? 'text-roseAccent bg-pastelPink-50 dark:bg-roseAccent/20' : 'text-charcoal-muted hover:text-roseAccent'}`} title="Save to favourites">
                <Bookmark size={16} fill={item.isFavourite ? 'currentColor' : 'none'} />
              </button>
            )}
            {onMarkLearned && (
              <button type="button" onClick={() => onMarkLearned(item.id)} className={`p-1.5 rounded-xl transition-colors ${item.isLearned ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/20 dark:text-emerald-300' : 'text-charcoal-muted hover:text-emerald-600'}`} title="Mark as learned">
                <CheckCircle2 size={16} />
              </button>
            )}
          </div>
        </div>

        <h3 className={`text-2xl font-semibold text-charcoal dark:text-cream-100 mb-1 ${mode === 'telugu' ? 'font-telugu' : 'font-devanagari'}`}>
          {item.nativeWord}
        </h3>

        {item.romanTransliteration && (
          <p className="text-sm font-medium text-lavender-600 dark:text-lavender-300 mb-3">{item.romanTransliteration}</p>
        )}

        <div className="space-y-1.5 text-sm">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-charcoal-muted w-24 shrink-0">
              {mode === 'telugu' ? 'Hindi Pron.' : 'Telugu Pron.'}
            </span>
            <span className={`text-charcoal dark:text-cream-100 ${mode === 'telugu' ? 'font-devanagari' : 'font-telugu'}`}>
              {item.partnerPronunciation}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-charcoal-muted w-24 shrink-0">
              {mode === 'telugu' ? 'Hindi Mean.' : 'Telugu Mean.'}
            </span>
            <span className={`font-medium text-roseAccent-600 dark:text-pastelPink-300 ${mode === 'telugu' ? 'font-devanagari' : 'font-telugu'}`}>
              {item.partnerMeaning}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-charcoal-muted w-24 shrink-0">English</span>
            <span className="text-charcoal-light dark:text-cream-200/80">{item.englishMeaning}</span>
          </div>
        </div>
      </div>

      {item.exampleSentence && (
        <div className="mt-4 pt-3 border-t border-lavender/15 dark:border-night-border">
          <p className="text-xs font-semibold text-charcoal-muted mb-0.5">Example</p>
          <p className="text-xs text-charcoal-light dark:text-cream-200/80 leading-relaxed">{item.exampleSentence}</p>
        </div>
      )}
    </motion.div>
  );
}
