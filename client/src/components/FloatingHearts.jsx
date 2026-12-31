import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

const HEARTS = [
  { id: 1, x: '8%', delay: 0, duration: 9, size: 16, opacity: 0.22 },
  { id: 2, x: '24%', delay: 2.2, duration: 11, size: 12, opacity: 0.16 },
  { id: 3, x: '48%', delay: 1.1, duration: 10, size: 14, opacity: 0.18 },
  { id: 4, x: '72%', delay: 3.4, duration: 12, size: 18, opacity: 0.2 },
  { id: 5, x: '88%', delay: 0.7, duration: 9.5, size: 13, opacity: 0.15 },
];

export default function FloatingHearts({ burstKey = null }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {HEARTS.map((h) => (
        <motion.div
          key={h.id}
          initial={{ y: '105vh', opacity: 0 }}
          animate={{ y: '-10vh', opacity: [0, h.opacity, h.opacity, 0], x: [0, 14, -10, 8, 0] }}
          transition={{ duration: h.duration, delay: h.delay, repeat: Infinity, ease: 'easeInOut' }}
          style={{ left: h.x }}
          className="absolute text-roseAccent"
        >
          <Heart size={h.size} fill="currentColor" />
        </motion.div>
      ))}

      {burstKey && (
        <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
          {[...Array(7)].map((_, idx) => (
            <motion.div
              key={`${burstKey}-${idx}`}
              initial={{ scale: 0.4, opacity: 0.95, y: 0, x: 0 }}
              animate={{ scale: [0.5, 1.35, 0.9], opacity: [0.95, 0.9, 0], y: -90 - idx * 14, x: (idx - 3) * 28 }}
              transition={{ duration: 1.3, ease: 'easeOut' }}
              className="absolute text-roseAccent"
            >
              <Heart size={24} fill="currentColor" />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
