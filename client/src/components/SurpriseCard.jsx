import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Mail, MailOpen } from 'lucide-react';

export default function SurpriseCard({ surprise }) {
  const [opened, setOpened] = useState(false);

  return (
    <motion.div layout whileHover={{ y: -4 }} onClick={() => setOpened((o) => !o)} className="cursor-pointer rounded-3xl bg-white/95 dark:bg-night-card border border-pastelPink/60 dark:border-night-border p-6 shadow-soft relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-pastelPink-100 text-roseAccent-600 dark:bg-roseAccent/20 dark:text-pastelPink-200">
          {surprise.category || 'Sweet Note'}
        </span>
        <div className="w-9 h-9 rounded-2xl brand-gradient text-white flex items-center justify-center shadow-sm">
          {opened ? <MailOpen size={18} /> : <Mail size={18} />}
        </div>
      </div>

      {!opened ? (
        <div className="py-6 text-center space-y-2">
          <p className="font-display text-lg font-semibold text-charcoal dark:text-cream-100">{surprise.title || 'Tap to open envelope'}</p>
          <p className="text-xs text-charcoal-muted dark:text-cream-200/60">A hidden message is waiting inside</p>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-3 space-y-3">
          <h4 className="font-display text-base font-semibold text-lavender-600 dark:text-lavender-300">{surprise.title}</h4>
          <p className="text-sm sm:text-base text-charcoal dark:text-cream-100 leading-relaxed italic">“{surprise.content}”</p>
          <div className="flex items-center gap-1 text-xs text-roseAccent">
            <Heart size={13} fill="currentColor" />
            <span>Tap to fold back</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
