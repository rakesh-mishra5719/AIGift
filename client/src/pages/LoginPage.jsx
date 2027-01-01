import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, Lock, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { wakeUpBackend } from '../api/client';
import FloatingHearts from '../components/FloatingHearts';

export default function LoginPage() {
  const { login, quickEnter, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    setWaking(true);
    wakeUpBackend().finally(() => setWaking(false));
  }, []);

  const handleQuickEnter = async (role) => {
    setError('');
    setSubmitting(true);
    try {
      await quickEnter(role);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (!err.response) {
        setError('Cannot reach the backend server. Please check VITE_API_BASE_URL and CORS_ORIGINS.');
      } else {
        setError(err.response?.data?.message || 'Quick enter failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (!err.response) {
        setError('Cannot reach the backend server. Please check VITE_API_BASE_URL and CORS_ORIGINS.');
      } else {
        setError(err.response?.data?.message || 'Unable to sign in. Please check your username and password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen soft-gradient relative flex items-center justify-center p-4">
      <FloatingHearts />
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md rounded-[2rem] glass p-7 sm:p-9 shadow-soft">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-muted hover:text-charcoal dark:text-cream-200/70 mb-6">
          <ArrowLeft size={14} />
          Back to welcome
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl brand-gradient text-white flex items-center justify-center shadow-soft">
            <Heart size={22} fill="currentColor" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-charcoal dark:text-cream-100">Private Sign In</h1>
            <p className="text-xs text-charcoal-muted dark:text-cream-200/60">Only for our little corner</p>
          </div>
        </div>

        {waking && (
          <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-lavender-50 dark:bg-lavender/15 text-xs text-lavender-600 dark:text-lavender-200 flex items-center gap-2">
            <Sparkles size={14} className="animate-spin" />
            <span>Waking up the server... this takes a few seconds on free hosting.</span>
          </div>
        )}

        {error && (
          <div className="mb-4 px-4 py-3 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-200">
            {error}
          </div>
        )}

        <div className="mb-6 space-y-2.5">
          <p className="text-xs font-semibold text-charcoal-light dark:text-cream-200/80">
            Instant Access (No Password Needed)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleQuickEnter('telugu')}
              className="py-3 px-4 rounded-2xl brand-gradient text-white font-semibold text-xs sm:text-sm shadow-soft hover:opacity-95 disabled:opacity-50"
            >
              Enter as Telugu Teacher
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleQuickEnter('hindi')}
              className="py-3 px-4 rounded-2xl bg-white/90 dark:bg-night-card border border-lavender/30 text-charcoal dark:text-cream-100 font-semibold text-xs sm:text-sm shadow-sm hover:border-roseAccent disabled:opacity-50"
            >
              Enter as Hindi Teacher
            </button>
          </div>
        </div>

        <div className="relative flex py-2 items-center mb-4">
          <div className="flex-grow border-t border-lavender/20" />
          <span className="flex-shrink mx-3 text-[11px] uppercase tracking-wider text-charcoal-muted">or sign in with password</span>
          <div className="flex-grow border-t border-lavender/20" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-charcoal-light dark:text-cream-200/80 mb-1.5">Username</label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-muted" />
              <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Enter your username" className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/90 dark:bg-night-card border border-lavender/25 dark:border-night-border text-sm focus:outline-none focus:ring-2 focus:ring-lavender/50" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-charcoal-light dark:text-cream-200/80 mb-1.5">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-muted" />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/90 dark:bg-night-card border border-lavender/25 dark:border-night-border text-sm focus:outline-none focus:ring-2 focus:ring-lavender/50" />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="w-full py-3.5 rounded-2xl brand-gradient text-white font-semibold text-sm shadow-glow hover:opacity-95 disabled:opacity-50 transition-all">
            {submitting ? 'Signing in...' : 'Enter Our Little Corner'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
