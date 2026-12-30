import React from 'react';
import { motion } from 'framer-motion';
import type { LucideProps } from 'lucide-react';

export interface StickerIconProps {
  icon: React.ComponentType<LucideProps>;
  /** Main accent color for the animated glossy icon tile */
  color: string;
  /** Legacy prop preserved for compatibility */
  stickerColor?: string;
  /** Legacy prop preserved for compatibility */
  stickerStrokeWidth?: number;
  /** Foreground icon stroke width (default 2.3) */
  strokeWidth?: number;
  /** Size class applied to the icon (default "w-4 h-4") */
  sizeClass?: string;
  /** Extra classes on the wrapper */
  className?: string;
}

/**
 * Animated Glossy Icon Badge used across sidebar, header capsules, and callouts.
 * Automatically sizes cleanly inside compact pills (never overflows) and reacts
 * with a lively spring bounce + tilt micro-animation on hover/tap.
 */
export const StickerIcon: React.FC<StickerIconProps> = ({
  icon: Icon,
  color,
  strokeWidth = 2.3,
  sizeClass = 'w-4 h-4',
  className = '',
}) => {
  const isLarge = /\b(w-5|w-6|h-5|h-6)\b/.test(sizeClass);
  const boxSizeClass = isLarge ? 'w-8 h-8 rounded-xl' : 'w-6 h-6 rounded-lg';
  const innerIconClass = isLarge ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <motion.span
      whileHover={{ scale: 1.12, rotate: -6 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 420, damping: 18 }}
      className={`kora-icon-3d relative inline-flex items-center justify-center shrink-0 select-none overflow-hidden ${boxSizeClass} ${className}`}
      style={{
        background: `linear-gradient(135deg, ${color} 0%, ${color}DD 100%)`,
        boxShadow: `0 3px 8px -3px ${color}80`,
      }}
    >
      {/* Subtle animated top specular glint */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent"
      />
      <Icon
        aria-hidden="true"
        color="#FFFFFF"
        fill="none"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${innerIconClass} relative z-10 pointer-events-none`}
      />
    </motion.span>
  );
};
