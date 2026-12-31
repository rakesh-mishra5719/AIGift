import React, { useEffect, useState } from 'react';
import { History, Sparkles } from 'lucide-react';
import api from '../api/client';
import AppLayout from '../components/AppLayout';
import VocabularyCard from '../components/VocabularyCard';

export default function WordOfTheDayPage() {
  const [today, setToday] = useState({ telugu: null, hindi: null });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/vocabulary/word-of-the-day'), api.get('/vocabulary/word-of-the-day/history')])
      .then(([todayRes, historyRes]) => {
        setToday(todayRes.data);
        setHistory(historyRes.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleFavourite = async (id) => {
    const { data } = await api.post(`/vocabulary/${id}/favourite`);
    const updateItem = (item) => (item?.id === id ? { ...item, isFavourite: data.isFavourite } : item);
    setToday((prev) => ({ telugu: updateItem(prev.telugu), hindi: updateItem(prev.hindi) }));
    setHistory((prev) => prev.map(updateItem));
  };

  const handleMarkLearned = async (id) => {
    const { data } = await api.post(`/vocabulary/${id}/learned`);
    const updateItem = (item) => (item?.id === id ? { ...item, isLearned: data.isLearned } : item);
    setToday((prev) => ({ telugu: updateItem(prev.telugu), hindi: updateItem(prev.hindi) }));
    setHistory((prev) => prev.map(updateItem));
  };

  return (
    <AppLayout title="Word of the Day" subtitle="One Telugu word and one Hindi word every day">
      <div className="max-w-6xl mx-auto space-y-8">
        <section>
          <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-lavender-600 dark:text-lavender-300">
            <Sparkles size={16} className="text-roseAccent" />
            <span>Today’s Pair</span>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="h-56 rounded-3xl bg-white/60 animate-pulse" />
              <div className="h-56 rounded-3xl bg-white/60 animate-pulse" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {today.telugu && <VocabularyCard item={today.telugu} mode="telugu" onToggleFavourite={handleToggleFavourite} onMarkLearned={handleMarkLearned} />}
              {today.hindi && <VocabularyCard item={today.hindi} mode="hindi" onToggleFavourite={handleToggleFavourite} onMarkLearned={handleMarkLearned} />}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-charcoal-light dark:text-cream-200/80">
            <History size={16} />
            <span>Previous Words History</span>
          </div>
          {history.length === 0 ? (
            <p className="text-sm text-charcoal-muted">Previous words will appear here.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {history.map((item) => (
                <VocabularyCard key={item.id} item={item} mode={item.language} onToggleFavourite={handleToggleFavourite} onMarkLearned={handleMarkLearned} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
