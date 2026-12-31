import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  Gift,
  Heart,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Languages,
  LogOut,
  MessageCircleHeart,
  Settings,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/chat', label: 'Private Chat', icon: MessageCircleHeart, showUnread: true },
  { to: '/telugu', label: 'Telugu Classroom', icon: BookOpen },
  { to: '/hindi', label: 'Hindi Classroom', icon: Languages },
  { to: '/word-of-the-day', label: 'Word of the Day', icon: Sparkles },
  { to: '/challenge', label: 'Language Challenge', icon: Trophy },
  { to: '/daily-question', label: 'Daily Question', icon: HelpCircle },
  { to: '/surprises', label: 'Little Surprises', icon: Gift },
  { to: '/memories', label: 'Memories', icon: ImageIcon },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useChat();

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-charcoal/30 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col bg-white/85 dark:bg-night-card/95 backdrop-blur-xl border-r border-lavender/20 dark:border-night-border`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-lavender/15 dark:border-night-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl brand-gradient flex items-center justify-center text-white shadow-soft">
              <Heart size={18} fill="currentColor" />
            </div>
            <div>
              <h1 className="font-display font-semibold text-base text-charcoal dark:text-cream-100 leading-tight">
                Our Little Corner
              </h1>
              <p className="text-[11px] text-charcoal-muted dark:text-cream-200/60">తెలుగు • हिन्दी</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-2 rounded-xl text-charcoal-light hover:bg-lavender-100/60 dark:text-cream-200"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                    isActive
                      ? 'brand-gradient text-white shadow-soft'
                      : 'text-charcoal-light hover:bg-lavender-100/70 hover:text-charcoal dark:text-cream-200/80 dark:hover:bg-night-border/60'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {item.showUnread && unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-roseAccent text-white">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-lavender/15 dark:border-night-border space-y-3">
          {user && (
            <div className="flex items-center gap-3 px-2">
              <div className="w-9 h-9 rounded-xl bg-lavender-100 dark:bg-lavender/20 text-lavender-600 dark:text-lavender-200 font-semibold flex items-center justify-center text-sm">
                {(user.displayName || user.username || 'U')[0].toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-charcoal dark:text-cream-100 truncate">
                  {user.displayName}
                </p>
                <p className="text-xs text-charcoal-muted dark:text-cream-200/60 truncate">
                  {user.nativeLanguage} → {user.learningLanguage}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium text-roseAccent-600 bg-pastelPink-50 hover:bg-pastelPink-100 dark:bg-roseAccent/15 dark:text-pastelPink-200 transition-colors"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
