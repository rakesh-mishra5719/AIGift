import React, { useEffect, useState } from 'react';
import { Calendar, Image as ImageIcon, Plus, Trash2, X } from 'lucide-react';
import api from '../api/client';
import AppLayout from '../components/AppLayout';

export default function MemoriesPage() {
  const [memories, setMemories] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [caption, setCaption] = useState('');
  const [memoryDate, setMemoryDate] = useState(new Date().toISOString().slice(0, 10));
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get('/memories').then(({ data }) => setMemories(data || [])).catch(console.error);
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await api.post('/upload?folder=memories', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      const { data } = await api.post('/memories', { imageUrl: uploadRes.data.url, caption, memoryDate });
      setMemories((prev) => [data, ...prev]);
      setCaption('');
      setFile(null);
      setShowAdd(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Could not save memory.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/memories/${id}`);
    setMemories((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <AppLayout
      title="Memories"
      subtitle="A private gallery of moments, photos, and milestones"
      headerRight={
        <button type="button" onClick={() => setShowAdd(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl brand-gradient text-white text-xs sm:text-sm font-semibold shadow-soft">
          <Plus size={16} />
          <span>Add Memory</span>
        </button>
      }
    >
      <div className="max-w-6xl mx-auto">
        {memories.length === 0 ? (
          <div className="rounded-3xl bg-white/90 dark:bg-night-card p-12 text-center border border-lavender/20 shadow-soft">
            <ImageIcon size={36} className="mx-auto text-lavender mb-3" />
            <h3 className="font-display text-lg font-semibold text-charcoal dark:text-cream-100">No memories added yet</h3>
            <p className="text-sm text-charcoal-muted mt-1">Upload your first photo with a caption and date.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {memories.map((mem) => (
              <div key={mem.id} className="group rounded-3xl bg-white/95 dark:bg-night-card border border-lavender/20 dark:border-night-border overflow-hidden shadow-soft flex flex-col">
                <div className="aspect-[4/3] overflow-hidden bg-lavender-50 relative">
                  <img src={mem.imageUrl} alt={mem.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <button type="button" onClick={() => handleDelete(mem.id)} className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-3 right-3 p-2 rounded-full bg-white/90 text-rose-500 shadow-sm" title="Delete memory">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <p className="text-sm font-medium text-charcoal dark:text-cream-100 leading-relaxed">{mem.caption}</p>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-charcoal-muted">
                    <Calendar size={13} />
                    <span>{new Date(mem.memoryDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-night-card p-6 border border-lavender/25 shadow-glow relative">
            <button type="button" onClick={() => setShowAdd(false)} className="absolute top-4 right-4 p-1.5 rounded-full text-charcoal-muted"><X size={18} /></button>
            <h3 className="font-display text-xl font-semibold text-charcoal dark:text-cream-100 mb-4">Add a Memory</h3>
            <form onSubmit={handleUpload} className="space-y-3.5">
              <input type="file" accept="image/*" required onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-sm" />
              <input type="date" required value={memoryDate} onChange={(e) => setMemoryDate(e.target.value)} className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
              <textarea required rows={3} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Write a caption for this moment..." className="w-full px-3.5 py-2.5 rounded-2xl bg-cream-50 dark:bg-night-bg border border-lavender/25 text-sm" />
              <button type="submit" disabled={uploading} className="w-full py-3 rounded-2xl brand-gradient text-white font-semibold text-sm shadow-soft">
                {uploading ? 'Uploading...' : 'Save Memory'}
              </button>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
