import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface ConfettiBurstProps {
  triggerKey: number;
  xpLabel?: string;
}

const PARTICLES = [
  { x: -72, y: -58, rot: -120, color: '#0EA5E9', shape: 'circle' },
  { x: -45, y: -82, rot: 90, color: '#F59E0B', shape: 'rect' },
  { x: -18, y: -92, rot: -60, color: '#6366F1', shape: 'circle' },
  { x: 18, y: -94, rot: 110, color: '#10B981', shape: 'rect' },
  { x: 48, y: -80, rot: -90, color: '#F43F5E', shape: 'circle' },
  { x: 74, y: -56, rot: 130, color: '#8B5CF6', shape: 'rect' },
  { x: -64, y: -22, rot: 45, color: '#38BDF8', shape: 'rect' },
  { x: 66, y: -24, rot: -45, color: '#FBBF24', shape: 'circle' },
  { x: -34, y: -44, rot: 75, color: '#14B8A6', shape: 'rect' },
  { x: 36, y: -46, rot: -75, color: '#FB7185', shape: 'circle' },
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
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: [1, 1, 0],
                  x: p.x,
                  y: p.y,
                  scale: [0.5, 1.15, 0.7],
                  rotate: p.rot,
                }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                style={{ backgroundColor: p.color }}
                className={`absolute ${
                  p.shape === 'circle' ? 'w-2.5 h-2.5 rounded-full' : 'w-3 h-1.5 rounded-xs'
                }`}
              />
            ))}

            {xpLabel && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.85 }}
                animate={{ opacity: [0, 1, 1, 0], y: [12, -16, -24, -36], scale: [0.85, 1.06, 1, 0.95] }}
                transition={{ duration: 1.4, times: [0, 0.2, 0.75, 1], ease: 'easeOut' }}
                className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] text-white font-extrabold text-sm shadow-lg shadow-sky-500/30 border-2 border-white"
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
