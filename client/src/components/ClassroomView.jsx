import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import api from '../api/client';
import AppLayout from './AppLayout';
import VocabularyCard from './VocabularyCard';

export default function ClassroomView({ language, title, subtitle }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    nativeWord: '',
    romanTransliteration: '',
    partnerPronunciation: '',
    partnerMeaning: '',
    englishMeaning: '',
    exampleSentence: '',
    category: 'Daily Conversation',
  });
  const [saving, setSaving] = useState(false);

  const loadVocabulary = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/vocabulary', { params: { language } });
      setItems(data);
    } catch (err) {
      console.error('Failed to load vocabulary:', err);
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    loadVocabulary();
  }, [loadVocabulary]);

  const handleToggleFavourite = async (id) => {
    const { data } = await api.post(`/vocabulary/${id}/favourite`);
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, isFavourite: data.isFavourite } : item)));
  };

  const handleMarkLearned = async (id) => {
    const { data } = await api.post(`/vocabulary/${id}/learned`);
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, isLearned: data.isLearned } : item)));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/vocabulary', { ...form, language });
      setItems((prev) => [data, ...prev]);
      setShowAdd(false);
      setForm({
        nativeWord: '',
        romanTransliteration: '',
        partnerPronunciation: '',
        partnerMeaning: '',
        englishMeaning: '',
        exampleSentence: '',
        category: 'Daily Conversation',
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Could not save vocabulary item.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.nativeWord?.toLowerCase().includes(q) ||
      item.romanTransliteration?.toLowerCase().includes(q) ||
      item.partnerMeaning?.toLowerCase().includes(q) ||
      item.englishMeaning?.toLowerCase().includes(q)
    );
  });

  return (
    <AppLayout
      title={title}
      subtitle={subtitle}
      headerRight={
        <button type="button" onClick={() => setShowAdd(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-gradient text-white text-xs sm:text-sm font-semibold shadow-soft">
          <Plus size={16} />
          <span>Add Word</span>
        </button>
      }
    >
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="relative max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-muted" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${language === 'telugu' ? 'Telugu' : 'Hindi'} words or meanings...`} className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white/90 dark:bg-night-card border border-lavender/25 dark:border-night-border text-sm focus:outline-none focus:ring-2 focus:ring-lavender/50" />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(3)].map((_, i) => <div key={i} className="h-56 rounded-3xl bg-white/60 dark:bg-night-card/60 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white/80 dark:bg-night-card p-10 text-center border border-lavender/20">
            <p className="text-sm text-charcoal-muted">No vocabulary words match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => (
              <VocabularyCard key={item.id} item={item} mode={language} onToggleFavourite={handleToggleFavourite} onMarkLearned={handleMarkLearned} />
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-night-card p-6 border border-lavender/25 shadow-glow relative max-h-[90vh] overflow-y-auto">
            <button type="button" onClick={() => setShowAdd(false)} className="absolute top-4 right-4 p-1.5 rounded-full text-charcoal-muted hover:bg-lavender-100/60">
              <X size={18} />
            </button>
            <h3 className="font-display text-xl font-semibold text-charcoal dark:text-cream-100 mb-4">
              Add New {language === 'telugu' ? 'Telugu' : 'Hindi'} Vocabulary
            </h3>
            <form onSubmit={handleAddSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">{language === 'telugu' ? 'Telugu Script' : 'Hindi (Devanagari)'} *</label>
                <input required value={form.nativeWord} onChange={(e) => setForm({ ...form, nativeWord: e.target.value })} placeholder={language === 'telugu' ? 'నువ్వు ఎలా ఉన్నావు?' : 'तुम कैसे हो?'} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Roman Transliteration</label>
                <input value={form.romanTransliteration} onChange={(e) => setForm({ ...form, romanTransliteration: e.target.value })} placeholder={language === 'telugu' ? 'Nuvvu ela unnaavu?' : 'Tum kaise ho?'} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">{language === 'telugu' ? 'Hindi Pronunciation' : 'Telugu Pronunciation'} *</label>
                  <input required value={form.partnerPronunciation} onChange={(e) => setForm({ ...form, partnerPronunciation: e.target.value })} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{language === 'telugu' ? 'Hindi Meaning' : 'Telugu Meaning'} *</label>
                  <input required value={form.partnerMeaning} onChange={(e) => setForm({ ...form, partnerMeaning: e.target.value })} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">English Meaning *</label>
                  <input required value={form.englishMeaning} onChange={(e) => setForm({ ...form, englishMeaning: e.target.value })} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Example Sentence</label>
                <textarea rows={2} value={form.exampleSentence} onChange={(e) => setForm({ ...form, exampleSentence: e.target.value })} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
              </div>
              <button type="submit" disabled={saving} className="w-full py-3 rounded-2xl brand-gradient text-white font-semibold text-sm shadow-soft">
                {saving ? 'Saving...' : 'Save Vocabulary'}
              </button>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
