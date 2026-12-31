import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, MessageCircleHeart, Sparkles } from 'lucide-react';
import FloatingHearts from '../components/FloatingHearts';
import { useAuth } from '../context/AuthContext';

export default function WelcomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen soft-gradient relative overflow-hidden flex flex-col justify-between">
      <FloatingHearts />

      <header className="relative z-10 max-w-6xl w-full mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl brand-gradient text-white flex items-center justify-center shadow-soft">
            <Heart size={18} fill="currentColor" />
          </div>
          <span className="font-display font-semibold text-lg text-charcoal dark:text-cream-100">Our Little Corner</span>
        </div>

        <Link to={isAuthenticated ? '/dashboard' : '/login'} className="px-4 py-2 rounded-2xl glass text-sm font-semibold text-charcoal dark:text-cream-100 hover:shadow-soft transition-all">
          {isAuthenticated ? 'Open Dashboard' : 'Sign In'}
        </Link>
      </header>

      <main className="relative z-10 max-w-6xl w-full mx-auto px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-night-card border border-lavender/30 text-xs font-semibold text-lavender-600 dark:text-lavender-300 shadow-sm">
            <Sparkles size={14} className="text-roseAccent" />
            <span>Two Languages, One Connection.</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-charcoal dark:text-cream-100 leading-[1.12]">
            Our Little{' '}
            <span className="bg-gradient-to-r from-lavender-500 via-roseAccent to-pastelPink-400 bg-clip-text text-transparent">
              Corner
            </span>
          </h1>

          <p className="text-base sm:text-lg text-charcoal-light dark:text-cream-200/80 leading-relaxed max-w-xl">
            “Different languages, different words, but somehow conversations become special.”
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to={isAuthenticated ? '/dashboard' : '/login'} className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl brand-gradient text-white font-semibold shadow-glow hover:opacity-95 transition-all">
              <span>Start Exploring</span>
              <ArrowRight size={18} />
            </Link>
            <div className="px-4 py-3 rounded-2xl glass text-xs font-medium text-charcoal-light dark:text-cream-200/80">
              తెలుగు ↔ हिन्दी • Private & Real-Time
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }} className="relative">
          <div className="rounded-[2rem] glass p-6 sm:p-8 shadow-soft space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-charcoal-muted">
                <MessageCircleHeart size={16} className="text-roseAccent" />
                <span>Language Exchange</span>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 font-medium">
                Live Space
              </span>
            </div>

            <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} className="p-4 rounded-3xl bg-white/90 dark:bg-night-card border border-lavender/25 shadow-sm max-w-[85%]">
              <p className="text-xs font-semibold text-lavender-600 mb-1">Telugu</p>
              <p className="font-telugu text-lg font-semibold text-charcoal dark:text-cream-100">నువ్వు ఎలా ఉన్నావు?</p>
              <p className="text-xs text-charcoal-muted mt-1">Nuvvu ela unnaavu? • तुम कैसे हो?</p>
            </motion.div>

            <motion.div animate={{ y: [0, 5, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }} className="ml-auto p-4 rounded-3xl brand-gradient text-white shadow-soft max-w-[85%]">
              <p className="text-xs font-semibold text-white/80 mb-1">Hindi</p>
              <p className="font-devanagari text-lg font-semibold">मैं बहुत अच्छा हूँ, और तुम?</p>
              <p className="text-xs text-white/85 mt-1">నేను చాలా బాగున్నాను, మరి నువ్వు?</p>
            </motion.div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-center">
              {[{ label: 'Voice Notes', value: '🎙️' }, { label: 'Daily Quiz', value: '✨' }, { label: 'Surprises', value: '🎁' }].map((item) => (
                <div key={item.label} className="p-3 rounded-2xl bg-white/75 dark:bg-night-card/80 border border-lavender/15">
                  <div className="text-xl mb-1">{item.value}</div>
                  <div className="text-xs font-medium text-charcoal-light dark:text-cream-200/80">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 text-center py-6 text-xs text-charcoal-muted dark:text-cream-200/50">
        Made with warmth for two learners — Telugu & Hindi
      </footer>
    </div>
  );
}
