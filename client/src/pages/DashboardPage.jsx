import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Bookmark, BookOpen, HelpCircle, Languages, MessageCircleHeart, Sparkles, Trophy } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import AppLayout from '../components/AppLayout';

export default function DashboardPage() {
  const { user } = useAuth();
  const { conversations, unreadCount } = useChat();

  const [wotd, setWotd] = useState({ telugu: null, hindi: null });
  const [dailyQuestion, setDailyQuestion] = useState(null);
  const [favourites, setFavourites] = useState([]);
  const [recentScore, setRecentScore] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      api.get('/vocabulary/word-of-the-day'),
      api.get('/daily-questions/today'),
      api.get('/vocabulary/favourites'),
      api.get('/quiz/results/recent'),
    ]).then(([wotdRes, dqRes, favRes, quizRes]) => {
      if (wotdRes.status === 'fulfilled') setWotd(wotdRes.value.data);
      if (dqRes.status === 'fulfilled') setDailyQuestion(dqRes.value.data?.question);
      if (favRes.status === 'fulfilled') setFavourites(favRes.value.data?.slice(0, 3) || []);
      if (quizRes.status === 'fulfilled') setRecentScore(quizRes.value.data?.[0] || null);
    });
  }, []);

  const recentConv = conversations[0];

  return (
    <AppLayout title={`Welcome back, ${user?.displayName || 'Friend'} ❤️`} subtitle="Two languages, one quiet space to learn and talk.">
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl brand-gradient p-6 sm:p-8 text-white shadow-glow flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold">
              <MessageCircleHeart size={14} />
              <span>Private Real-Time Chat</span>
              {unreadCount > 0 && <span className="px-2 py-0.5 rounded-full bg-white text-roseAccent-600 text-[11px]">{unreadCount} new</span>}
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold">
              {recentConv?.partner?.displayName ? `Continue chatting with ${recentConv.partner.displayName}` : 'Open your private conversation'}
            </h3>
            <p className="text-sm text-white/85 max-w-xl truncate">
              {recentConv?.lastMessage ? `Latest: “${recentConv.lastMessage}”` : 'Share voice notes, translate phrases, or send a little surprise.'}
            </p>
          </div>

          <Link to="/chat" className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-charcoal font-semibold text-sm shadow-soft hover:scale-[1.02] transition-transform">
            <span>Open Chat</span>
            <ArrowRight size={16} />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link to="/telugu" className="group rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft hover:border-lavender transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-2xl bg-lavender-100 dark:bg-lavender/20 text-lavender-600 dark:text-lavender-300 flex items-center justify-center">
                <BookOpen size={20} />
              </div>
              <ArrowRight size={18} className="text-charcoal-muted group-hover:translate-x-1 transition-transform" />
            </div>
            <h4 className="font-display text-xl font-semibold text-charcoal dark:text-cream-100">Telugu Classroom</h4>
            <p className="text-sm text-charcoal-muted dark:text-cream-200/70 mt-1">For Hindi-speaking learners • తెలుగు script, Roman & Hindi pronunciation.</p>
          </Link>

          <Link to="/hindi" className="group rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft hover:border-roseAccent transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-2xl bg-pastelPink-100 dark:bg-roseAccent/20 text-roseAccent-600 dark:text-pastelPink-200 flex items-center justify-center">
                <Languages size={20} />
              </div>
              <ArrowRight size={18} className="text-charcoal-muted group-hover:translate-x-1 transition-transform" />
            </div>
            <h4 className="font-display text-xl font-semibold text-charcoal dark:text-cream-100">Hindi Classroom</h4>
            <p className="text-sm text-charcoal-muted dark:text-cream-200/70 mt-1">For Telugu-speaking learners • Devanagari script & Telugu pronunciation.</p>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Link to="/word-of-the-day" className="rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft hover:shadow-glow transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-lavender-600 dark:text-lavender-300 mb-3">
                <Sparkles size={15} />
                <span>Word of the Day</span>
              </div>
              {wotd.telugu ? (
                <div className="space-y-2">
                  <div>
                    <p className="font-telugu text-xl font-semibold text-charcoal dark:text-cream-100">{wotd.telugu.nativeWord}</p>
                    <p className="text-xs text-charcoal-muted">{wotd.telugu.englishMeaning}</p>
                  </div>
                  {wotd.hindi && (
                    <div className="pt-2 border-t border-lavender/15">
                      <p className="font-devanagari text-lg font-semibold text-charcoal dark:text-cream-100">{wotd.hindi.nativeWord}</p>
                      <p className="text-xs text-charcoal-muted">{wotd.hindi.englishMeaning}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-charcoal-muted">Discover today’s Telugu & Hindi words.</p>
              )}
            </div>
            <span className="mt-4 text-xs font-semibold text-roseAccent inline-flex items-center gap-1">Explore words <ArrowRight size={13} /></span>
          </Link>

          <Link to="/daily-question" className="rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft hover:shadow-glow transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-roseAccent-600 dark:text-pastelPink-200 mb-3">
                <HelpCircle size={15} />
                <span>Daily Question</span>
              </div>
              <p className="font-display text-lg font-semibold text-charcoal dark:text-cream-100 leading-snug">
                {dailyQuestion?.questionText || 'What makes a perfect day for you?'}
              </p>
            </div>
            <span className="mt-4 text-xs font-semibold text-roseAccent inline-flex items-center gap-1">Read & answer <ArrowRight size={13} /></span>
          </Link>

          <Link to="/challenge" className="rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft hover:shadow-glow transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-lavender-600 dark:text-lavender-300 mb-3">
                <Trophy size={15} />
                <span>Language Challenge</span>
              </div>
              <p className="font-display text-lg font-semibold text-charcoal dark:text-cream-100">Test your Telugu & Hindi skills</p>
              <p className="text-xs text-charcoal-muted mt-1">{recentScore ? `Last score: ${recentScore.score}/${recentScore.totalQuestions}` : 'Play today’s interactive quiz'}</p>
            </div>
            <span className="mt-4 text-xs font-semibold text-roseAccent inline-flex items-center gap-1">Start challenge <ArrowRight size={13} /></span>
          </Link>
        </div>

        <div className="rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bookmark size={18} className="text-roseAccent" />
              <h4 className="font-display text-lg font-semibold text-charcoal dark:text-cream-100">Favourite Saved Vocabulary</h4>
            </div>
            <Link to="/word-of-the-day" className="text-xs font-semibold text-lavender-600 hover:underline">View all</Link>
          </div>
          {favourites.length === 0 ? (
            <p className="text-sm text-charcoal-muted">Bookmark words in the Telugu or Hindi classrooms to see your favourites here.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {favourites.map((fav) => (
                <div key={fav.id} className="p-4 rounded-2xl bg-lavender-50/60 dark:bg-night-bg/60 border border-lavender/15">
                  <p className="font-semibold text-charcoal dark:text-cream-100">{fav.nativeWord}</p>
                  <p className="text-xs text-lavender-600 dark:text-lavender-300">{fav.partnerMeaning}</p>
                  <p className="text-xs text-charcoal-muted mt-0.5">{fav.englishMeaning}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
