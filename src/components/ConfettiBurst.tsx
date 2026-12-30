import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface ConfettiBurstProps {
  triggerKey: number;
  xpLabel?: string;
}

const PARTICLES = [
  { x: -110, y: -74, rot: -180, color: '#0EA5E9', shape: 'ribbon' },
  { x: -82, y: -102, rot: 140, color: '#F59E0B', shape: 'star' },
  { x: -54, y: -118, rot: -90, color: '#6366F1', shape: 'circle' },
  { x: -24, y: -128, rot: 120, color: '#10B981', shape: 'ribbon' },
  { x: 10, y: -132, rot: -145, color: '#F43F5E', shape: 'star' },
  { x: 42, y: -122, rot: 160, color: '#8B5CF6', shape: 'circle' },
  { x: 76, y: -106, rot: -110, color: '#38BDF8', shape: 'ribbon' },
  { x: 108, y: -76, rot: 190, color: '#FBBF24', shape: 'star' },
  { x: -96, y: -32, rot: 85, color: '#14B8A6', shape: 'circle' },
  { x: -64, y: -54, rot: -130, color: '#FB7185', shape: 'ribbon' },
  { x: -32, y: -76, rot: 70, color: '#34D399', shape: 'circle' },
  { x: 32, y: -78, rot: -75, color: '#A78BFA', shape: 'ribbon' },
  { x: 66, y: -52, rot: 125, color: '#0EA5E9', shape: 'circle' },
  { x: 98, y: -30, rot: -95, color: '#F59E0B', shape: 'ribbon' },
  { x: -120, y: -10, rot: 150, color: '#6366F1', shape: 'star' },
  { x: 122, y: -12, rot: -160, color: '#10B981', shape: 'star' },
  { x: -46, y: -24, rot: 60, color: '#F43F5E', shape: 'circle' },
  { x: 48, y: -26, rot: -60, color: '#38BDF8', shape: 'circle' },
] as const;

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ triggerKey, xpLabel }) => {
  return (
    <AnimatePresence>
      {triggerKey > 0 && (
        <div
          key={triggerKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-24 z-50 flex items-center justify-center"
        >
          <div className="relative flex items-center justify-center">
            {PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.3, rotate: 0 }}
                animate={{
                  opacity: [1, 1, 0],
                  x: [0, p.x * 0.85, p.x],
                  y: [0, p.y, p.y + 42],
                  scale: [0.4, 1.2, 0.75],
                  rotate: p.rot,
                }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                style={{ backgroundColor: p.shape === 'star' ? 'transparent' : p.color, color: p.color }}
                className={`absolute ${
                  p.shape === 'circle'
                    ? 'w-2.5 h-2.5 rounded-full'
                    : p.shape === 'ribbon'
                      ? 'w-3.5 h-1.5 rounded-xs'
                      : 'text-sm font-extrabold leading-none'
                }`}
              >
                {p.shape === 'star' ? '✦' : null}
              </motion.span>
            ))}

            {xpLabel && (
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.75 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  y: [14, -18, -28, -42],
                  scale: [0.75, 1.08, 1, 0.94],
                }}
                transition={{ duration: 1.55, times: [0, 0.18, 0.75, 1], ease: 'easeOut' }}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#0EA5E9] via-[#6366F1] to-[#F59E0B] text-white font-extrabold text-sm shadow-xl shadow-sky-500/35 border-2 border-white"
              >
                {xpLabel}
              </motion.div>
            )}
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
