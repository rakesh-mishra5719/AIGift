import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Heart, Plus, Sparkles, X } from 'lucide-react';
import api from '../api/client';
import AppLayout from '../components/AppLayout';
import SurpriseCard from '../components/SurpriseCard';

export default function LittleSurprisesPage() {
  const [surprises, setSurprises] = useState([]);
  const [compliment, setCompliment] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', category: 'Sweet Note' });
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    api.get('/surprises').then(({ data }) => setSurprises(data || [])).catch(console.error);
  }, []);

  const handleGenerateCompliment = async () => {
    setBurst(true);
    setTimeout(() => setBurst(false), 1200);
    try {
      const { data } = await api.get('/surprises/random');
      setCompliment(data);
    } catch {
      setCompliment({ title: 'A Little Note', content: 'Learning a new language is difficult, but somehow learning it with you makes it interesting.' });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/surprises', form);
      setSurprises((prev) => [data, ...prev]);
      setForm({ title: '', content: '', category: 'Sweet Note' });
      setShowAdd(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save surprise.');
    }
  };

  return (
    <AppLayout
      title="Little Surprises"
      subtitle="Digital envelopes, hidden notes, and gentle compliments"
      headerRight={
        <button type="button" onClick={() => setShowAdd(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-gradient text-white text-xs sm:text-sm font-semibold shadow-soft">
          <Plus size={16} />
          <span>Add Note</span>
        </button>
      }
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="rounded-3xl brand-gradient p-6 sm:p-8 text-white shadow-glow flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold bg-white/20 px-3 py-1 rounded-full">
              <Sparkles size={14} />
              <span>Random Compliment Generator</span>
            </div>
            <h3 className="font-display text-2xl font-semibold">
              {compliment ? `“${compliment.content}”` : 'Need a little smile today?'}
            </h3>
          </div>
          <button type="button" onClick={handleGenerateCompliment} className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-charcoal font-semibold text-sm shadow-soft hover:scale-[1.02] transition-transform">
            <Heart size={16} className={`text-roseAccent ${burst ? 'animate-ping' : ''}`} fill="currentColor" />
            <span>Reveal Compliment</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {surprises.map((s) => <SurpriseCard key={s.id} surprise={s} />)}
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 backdrop-blur-sm p-4">
          <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-md rounded-3xl bg-white dark:bg-night-card p-6 border border-lavender/25 shadow-glow relative">
            <button type="button" onClick={() => setShowAdd(false)} className="absolute top-4 right-4 p-1.5 rounded-full text-charcoal-muted"><X size={18} /></button>
            <div className="flex items-center gap-2 mb-4">
              <Gift size={20} className="text-roseAccent" />
              <h3 className="font-display text-xl font-semibold text-charcoal dark:text-cream-100">Create a Surprise Note</h3>
            </div>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Envelope title" className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm">
                <option value="Sweet Note">Sweet Note</option>
                <option value="Compliment">Compliment</option>
                <option value="Quote">Quote</option>
                <option value="Hidden Message">Hidden Message</option>
              </select>
              <textarea required rows={3} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write your message..." className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
              <button type="submit" className="w-full py-3 rounded-2xl brand-gradient text-white font-semibold text-sm shadow-soft">Seal Envelope</button>
            </form>
          </motion.div>
        </div>
      )}
    </AppLayout>
  );
}
