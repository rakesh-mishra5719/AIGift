import React from 'react';
import { Globe2, Sparkles } from 'lucide-react';

export default function ProfileCard({ profile, isOnline = false, compact = false }) {
  if (!profile) return null;

  const initials = (profile.displayName || profile.username || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`rounded-3xl bg-white/90 dark:bg-night-card border border-lavender/20 dark:border-night-border shadow-soft ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex items-center gap-3.5">
        <div className="relative shrink-0">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.displayName}
              className={`${compact ? 'w-12 h-12' : 'w-14 h-14'} rounded-2xl object-cover border border-lavender/30`}
            />
          ) : (
            <div
              className={`${
                compact ? 'w-12 h-12 text-base' : 'w-14 h-14 text-lg'
              } rounded-2xl brand-gradient text-white font-semibold flex items-center justify-center shadow-sm`}
            >
              {initials}
            </div>
          )}
          <span
            title={isOnline ? 'Online' : 'Offline'}
            className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-night-card ${
              isOnline ? 'bg-emerald-400' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-charcoal dark:text-cream-100 truncate">{profile.displayName}</h3>
          <p className="text-xs text-charcoal-muted dark:text-cream-200/60">@{profile.username}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {profile.nativeLanguage && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-lavender-100 text-lavender-600 dark:bg-lavender/20 dark:text-lavender-200">
                <Globe2 size={11} />
                Teaches {profile.nativeLanguage}
              </span>
            )}
            {profile.learningLanguage && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-pastelPink-100 text-roseAccent-600 dark:bg-roseAccent/20 dark:text-pastelPink-200">
                <Sparkles size={11} />
                Learning {profile.learningLanguage}
              </span>
            )}
          </div>
        </div>
      </div>

      {!compact && profile.bio && (
        <p className="mt-3 text-sm text-charcoal-light dark:text-cream-200/80 leading-relaxed">{profile.bio}</p>
      )}
    </div>
  );
}
