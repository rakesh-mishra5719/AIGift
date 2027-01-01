import React, { useRef, useState } from 'react';
import { Gift, Image as ImageIcon, Mic, Send, Smile, Square, X } from 'lucide-react';
import api from '../api/client';

const EMOJIS = ['❤️', '😊', '🥰', '✨', '🌸', '🙏', '😂', '👏', '☕', '🌙', '💫', '🎉'];

export default function MessageInput({ onSendMessage, onTyping, onOpenSurprise, replyTo, onCancelReply }) {
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const typingTimerRef = useRef(null);

  const handleTextChange = (e) => {
    setText(e.target.value);
    if (onTyping) {
      onTyping(true);
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => onTyping(false), 1800);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setText('');
    if (onTyping) onTyping(false);
    await onSendMessage({ content: trimmed, messageType: 'text', replyToMessageId: replyTo?.id || null });
    if (onCancelReply) onCancelReply();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/upload?folder=chat', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      await onSendMessage({
        content: '',
        messageType: 'image',
        replyToMessageId: replyTo?.id || null,
        attachment: { fileUrl: data.url, fileType: 'image', fileName: data.fileName, fileSize: data.size },
      });
      if (onCancelReply) onCancelReply();
    } catch (err) {
      alert(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(timerRef.current);
        setRecordSeconds(0);
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 500) return;

        setUploading(true);
        try {
          const ext = mimeType.includes('mp4') ? 'm4a' : 'webm';
          const formData = new FormData();
          formData.append('file', blob, `voice-${Date.now()}.${ext}`);
          const { data } = await api.post('/upload?folder=voice', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
          await onSendMessage({
            content: 'Voice message',
            messageType: 'audio',
            replyToMessageId: replyTo?.id || null,
            attachment: { fileUrl: data.url, fileType: 'audio', fileName: data.fileName, fileSize: data.size },
          });
          if (onCancelReply) onCancelReply();
        } catch (err) {
          alert(err.response?.data?.message || 'Voice upload failed');
        } finally {
          setUploading(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      timerRef.current = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } catch {
      alert('Microphone permission is required to record voice messages.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  return (
    <div className="shrink-0 p-2 sm:p-4 glass border-t border-lavender/20 dark:border-night-border pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      {replyTo && (
        <div className="mb-2 flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-lavender-50 dark:bg-night-bg/70 border border-lavender/25 text-xs">
          <div className="min-w-0">
            <span className="font-semibold text-lavender-600 dark:text-lavender-300">Replying to {replyTo.senderName || 'message'}: </span>
            <span className="text-charcoal-light dark:text-cream-200/80 truncate">{replyTo.content || '[Media]'}</span>
          </div>
          <button type="button" onClick={onCancelReply} className="p-1 text-charcoal-muted hover:text-charcoal">
            <X size={14} />
          </button>
        </div>
      )}

      {showEmojis && (
        <div className="mb-2 flex flex-wrap gap-1.5 p-2.5 rounded-2xl bg-white dark:bg-night-card border border-lavender/20 shadow-soft">
          {EMOJIS.map((emoji) => (
            <button key={emoji} type="button" onClick={() => { setText((prev) => prev + emoji); setShowEmojis(false); }} className="text-xl p-1 hover:scale-125 transition-transform">
              {emoji}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-1 sm:gap-2">
        <button type="button" onClick={() => setShowEmojis((s) => !s)} className="shrink-0 p-2 sm:p-2.5 rounded-2xl text-charcoal-light hover:bg-lavender-100/70 dark:text-cream-200 dark:hover:bg-night-border transition-colors" title="Emoji picker">
          <Smile size={19} />
        </button>

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        <button type="button" disabled={uploading} onClick={() => fileInputRef.current?.click()} className="shrink-0 p-2 sm:p-2.5 rounded-2xl text-charcoal-light hover:bg-lavender-100/70 dark:text-cream-200 dark:hover:bg-night-border transition-colors disabled:opacity-50" title="Share image">
          <ImageIcon size={19} />
        </button>

        <button type="button" onClick={onOpenSurprise} className="shrink-0 p-2 sm:p-2.5 rounded-2xl text-roseAccent hover:bg-pastelPink-100/70 dark:hover:bg-roseAccent/20 transition-colors" title="Reveal a surprise message">
          <Gift size={19} />
        </button>

        <input
          type="text"
          value={text}
          onChange={handleTextChange}
          placeholder={recording ? `Recording... ${recordSeconds}s` : uploading ? 'Uploading...' : 'Message...'}
          disabled={recording || uploading}
          className="flex-1 min-w-0 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-white/90 dark:bg-night-card border border-lavender/25 dark:border-night-border text-sm text-charcoal dark:text-cream-100 placeholder:text-charcoal-muted focus:outline-none focus:ring-2 focus:ring-lavender/50"
        />

        {recording ? (
          <button type="button" onClick={stopRecording} className="shrink-0 p-2 sm:p-2.5 rounded-2xl bg-roseAccent text-white animate-pulse shadow-soft" title="Stop & send voice message">
            <Square size={18} fill="currentColor" />
          </button>
        ) : (
          <button type="button" disabled={uploading} onClick={startRecording} className="shrink-0 p-2 sm:p-2.5 rounded-2xl text-charcoal-light hover:bg-lavender-100/70 dark:text-cream-200 dark:hover:bg-night-border transition-colors disabled:opacity-50" title="Record voice message">
            <Mic size={19} />
          </button>
        )}

        <button type="submit" disabled={!text.trim() || uploading || recording} className="shrink-0 p-2.5 sm:px-4 rounded-2xl brand-gradient text-white font-medium shadow-soft hover:opacity-95 disabled:opacity-40 transition-all flex items-center gap-1.5" title="Send message">
          <Send size={18} />
          <span className="hidden sm:inline text-sm">Send</span>
        </button>
      </form>
    </div>
  );
}
