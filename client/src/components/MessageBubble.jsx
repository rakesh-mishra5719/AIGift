import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCheck, Copy, Languages, Reply, SmilePlus, Trash2 } from 'lucide-react';
import api from '../api/client';

const QUICK_REACTIONS = ['❤️', '😊', '👏', '✨', '🌸'];

export default function MessageBubble({ message, isMine, onReply, onDelete, onReact }) {
  const [showActions, setShowActions] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [copied, setCopied] = useState(false);
  const [translation, setTranslation] = useState(null);
  const [translating, setTranslating] = useState(false);
  const [translateTarget, setTranslateTarget] = useState('hi');

  const timeLabel = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleCopy = async () => {
    if (!message.content) return;
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleTranslate = async (targetLang) => {
    if (!message.content || message.isDeleted) return;
    setTranslateTarget(targetLang);
    setTranslating(true);
    try {
      const { data } = await api.post('/translate', { text: message.content, sourceLang: 'auto', targetLang });
      setTranslation(data);
    } catch (err) {
      setTranslation({
        translatedText: err.response?.data?.message || 'Translation service unavailable.',
        provider: 'Unavailable',
        isError: true,
      });
    } finally {
      setTranslating(false);
    }
  };

  const groupedReactions = (message.reactions || []).reduce((acc, r) => {
    acc[r.emoji] = (acc[r.emoji] || 0) + 1;
    return acc;
  }, {});

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`group flex flex-col ${isMine ? 'items-end' : 'items-start'} mb-3`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        setShowActions(false);
        setShowReactions(false);
      }}
    >
      <div className={`flex items-end gap-2 max-w-[85%] sm:max-w-[72%] ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
        <div
          className={`relative rounded-3xl px-4 py-2.5 shadow-sm transition-all ${
            message.isDeleted
              ? 'bg-gray-100/80 dark:bg-night-card/60 text-charcoal-muted italic border border-lavender/15'
              : isMine
              ? 'brand-gradient text-white rounded-br-lg'
              : 'bg-white/95 dark:bg-night-card text-charcoal dark:text-cream-100 border border-lavender/20 dark:border-night-border rounded-bl-lg'
          }`}
        >
          {message.replyToPreview && !message.isDeleted && (
            <div
              className={`mb-2 px-3 py-1.5 rounded-2xl text-xs border-l-2 ${
                isMine
                  ? 'bg-white/20 border-white/70 text-white/90'
                  : 'bg-lavender-50 dark:bg-night-bg/60 border-lavender text-charcoal-light dark:text-cream-200/80'
              }`}
            >
              <p className="font-semibold text-[11px]">{message.replyToSenderName || 'Reply'}</p>
              <p className="truncate">{message.replyToPreview}</p>
            </div>
          )}

          {!message.isDeleted && message.attachment?.fileType === 'image' && (
            <a href={message.attachment.fileUrl} target="_blank" rel="noreferrer" className="block mb-2 overflow-hidden rounded-2xl">
              <img src={message.attachment.fileUrl} alt="Shared attachment" className="max-h-64 w-auto rounded-2xl object-cover" />
            </a>
          )}

          {!message.isDeleted && message.attachment?.fileType === 'audio' && (
            <div className="mb-1.5">
              <audio controls preload="metadata" src={message.attachment.fileUrl} className="h-9 max-w-[230px] sm:max-w-[260px]" />
            </div>
          )}

          {message.content && (
            <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
          )}

          {translation && (
            <div className={`mt-2 pt-2 border-t text-xs ${isMine ? 'border-white/25 text-white/95' : 'border-lavender/20 text-charcoal-light dark:text-cream-200/90'}`}>
              <div className="flex items-center justify-between gap-2 mb-0.5 opacity-80">
                <span className="font-medium">
                  Translated ({translateTarget.toUpperCase()}) • {translation.provider}
                </span>
              </div>
              <p className={translation.isError ? 'italic opacity-80' : ''}>{translation.translatedText}</p>
            </div>
          )}

          <div className={`mt-1 flex items-center justify-end gap-1.5 text-[10px] ${isMine ? 'text-white/80' : 'text-charcoal-muted dark:text-cream-200/50'}`}>
            <span>{timeLabel}</span>
            {isMine && !message.isDeleted && (
              <span>{message.isRead ? <CheckCheck size={13} className="inline text-white" /> : <Check size={13} className="inline text-white/75" />}</span>
            )}
          </div>
        </div>

        {!message.isDeleted && (
          <div className={`flex items-center gap-1 transition-opacity ${showActions ? 'opacity-100' : 'opacity-0 sm:group-hover:opacity-100'}`}>
            <button type="button" onClick={() => setShowReactions((s) => !s)} className="p-1.5 rounded-full bg-white/80 dark:bg-night-card border border-lavender/20 text-charcoal-light hover:text-roseAccent shadow-sm" title="React">
              <SmilePlus size={14} />
            </button>
            <button type="button" onClick={() => onReply(message)} className="p-1.5 rounded-full bg-white/80 dark:bg-night-card border border-lavender/20 text-charcoal-light hover:text-lavender-600 shadow-sm" title="Reply">
              <Reply size={14} />
            </button>
            {message.content && (
              <>
                <button type="button" onClick={handleCopy} className="p-1.5 rounded-full bg-white/80 dark:bg-night-card border border-lavender/20 text-charcoal-light hover:text-charcoal shadow-sm" title={copied ? 'Copied!' : 'Copy'}>
                  <Copy size={14} />
                </button>
                <div className="relative group/trans">
                  <button type="button" disabled={translating} onClick={() => handleTranslate(translateTarget)} className="p-1.5 rounded-full bg-white/80 dark:bg-night-card border border-lavender/20 text-charcoal-light hover:text-lavender-600 shadow-sm" title="Translate">
                    <Languages size={14} />
                  </button>
                  <div className="hidden group-hover/trans:flex absolute bottom-full mb-1 right-0 bg-white dark:bg-night-card border border-lavender/20 rounded-xl shadow-soft p-1 gap-1 z-20">
                    {[{ code: 'hi', label: 'HI' }, { code: 'te', label: 'TE' }, { code: 'en', label: 'EN' }].map((lang) => (
                      <button key={lang.code} type="button" onClick={() => handleTranslate(lang.code)} className="px-2 py-0.5 text-[11px] font-semibold rounded-lg hover:bg-lavender-100 dark:hover:bg-night-border text-charcoal dark:text-cream-100">
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            {isMine && (
              <button type="button" onClick={() => onDelete(message.id)} className="p-1.5 rounded-full bg-white/80 dark:bg-night-card border border-lavender/20 text-charcoal-light hover:text-red-500 shadow-sm" title="Delete">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      {showReactions && !message.isDeleted && (
        <div className="mt-1 flex items-center gap-1 bg-white dark:bg-night-card border border-lavender/20 rounded-full px-2.5 py-1 shadow-soft z-20">
          {QUICK_REACTIONS.map((emoji) => (
            <button key={emoji} type="button" onClick={() => { onReact(message.id, emoji); setShowReactions(false); }} className="hover:scale-125 transition-transform text-base px-0.5">
              {emoji}
            </button>
          ))}
        </div>
      )}

      {Object.keys(groupedReactions).length > 0 && !message.isDeleted && (
        <div className="mt-1 flex flex-wrap gap-1 px-1">
          {Object.entries(groupedReactions).map(([emoji, count]) => (
            <button key={emoji} type="button" onClick={() => onReact(message.id, emoji)} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-white/90 dark:bg-night-card border border-lavender/25 shadow-sm hover:scale-105 transition-transform">
              <span>{emoji}</span>
              {count > 1 && <span className="text-[10px] font-semibold text-charcoal-muted">{count}</span>}
            </button>
          ))}
        </div>
      )}
    </motion.div>
  );
}
